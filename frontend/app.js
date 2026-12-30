const wizard = $('#wizard'),
  form = $('#step')
let catalog = [],
  config = {},
  slide = 0,
  p,
  d,
  n
const purposes = [
  'Presente',
  'Uso pessoal',
  'Evento',
  'Brinde empresarial',
  'Revenda',
]
const budgets = [
  'A combinar',
  'Até R$ 100',
  'R$ 100 a R$ 300',
  'Acima de R$ 300',
]
function art(x) {
  const key = x.categoria
    .toLowerCase()
    .split(' ')[0]
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
  return (
    x.imagem_url ||
    '/assets/' +
      (['canecas', 'camisetas', 'garrafas'].includes(key)
        ? key
        : 'impressoes') +
      '.svg'
  )
}
function showSlide(i) {
  if (!catalog.length) return
  slide = (i + catalog.length) % catalog.length
  $('#heroArt').src = art(catalog[slide]).replace(
    '/assets/canecas.svg',
    '/assets/marca.svg',
  )
  $('#heroArt').alt = catalog[slide].nome
  $('#dots').innerHTML = catalog
    .map((_, j) => '<b class="' + (j === slide ? 'on' : '') + '"></b>')
    .join('')
}
document
  .querySelectorAll('.controls button')
  .forEach((el, i) => (el.onclick = () => showSlide(slide + (i ? 1 : -1))))
function card(x, label, url, idea) {
  const el = document.createElement('button')
  el.className = 'card'
  el.innerHTML =
    '<img alt="" src="' +
    esc(url) +
    '"><div class="row">' +
    esc(label) +
    '<b>↗</b></div>'
  el.onclick = () => start(x, idea)
  return el
}
async function init() {
  ;[catalog, config] = await Promise.all([api('produtos'), api('configuracao')])
  if (config.instagram) {
    $('#insta').hidden = false
    $('#insta').href = 'https://instagram.com/' + config.instagram
  }
  $('#cards').textContent = catalog.length ? '' : 'Catálogo em atualização.'
  for (const x of catalog) $('#cards').append(card(x, x.nome, art(x)))
  showSlide(0)
  const all = await Promise.all(catalog.map((x) => api('produtos/' + x.id)))
  for (const x of all) {
    const s = x.sugestoes.find((s) => s.imagem_url)
    $('#ideas').append(
      card(
        x,
        s?.nome ||
          [
            'Flor sorridente',
            'Arte tropical',
            'Estampa floral',
            'Miniatura divertida',
          ][all.indexOf(x) % 4],
        s?.imagem_url || art(x),
        s?.nome ||
          [
            'Flor sorridente',
            'Arte tropical',
            'Estampa floral',
            'Miniatura divertida',
          ][all.indexOf(x) % 4],
      ),
    )
  }
}
init().catch((e) => ($('#cards').textContent = e.message))
$('.close').onclick = () => wizard.close()
function track(etapa) {
  api('eventos', { sessao: d.sessao, etapa }).catch(() => {})
}
async function start(x, idea) {
  try {
    p = await api('produtos/' + x.id)
    d = {
      produto_id: p.id,
      sessao: crypto.randomUUID(),
      quantidade: 1,
      orcamento: budgets[0],
      tipo_arte: idea ? 'Inspiração' : 'Já tenho uma ideia',
      descricao: idea || '',
    }
    n = 1
    render()
    wizard.showModal()
  } catch (e) {
    alert(e.message)
  }
}
function field(k, label, list, required = false, type = 'text', attrs = '') {
  const a = ' name="' + k + '" ' + (required ? 'required ' : '') + attrs
  return (
    '<label>' +
    esc(label) +
    (list
      ? '<select' +
        a +
        '><option value="">Selecione…</option>' +
        options(list, d[k]) +
        '</select>'
      : type === 'textarea'
        ? '<textarea maxlength="1500"' + a + '>' + esc(d[k]) + '</textarea>'
        : '<input type="' +
          type +
          '"' +
          a +
          ' maxlength="300" value="' +
          esc(d[k]) +
          '">') +
    '</label>'
  )
}
function questions() {
  const seen = new Set()
  return p.perguntas.filter((q) => {
    if (q.exibir_se_alternativa_id && !seen.has(q.exibir_se_alternativa_id))
      return false
    if (q.tipo === 'escolha' && d['q' + q.id]) seen.add(+d['q' + q.id])
    return true
  })
}
function summary() {
  const lines = [
    'Produto: ' + p.nome,
    'Finalidade: ' + d.finalidade,
    'Modelo: ' +
      (p.modelos.find((m) => m.id === +d.modelo_id)?.nome || 'A definir'),
  ]
  for (const q of questions()) {
    const v = d['q' + q.id]
    if (v)
      lines.push(
        q.enunciado +
          ': ' +
          (q.alternativas.find((a) => a.id === +v)?.rotulo || v),
      )
  }
  return lines
    .concat([
      'Arte: ' + d.tipo_arte,
      'Detalhes: ' + (d.descricao.trim() || 'Ver imagens anexadas.'),
      'Quantidade: ' + d.quantidade,
      'Orçamento: ' + d.orcamento,
      'Prazo: ' +
        (d.prazo ? d.prazo.split('-').reverse().join('/') : 'A combinar'),
    ])
    .join('\n')
}
function save() {
  Object.assign(d, Object.fromEntries(new FormData(form)))
}
function render() {
  track(n)
  const title = [
    '',
    'Qual é a ocasião?',
    'Escolha os detalhes',
    'Como será a arte?',
    'Quantidade e prazo',
    'Revise seu pedido',
  ][n]
  let html = ''
  if (n === 1)
    html =
      field('finalidade', 'Finalidade', purposes, true) +
      (p.descricao ? '<p>' + esc(p.descricao) + '</p>' : '') +
      (p.preco_indicativo
        ? '<p>Preço indicativo de R$ ' + esc(p.preco_indicativo) + '</p>'
        : '')
  if (n === 2) {
    html =
      '<p>Deixe em branco o que preferir combinar depois. * Obrigatório</p>' +
      field(
        'modelo_id',
        'Modelo',
        p.modelos.map((m) => [m.id, m.nome]),
      )
    const model = p.modelos.find((m) => m.id === +d.modelo_id)
    if (model?.imagem_url)
      html +=
        '<img width="110" alt="Modelo" src="' + esc(model.imagem_url) + '">'
    for (const q of questions()) {
      html += field(
        'q' + q.id,
        q.enunciado + (q.obrigatoria ? ' *' : ''),
        q.tipo === 'escolha'
          ? q.alternativas.map((a) => [a.id, a.rotulo])
          : null,
        q.obrigatoria,
        { numero: 'number', data: 'date' }[q.tipo] || 'text',
      )
      const a = q.alternativas.find((a) => a.id === +d['q' + q.id])
      if (a?.imagem_url)
        html += '<img width="100" alt="" src="' + esc(a.imagem_url) + '">'
    }
  }
  if (n === 3) {
    html = field(
      'tipo_arte',
      'Personalização',
      ['Já tenho uma ideia', 'Preciso de sugestões', 'Inspiração'],
      true,
    )
    if (d.tipo_arte === 'Preciso de sugestões') {
      const styles = [
        ...new Set(p.sugestoes.map((s) => s.estilo).filter(Boolean)),
      ]
      html +=
        field('estilo', 'Filtrar por estilo', styles) +
        field('orcamento', 'Faixa de orçamento', budgets, true)
      const items = p.sugestoes.filter(
        (s) =>
          (!s.finalidade || s.finalidade === d.finalidade) &&
          (!d.estilo || s.estilo === d.estilo) &&
          (!s.orcamento || s.orcamento === d.orcamento),
      )
      html +=
        '<div class="choices">' +
        (items
          .map(
            (s) =>
              '<button type="button" data-idea="' +
              esc(s.nome) +
              '"><img alt="" src="' +
              esc(
                s.imagem_url ||
                  '/assets/idea' +
                    ((Math.max(0, styles.indexOf(s.estilo)) % 3) + 1) +
                    '.svg',
              ) +
              '">' +
              esc(s.nome) +
              '</button>',
          )
          .join('') || 'Sem sugestões para esse filtro.') +
        '</div>'
    }
    html +=
      field(
        'descricao',
        'Texto, arte ou referência',
        null,
        false,
        'textarea',
        'placeholder="Ex.: Ana em letras lilás com pequenas flores"',
      ) +
      `<label class="upload">Anexar logo, foto ou inspiração
      <span>Até 3 imagens JPG, PNG ou WebP de 5 MB cada e até 25 MP.</span>
      <input type="file" id="files" multiple accept="image/png,image/jpeg,image/webp"></label>
      <div id="images" class="attachments"></div>
      <p>As imagens serão enviadas ao painel da equipe ao confirmar o pedido. O WhatsApp recebe apenas o resumo.</p>`
  }
  if (n === 4)
    html =
      field(
        'quantidade',
        'Quantidade',
        null,
        true,
        'number',
        'min="1" max="2147483647"',
      ) +
      field('orcamento', 'Orçamento total', budgets, true) +
      field(
        'prazo',
        'Prazo desejado (opcional)',
        null,
        false,
        'date',
        'min="' + new Date().toLocaleDateString('sv-SE') + '"',
      )
  if (n === 5)
    html =
      '<pre>' +
      esc(summary()) +
      '</pre><div id="images" class="attachments"></div><p>Ao confirmar, suas escolhas ficarão registradas para preparar o orçamento. Evite dados pessoais. Valores e prazo dependem de avaliação. Você decide se envia a mensagem no WhatsApp.</p>'
  form.innerHTML =
    '<small>' +
    esc(p.nome) +
    ' · ' +
    n +
    ' DE 5</small><h2>' +
    title +
    '</h2><progress max="5" value="' +
    n +
    '"></progress>' +
    html +
    '<div class="error" role="alert"></div><div class="row actions"><button type="button" class="soft" id="back">' +
    (n === 1 ? 'Produtos' : 'Voltar') +
    '</button><button type="submit">' +
    (n === 5 ? 'Confirmar pedido' : 'Continuar →') +
    '</button></div>'
  if (n === 3 || n === 5) showImages()
  $('#back').onclick = () => {
    save()
    if (n === 1) {
      wizard.close()
      location.hash = 'catalogo'
    } else {
      n--
      render()
    }
  }
  form
    .querySelectorAll('[data-idea]')
    .forEach(
      (btn) =>
        (btn.onclick = () =>
          (form.elements.descricao.value = btn.dataset.idea)),
    )
  wizard.scrollTop = 0
}
form.onchange = (e) => {
  if (e.target.tagName === 'SELECT' && (n === 2 || n === 3)) {
    save()
    const y = wizard.scrollTop
    render()
    wizard.scrollTop = y
  }
}
form.onsubmit = async (e) => {
  e.preventDefault()
  save()
  if (n === 3 && !d.descricao.trim() && !images.length) {
    $('.error').textContent =
      'Descreva sua ideia, escolha uma sugestão ou anexe uma imagem.'
    return
  }
  if (n < 5) {
    n++
    render()
    return
  }
  const btn = form.querySelector('[type=submit]')
  btn.disabled = true
  try {
    const pedido = {
      ...d,
      descricao: d.descricao.trim(),
      respostas: Object.fromEntries(
        questions().map((q) => [q.id, d['q' + q.id]]),
      ),
    }
    const body = new FormData()
    body.append('pedido', JSON.stringify(pedido))
    for (const { file } of images) body.append('anexos', file)
    const session = d.sessao
    btn.textContent = 'Enviando…'
    $('#back').disabled = true
    const r = await api('solicitacoes', images.length ? body : pedido)
    if (d.sessao !== session) return
    clearImages()
    track(6)
    form.innerHTML =
      '<small>SOLICITAÇÃO #' +
      r.id +
      '</small><h2>Resumo pronto!</h2><pre>' +
      esc(r.resumo) +
      '</pre><div class="row actions"><button type="button" class="soft" id="copy">Copiar resumo</button>' +
      (config.whatsapp
        ? '<a class="btn" id="wa" target="_blank" rel="noopener" href="https://wa.me/' +
          config.whatsapp +
          '?text=' +
          encodeURIComponent(r.resumo) +
          '">Abrir WhatsApp ↗</a>'
        : '<p>WhatsApp comercial ainda não configurado.</p>') +
      '</div>'
    if ($('#wa')) $('#wa').onclick = () => track(7)
    $('#copy').onclick = async () => {
      await navigator.clipboard.writeText(r.resumo)
      $('#copy').textContent = 'Copiado!'
    }
    wizard.scrollTop = 0
  } catch (err) {
    if (!btn.isConnected) return
    $('.error').textContent = err.message
    btn.textContent = 'Confirmar pedido'
    $('#back').disabled = false
    btn.disabled = false
  }
}

const images = []
function clearImages() {
  for (const item of images) URL.revokeObjectURL(item.url)
  images.length = 0
}
wizard.addEventListener('close', clearImages)
function showImages() {
  const container = $('#images')
  container.replaceChildren()
  images.forEach(({ file, url }, index) => {
    const tile = document.createElement('figure')
    tile.innerHTML = '<img alt="Prévia"><figcaption></figcaption>'
    tile.querySelector('img').src = url
    tile.querySelector('figcaption').textContent = file.name
    if (n === 3) {
      const remove = document.createElement('button')
      remove.type = 'button'
      remove.textContent = 'Remover'
      remove.onclick = () => {
        URL.revokeObjectURL(url)
        images.splice(index, 1)
        showImages()
        $('.error').textContent = ''
      }
      tile.append(remove)
    }
    container.append(tile)
  })
  if (n === 3) {
    const picker = $('#files')
    picker.disabled = images.length === 3
    picker.onchange = () => {
      const files = Array.from(picker.files)
      picker.value = ''
      const error = $('.error')
      if (files.length + images.length > 3) {
        error.textContent = 'Selecione no máximo 3 imagens no total.'
        return
      }
      if (
        files.some(
          (f) =>
            !['image/jpeg', 'image/png', 'image/webp'].includes(f.type) ||
            f.size > 5242880 ||
            !f.size,
        )
      ) {
        error.textContent =
          'Selecione imagens JPG, PNG ou WebP de até 5 MB cada.'
        return
      }
      for (const file of files)
        images.push({ file, url: URL.createObjectURL(file) })
      error.textContent = ''
      showImages()
    }
  }
}
