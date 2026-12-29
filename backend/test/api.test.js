const test = require('node:test')
const assert = require('node:assert/strict')
const app = require('../server')
const pool = require('../db')
test('Acesso público e validações sem gravar pedidos', async (t) => {
  const server = app.listen(0, '127.0.0.1')
  await new Promise((resolve) => server.once('listening', resolve))
  t.after(async () => {
    server.close()
    await pool.end()
  })
  const get = (path) =>
    fetch('http://127.0.0.1:' + server.address().port + '/api/' + path)
  assert.equal((await get('admin/solicitacoes')).status, 401)
  assert.equal((await get('admin/administradores')).status, 401)
  assert.equal((await get('produtos/invalido')).status, 400)
  assert.equal((await get('categorias/-1/modelos')).status, 400)
  const r = await get('produtos')
  assert.equal(r.status, 200)
  const products = await r.json()
  for (const p of products) {
    const detail = await (await get('produtos/' + p.id)).json()
    assert.equal(detail.id, p.id)
    assert.ok(detail.modelos.every((m) => m.produto_id === p.id && m.ativo))
    assert.ok(detail.perguntas.every((q) => q.produto_id === p.id && q.ativo))
  }
})
