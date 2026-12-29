const $ = (s) => document.querySelector(s)
const esc = (v) =>
  String(v ?? '').replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';')
async function api(path, body, method = body ? 'POST' : 'GET') {
  const r = await fetch('/api/' + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + (sessionStorage.token || ''),
    },
    body: JSON.stringify(body),
  })
  if (r.status === 204) return
  const data = await r.json().catch(() => null)
  if (!r.ok) {
    if (r.status === 401 && sessionStorage.token) {
      sessionStorage.removeItem('token')
      location.reload()
    }
    throw Error(data?.erro || 'Não foi possível concluir a operação.')
  }
  return data
}
const options = (list, value) =>
  list
    .map((x) => {
      const [v, n] = Array.isArray(x) ? x : [x, x]
      return (
        '<option value="' +
        esc(v) +
        '" ' +
        (String(v) === String(value) ? 'selected' : '') +
        '>' +
        esc(n) +
        '</option>'
      )
    })
    .join('')
