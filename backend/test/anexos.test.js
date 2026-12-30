const test = require('node:test')
const assert = require('node:assert/strict')
const express = require('express')
const sharp = require('sharp')
const middleware = require('../middlewares/anexos')

test('Valida o conteúdo, tipo e quantidade dos anexos', async (t) => {
  const app = express()
  app.post('/', middleware, (req, res) =>
    res.json(req.anexos.map((a) => a.nome)),
  )
  const server = app.listen(0, '127.0.0.1')
  await new Promise((resolve) => server.once('listening', resolve))
  t.after(() => server.close())
  const png = await sharp({
    create: { width: 12, height: 12, channels: 3, background: '#fff' },
  })
    .png()
    .toBuffer()
  function send(buffer, count = 1, type = 'image/png') {
    const body = new FormData()
    body.append('pedido', '{}')
    for (let i = 0; i < count; i++)
      body.append('anexos', new Blob([buffer], { type }), 'arte.png')
    return fetch('http://127.0.0.1:' + server.address().port, {
      method: 'POST',
      body,
    })
  }
  assert.deepEqual(await (await send(png, 3)).json(), Array(3).fill('arte.png'))
  assert.equal((await send(png, 4)).status, 400)
  assert.equal((await send(png, 1, 'image/jpeg')).status, 400)
  assert.equal((await send('texto')).status, 400)
  assert.equal((await send(Buffer.alloc(5242881))).status, 400)
})
