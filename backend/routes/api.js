const api = require('express').Router(),
  pool = require('../db'),
  bcrypt = require('bcryptjs'),
  jwt = require('jsonwebtoken')
const secret = process.env.JWT_SECRET
const rows = async (sql, args = [], db = pool) =>
  (await db.query(sql, args)).rows
const valid = (x) => {
  if (!x) throw Object.assign(Error('Inválido'), { status: 400 })
}
const positive = (x) => Number.isInteger(+x) && +x > 0 && +x <= 2147483647
const text = (x, n = 200) => typeof x === 'string' && x.trim() && x.length <= n
async function transaction(fn) {
  const db = await pool.connect()
  try {
    await db.query('BEGIN ISOLATION LEVEL REPEATABLE READ')
    const result = await fn(db)
    await db.query('COMMIT')
    return result
  } catch (e) {
    await db.query('ROLLBACK')
    throw e
  } finally {
    db.release()
  }
}
const products =
  'SELECT p.*,c.nome categoria FROM produtos p JOIN categorias c ON p.categoria_id=c.id WHERE p.ativo AND c.ativo'
api.get('/produtos', async (req, res) =>
  res.json(await rows(products + ' ORDER BY p.id')),
)
api.get('/configuracao', async (req, res) =>
  res.json((await rows('SELECT * FROM configuracao'))[0]),
)
async function detail(id, db) {
  valid(positive(id))
  const [p] = await rows(products + ' AND p.id=$1', [id], db)
  if (!p) return null
  for (const table of ['modelos', 'perguntas', 'alternativas', 'sugestoes'])
    p[table] = await rows(
      'SELECT * FROM ' +
        table +
        ' WHERE produto_id=$1 AND ativo ORDER BY ' +
        (['perguntas', 'alternativas'].includes(table) ? 'ordem' : 'id'),
      [id],
      db,
    )
  for (const q of p.perguntas)
    q.alternativas = p.alternativas.filter((a) => a.pergunta_id === q.id)
  delete p.alternativas
  return p
}
api.get(['/produtos/:id', '/produtos/:id/perguntas'], async (req, res) => {
  const p = await detail(req.params.id)
  if (!p) return res.status(404).json({ erro: 'Produto indisponível' })
  res.json(req.path.endsWith('/perguntas') ? p.perguntas : p)
})
api.post('/eventos', async ({ body: b }, res) => {
  valid(b?.sessao && positive(b.etapa) && b.etapa <= 7)
  await rows(
    'INSERT INTO eventos(sessao,etapa) VALUES($1,$2) ON CONFLICT DO NOTHING',
    [b.sessao, b.etapa],
  )
  res.sendStatus(204)
})
api.post(
  '/solicitacoes',
  require('../middlewares/anexos'),
  async ({ body: b, anexos }, res) => {
    if (anexos.length && b && !b.descricao)
      b.descricao = 'Ver imagens anexadas.'
    valid(
      b?.sessao &&
        text(b.finalidade, 100) &&
        text(b.tipo_arte, 100) &&
        text(b.descricao, 1500) &&
        positive(b.quantidade) &&
        text(b.orcamento, 100),
    )
    const result = await transaction(async (db) => {
      const p = await detail(b.produto_id, db)
      valid(p)
      const m = p.modelos.find((x) => x.id === +b.modelo_id)
      valid(!b.modelo_id || m)
      const answers = [],
        seen = new Set()
      const lines = [
        'Olá! Gostaria de solicitar um orçamento.',
        'Produto: ' + p.nome,
        'Finalidade: ' + b.finalidade,
        'Modelo: ' + (m?.nome || 'A definir'),
      ]
      for (const q of p.perguntas) {
        if (q.exibir_se_alternativa_id && !seen.has(q.exibir_se_alternativa_id))
          continue
        const v = b.respostas?.[q.id]
        if (!v) {
          valid(!q.obrigatoria)
          continue
        }
        valid(text(v, 300))
        const a =
          q.tipo === 'escolha' ? q.alternativas.find((a) => a.id === +v) : null
        if (q.tipo === 'escolha') {
          valid(a)
          seen.add(a.id)
        }
        if (q.tipo === 'numero') valid(Number.isFinite(Number(v)))
        if (q.tipo === 'data')
          valid(/^\d{4}-\d\d-\d\d$/.test(v) && Number.isFinite(Date.parse(v)))
        answers.push([q.id, a?.id, a ? null : v])
        lines.push(q.enunciado + ': ' + (a?.rotulo || v))
      }
      lines.push(
        'Arte: ' + b.tipo_arte,
        'Detalhes: ' + b.descricao,
        'Quantidade: ' + b.quantidade,
        'Orçamento: ' + b.orcamento,
        'Prazo: ' +
          (b.prazo ? b.prazo.split('-').reverse().join('/') : 'A combinar'),
      )
      if (anexos.length)
        lines.push('Imagens anexadas no site: ' + anexos.length)
      const [order] = await rows(
        'INSERT INTO solicitacoes(sessao,categoria_id,produto_id,modelo_id,finalidade,tipo_arte,descricao,quantidade,orcamento,prazo,resumo) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING id,resumo',
        [
          b.sessao,
          p.categoria_id,
          p.id,
          m?.id,
          b.finalidade,
          b.tipo_arte,
          b.descricao,
          b.quantidade,
          b.orcamento,
          b.prazo || null,
          lines.join('\n'),
        ],
        db,
      )
      for (const [qid, aid, v] of answers)
        await rows(
          'INSERT INTO respostas(solicitacao_id,produto_id,pergunta_id,alternativa_id,valor) VALUES($1,$2,$3,$4,$5)',
          [order.id, p.id, qid, aid, v],
          db,
        )
      for (const a of anexos)
        await rows(
          'INSERT INTO anexos(solicitacao_id,nome,tipo,original,miniatura) VALUES($1,$2,$3,$4,$5)',
          [order.id, a.nome, a.tipo, a.original, a.miniatura],
          db,
        )
      return order
    })
    res.status(201).json(result)
  },
)
const attempts = new Map()
api.post('/admin/login', async (req, res) => {
  const { email, senha } = req.body || {}
  valid(text(email, 254) && text(senha, 72))
  const now = Date.now(),
    recent = (attempts.get(req.ip) || []).filter((t) => now - t < 60000)
  if (recent.length >= 10)
    return res.status(429).json({ erro: 'Aguarde um minuto.' })
  attempts.set(req.ip, [...recent, now])
  const [user] = await rows(
    'SELECT *, xmin::text AS versao FROM administradores WHERE ativo AND lower(email)=lower($1)',
    [email],
  )
  if (!secret || !user || !(await bcrypt.compare(senha, user.senha_hash)))
    return res.status(401).json({ erro: 'Credenciais inválidas' })
  res.json({
    token: jwt.sign({ id: user.id, versao: user.versao }, secret, {
      expiresIn: '4h',
    }),
  })
})
api.use('/admin', async (req, res, next) => {
  let claims
  try {
    claims = jwt.verify(
      (req.headers.authorization || '').replace(/^Bearer /, ''),
      secret,
      { algorithms: ['HS256'] },
    )
  } catch {
    return res.sendStatus(401)
  }
  // A versão da linha muda ao trocar a senha e invalida as sessões anteriores.
  const [admin] = await rows(
    'SELECT id, senha_hash FROM administradores WHERE ativo AND id=$1 AND xmin::text=$2',
    [claims.id, claims.versao],
  )
  if (!admin) return res.sendStatus(401)
  req.admin = admin
  next()
})
api.put('/admin/senha', async (req, res) => {
  const { atual, nova } = req.body || {}
  valid(
    text(atual, 72) &&
      text(nova, 72) &&
      nova.trim().length >= 12 &&
      Buffer.byteLength(nova) <= 72 &&
      nova !== atual,
  )
  if (!(await bcrypt.compare(atual, req.admin.senha_hash)))
    return res.status(403).json({ erro: 'Senha atual incorreta.' })
  const updated = await rows(
    'UPDATE administradores SET senha_hash=$1 WHERE id=$2 AND ativo AND senha_hash=$3 RETURNING id',
    [await bcrypt.hash(nova, 12), req.admin.id, req.admin.senha_hash],
  )
  if (!updated.length) return res.sendStatus(401)
  res.sendStatus(204)
})
const fields = {
  categorias: 'nome descricao ativo',
  produtos: 'categoria_id nome descricao preco_indicativo imagem_url ativo',
  modelos: 'produto_id nome imagem_url ativo',
  perguntas:
    'produto_id enunciado tipo ordem obrigatoria exibir_se_alternativa_id ativo',
  alternativas: 'pergunta_id rotulo ordem imagem_url ativo',
  sugestoes: 'produto_id nome finalidade estilo orcamento imagem_url ativo',
  configuracao: 'whatsapp instagram',
  solicitacoes: 'status',
}
api.get('/admin/indicadores', async (req, res) =>
  res.json({
    eventos: await rows(
      'SELECT etapa,count(*) total FROM eventos GROUP BY etapa ORDER BY etapa',
    ),
    produtos: await rows(
      'SELECT p.nome,count(*) total FROM solicitacoes s JOIN produtos p ON p.id=s.produto_id GROUP BY p.id ORDER BY total DESC',
    ),
    tempo: (
      await rows(
        'SELECT round(avg(seg)) media FROM (SELECT extract(epoch from max(criado_em)-min(criado_em)) seg FROM eventos WHERE etapa IN (1,6) GROUP BY sessao HAVING count(*)=2) t',
      )
    )[0].media,
  }),
)
api.get('/admin/anexos/:id', async (req, res) => {
  valid(positive(req.params.id))
  const original = req.query.original === '1'
  const [file] = await rows(
    'SELECT tipo, ' +
      (original ? 'original' : 'miniatura') +
      ' AS imagem FROM anexos WHERE id=$1',
    [req.params.id],
  )
  if (!file) return res.sendStatus(404)
  res.set({
    'Cache-Control': 'private, no-store',
    'X-Content-Type-Options': 'nosniff',
    'Content-Disposition': original ? 'attachment' : 'inline',
  })
  res.type(original ? file.tipo : 'image/webp').send(file.imagem)
})
api.get('/admin/solicitacoes', async (req, res) => {
  res.json(
    await rows(`SELECT s.*, COALESCE((SELECT json_agg(json_build_object('id',a.id,'nome',a.nome) ORDER BY a.id)
    FROM anexos a WHERE a.solicitacao_id=s.id),'[]') AS anexos FROM solicitacoes s ORDER BY s.id DESC`),
  )
})
api.use('/admin/:table', (req, res, next) => {
  const t = req.params.table
  if (!Object.hasOwn(fields, t)) return res.sendStatus(404)
  req.table = t
  next()
})
api.get('/admin/:table', async (req, res) =>
  res.json(await rows('SELECT * FROM ' + req.table + ' ORDER BY id DESC')),
)
api.delete('/admin/:table/:id', async (req, res) => {
  if (!fields[req.table].includes('ativo')) return res.sendStatus(405)
  const r = await rows(
    'UPDATE ' + req.table + ' SET ativo=false WHERE id=$1 RETURNING id',
    [req.params.id],
  )
  res.sendStatus(r.length ? 204 : 404)
})
async function save(req, res) {
  const t = req.table,
    id = req.params.id,
    b = req.body
  valid(b && (!id || positive(id)))
  if (!id && ['configuracao', 'solicitacoes'].includes(t))
    return res.sendStatus(405)
  const data = Object.fromEntries(
    fields[t]
      .split(' ')
      .filter((k) => Object.hasOwn(b, k))
      .map((k) => [
        k,
        b[k] === '' && !['whatsapp', 'instagram'].includes(k) ? null : b[k],
      ]),
  )
  if (data.imagem_url) valid(/^https:\/\//.test(data.imagem_url))
  if (t === 'configuracao')
    valid(
      /^([1-9]\d{7,14})?$/.test(data.whatsapp) &&
        /^[\w.]{0,30}$/.test(data.instagram),
    )
  if (t === 'solicitacoes')
    valid(
      ['pendente', 'em atendimento', 'vendido', 'cancelado'].includes(
        data.status,
      ),
    )
  if (t === 'modelos' && data.produto_id)
    data.categoria_id = (
      await rows('SELECT categoria_id FROM produtos WHERE id=$1', [
        data.produto_id,
      ])
    )[0]?.categoria_id
  if (t === 'alternativas' && data.pergunta_id)
    data.produto_id = (
      await rows(
        "SELECT produto_id FROM perguntas WHERE tipo='escolha' AND id=$1",
        [data.pergunta_id],
      )
    )[0]?.produto_id
  const keys = Object.keys(data),
    args = Object.values(data)
  valid(keys.length)
  const sql = id
    ? 'UPDATE ' +
      t +
      ' SET ' +
      keys.map((k, i) => k + '=$' + (i + 1)).join(',') +
      ' WHERE id=$' +
      args.push(id)
    : 'INSERT INTO ' +
      t +
      ' (' +
      keys.join(',') +
      ') VALUES (' +
      keys.map((_, i) => '$' + (i + 1)).join(',') +
      ')'
  const result = await transaction(async (db) => {
    const [item] = await rows(sql + ' RETURNING *', args, db)
    if (['perguntas', 'alternativas'].includes(t))
      valid(
        !(
          await rows(
            "SELECT 1 FROM perguntas q JOIN alternativas a ON q.exibir_se_alternativa_id=a.id JOIN perguntas pai ON a.pergunta_id=pai.id WHERE pai.ordem>=q.ordem OR pai.tipo<>'escolha' LIMIT 1",
            [],
            db,
          )
        ).length,
      )
    return item
  })
  if (!result) return res.sendStatus(404)
  res.status(id ? 200 : 201).json(result)
}
api.post('/admin/:table', save)
api.put('/admin/:table/:id', save)
module.exports = api
