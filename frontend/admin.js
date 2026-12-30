const tabs = {
  indicadores: 'Visão geral',
  solicitacoes: 'Solicitações',
  categorias: 'Categorias',
  produtos: 'Produtos',
  modelos: 'Modelos',
  perguntas: 'Perguntas',
  alternativas: 'Alternativas',
  sugestoes: 'Sugestões',
  configuracao: 'Contatos',
  senha: 'Alterar senha',
}
const schema = {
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
const refs = {
  produto_id: 'produtos',
  categoria_id: 'categorias',
  pergunta_id: 'perguntas',
  exibir_se_alternativa_id: 'alternativas',
}
const labels = {
  produto_id: 'Produto',
  categoria_id: 'Categoria',
  pergunta_id: 'Pergunta de escolha',
  exibir_se_alternativa_id: 'Exibir se marcada esta alternativa anterior',
  rotulo: 'Rótulo',
  descricao: 'Descrição',
  preco_indicativo: 'Preço indicativo (R$)',
  imagem_url: 'Imagem (URL HTTPS)',
  obrigatoria: 'Obrigatória',
  orcamento: 'Orçamento',
  whatsapp: 'WhatsApp com país e DDD, só números',
  instagram: 'Instagram sem @',
}
const lists = {
  status: ['pendente', 'em atendimento', 'vendido', 'cancelado'],
  tipo: ['texto', 'numero', 'data', 'escolha'],
  finalidade: [
    'Presente',
    'Uso pessoal',
    'Evento',
    'Brinde empresarial',
    'Revenda',
  ],
  orcamento: ['A combinar', 'Até R$ 100', 'R$ 100 a R$ 300', 'Acima de R$ 300'],
}
const panel = $('#panel'),
  error = $('.error')
const title = (x) =>
  x.nome ||
  x.rotulo ||
  x.enunciado ||
  x.whatsapp ||
  x.status ||
  'Configurar canais'
function handle(e) {
  error.textContent = e.message
}
$('form').onsubmit = async (e) => {
  e.preventDefault()
  try {
    sessionStorage.token = (
      await api('admin/login', Object.fromEntries(new FormData(e.target)))
    ).token
    location.reload()
  } catch (e) {
    handle(e)
  }
}
async function openTab(t) {
  error.textContent = ''
  $('nav').innerHTML = Object.entries(tabs)
    .map(
      ([k, v]) =>
        '<button data-key="' +
        k +
        '" class="' +
        (k === t ? '' : 'soft') +
        '">' +
        v +
        '</button>',
    )
    .join('')
  $('nav')
    .querySelectorAll('button')
    .forEach((el) => (el.onclick = () => openTab(el.dataset.key).catch(handle)))
  if (t === 'senha') {
    panel.innerHTML = `<form><h2>Alterar senha</h2>
    <label>Senha atual<input type="password" name="atual" autocomplete="current-password" required></label>
    <label>Nova senha (mínimo de 12 caracteres)<input type="password" name="nova" minlength="12" autocomplete="new-password" required></label>
    <label>Confirme a nova senha<input type="password" name="confirmar" autocomplete="new-password" required></label>
    <button>Salvar e sair de todas as sessões do painel</button></form>`
    $('form').onsubmit = async (e) => {
      e.preventDefault()
      const { atual, nova, confirmar } = Object.fromEntries(
        new FormData(e.target),
      )
      if (nova !== confirmar)
        return (error.textContent = 'As senhas não coincidem.')
      try {
        await api('admin/senha', { atual, nova }, 'PUT')
        sessionStorage.removeItem('token')
        location.reload()
      } catch (e) {
        handle(e)
      }
    }
    return
  }
  const items = await api('admin/' + t)
  panel.innerHTML = '<div class="row"><h2>' + tabs[t] + '</h2></div>'
  if (t === 'indicadores') {
    const total = (n) =>
      Number(items.eventos.find((x) => x.etapa === n)?.total || 0)
    panel.innerHTML +=
      '<div class="grid">' +
      [
        [
          'Pedidos registrados',
          items.produtos.reduce((s, x) => s + Number(x.total), 0),
        ],
        [
          'Conclusão',
          total(1) ? Math.round((100 * total(6)) / total(1)) + '%' : '—',
        ],
        ['Tempo médio', items.tempo ? items.tempo + ' s' : '—'],
        ['Cliques no WhatsApp', total(7)],
      ]
        .map(([k, v]) => '<article>' + k + '<h2>' + v + '</h2></article>')
        .join('') +
      '</div><h3>Sessões por etapa</h3>' +
      ['Finalidade', 'Modelo', 'Arte', 'Quantidade', 'Revisão', 'Conclusão']
        .map((x, i) => '<p>' + x + ' · ' + total(i + 1) + '</p>')
        .join('') +
      '<h3>Pedidos por produto</h3>' +
      items.produtos
        .map((x) => '<p>' + esc(x.nome) + ' · ' + x.total + '</p>')
        .join('')
    return
  }
  if (schema[t].includes('ativo')) {
    const add = document.createElement('button')
    add.textContent = '+ Cadastrar'
    add.onclick = () => edit(t, {}).catch(handle)
    $('.admin .row').append(add)
  }
  if (!items.length)
    panel.insertAdjacentHTML('beforeend', '<p>Nenhum registro ainda.</p>')
  for (const x of items) {
    const item = document.createElement('article')
    item.innerHTML =
      '<div class="row"><strong>#' +
      x.id +
      ' · ' +
      esc(title(x)) +
      (x.ativo === false ? ' (inativo)' : '') +
      '</strong><button>Editar</button></div>' +
      (x.produto_id ? 'Produto #' + x.produto_id : '') +
      (x.pergunta_id ? ' · Pergunta #' + x.pergunta_id : '') +
      (x.ordem ? ' · Ordem ' + x.ordem : '') +
      (x.resumo ? '<pre>' + esc(x.resumo) + '</pre>' : '')
    item.querySelector('button').onclick = () => edit(t, x).catch(handle)
    if (x.anexos?.length) showAttachments(item, x.anexos)
    panel.append(item)
  }
}
async function edit(t, x) {
  const keys = schema[t].split(' ')
  const choices = { ...lists }
  for (const key of keys.filter((k) => refs[k])) {
    choices[key] = (await api('admin/' + refs[key]))
      .filter((y) => key !== 'pergunta_id' || y.tipo === 'escolha')
      .map((y) => [
        y.id,
        '#' +
          y.id +
          ' ' +
          title(y) +
          (y.produto_id ? ' · Produto #' + y.produto_id : ''),
      ])
  }
  panel.innerHTML =
    '<form><h2>' +
    tabs[t] +
    '</h2>' +
    keys
      .map((k) => {
        const v = x[k] ?? '',
          bool = ['ativo', 'obrigatoria'].includes(k)
        const attrs =
          ' name="' +
          k +
          '" ' +
          ([
            'nome',
            'produto_id',
            'categoria_id',
            'pergunta_id',
            'enunciado',
            'rotulo',
            'ordem',
            'tipo',
            'status',
          ].includes(k)
            ? 'required'
            : '')
        let input =
          '<input ' +
          attrs +
          ' value="' +
          esc(v) +
          '" ' +
          (k === 'ordem'
            ? 'type="number" min="1"'
            : k === 'preco_indicativo'
              ? 'type="number" min="0" step=".01"'
              : k === 'imagem_url'
                ? 'type="url"'
                : '') +
          '>'
        if (bool)
          input =
            '<input type="checkbox" ' +
            attrs +
            (x[k] !== false ? ' checked' : '') +
            '>'
        if (choices[k])
          input =
            '<select ' +
            attrs +
            '><option value="">—</option>' +
            options(choices[k], v) +
            '</select>'
        return (
          '<label>' +
          (labels[k] || k[0].toUpperCase() + k.slice(1)) +
          ' ' +
          input +
          '</label>'
        )
      })
      .join('') +
    '<div class="row"><button type="button" class="soft">Cancelar</button><button>Salvar</button></div></form>'
  $('form button').onclick = () => openTab(t).catch(handle)
  $('form').onsubmit = async (e) => {
    e.preventDefault()
    const data = Object.fromEntries(new FormData(e.target))
    for (const el of e.target.querySelectorAll('[type=checkbox]'))
      data[el.name] = el.checked
    try {
      await api(
        'admin/' + t + (x.id ? '/' + x.id : ''),
        data,
        x.id ? 'PUT' : 'POST',
      )
      await openTab(t)
    } catch (e) {
      handle(e)
    }
  }
  window.scrollTo(0, 0)
}
if (sessionStorage.token) {
  $('#exit').textContent = 'Sair'
  $('#exit').onclick = () => sessionStorage.removeItem('token')
  openTab('indicadores').catch(handle)
}

async function attachment(id, original = false) {
  const r = await fetch(
    '/api/admin/anexos/' + id + (original ? '?original=1' : ''),
    {
      headers: { Authorization: 'Bearer ' + sessionStorage.token },
    },
  )
  if (!r.ok) throw Error('Não foi possível abrir o anexo. Confira sua sessão.')
  return URL.createObjectURL(await r.blob())
}
function showAttachments(item, attachments) {
  const group = document.createElement('div')
  group.className = 'attachments'
  item.insertAdjacentHTML('beforeend', '<h3>Imagens do pedido</h3>')
  item.append(group)
  for (const file of attachments) {
    const tile = document.createElement('figure')
    tile.innerHTML =
      '<img alt="Referência do cliente"><figcaption></figcaption><button class="soft">Baixar original</button>'
    tile.querySelector('figcaption').textContent = file.nome
    const img = tile.querySelector('img')
    attachment(file.id)
      .then((url) => {
        img.onload = img.onerror = () => URL.revokeObjectURL(url)
        img.src = url
      })
      .catch(handle)
    const button = tile.querySelector('button')
    button.onclick = async () => {
      button.disabled = true
      try {
        const a = document.createElement('a')
        a.href = await attachment(file.id, true)
        a.download = file.nome
        a.click()
        setTimeout(() => URL.revokeObjectURL(a.href), 30000)
      } catch (e) {
        handle(e)
      } finally {
        button.disabled = false
      }
    }
    group.append(tile)
  }
}
