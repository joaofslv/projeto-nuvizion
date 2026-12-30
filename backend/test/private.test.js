const test = require('node:test')
const assert = require('node:assert/strict')
const express = require('express')
const gate = require('../middlewares/private')
test('Demonstração privada', async (t) => {
  const app = express()
  const env = {
    VIEWER_SECRET: 'x'.repeat(48),
    GOOGLE_CLIENT_ID: ' teste.apps.googleusercontent.com ',
    VIEWER_EMAILS: 'a@gmail.com,b@gmail.com',
  }
  const fake = {
    async verifyIdToken({ idToken, audience }) {
      assert.equal(audience, env.GOOGLE_CLIENT_ID.trim())
      if (idToken === 'bad') throw Error()
      return {
        getPayload: () => ({
          email: idToken === 'unverified' ? 'a@gmail.com' : idToken,
          email_verified: idToken !== 'unverified',
        }),
      }
    },
  }
  app.use('/incomplete', gate({}, fake))
  app.use(gate(env, fake))
  app.use((req, res) => res.send('privado'))
  const server = app.listen(0, '127.0.0.1')
  await new Promise((resolve) => server.once('listening', resolve))
  t.after(() => server.close())
  const get = (path, options) =>
    fetch('http://127.0.0.1:' + server.address().port + path, {
      redirect: 'manual',
      ...options,
    })
  const login = (credential) =>
    get('/entrar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ credential }),
    })
  assert.equal((await get('/incomplete')).status, 503)
  for (const path of ['/', '/admin.html', '/assets/logo.svg'])
    assert.equal((await get(path)).status, 302)
  assert.equal((await get('/api/produtos')).status, 401)
  for (const id of ['bad', 'unverified', 'c@gmail.com'])
    assert.equal((await login(id)).status, 403)
  for (const id of ['a@gmail.com', 'b@gmail.com']) {
    const r = await login(id)
    assert.equal(r.status, 204)
    const raw = r.headers.get('set-cookie')
    assert.match(raw, /HttpOnly; Secure/)
    const cookie = raw.split(';')[0]
    assert.equal((await get('/', { headers: { cookie } })).status, 200)
    assert.equal(
      (await get('/api/produtos', { headers: { cookie: cookie + 'x' } }))
        .status,
      401,
    )
  }
})
