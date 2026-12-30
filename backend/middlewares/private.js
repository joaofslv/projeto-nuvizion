const express = require('express')
const jwt = require('jsonwebtoken')
const { OAuth2Client } = require('google-auth-library')

module.exports = function privateAccess(env, google = new OAuth2Client()) {
  const router = express.Router()
  const id = (env.GOOGLE_CLIENT_ID || '').trim()
  const key = env.VIEWER_SECRET || ''
  const allowed = new Set(
    (env.VIEWER_EMAILS || '')
      .toLowerCase()
      .split(',')
      .map((v) => v.trim()),
  )
  const errors = []
  if (!/^[\w-]+\.apps\.googleusercontent\.com$/.test(id))
    errors.push('GOOGLE_CLIENT_ID ausente ou inválido')
  if (key.trim().length < 32 || key === env.JWT_SECRET)
    errors.push('VIEWER_SECRET precisa de 32 caracteres ou mais e deve ser diferente de JWT_SECRET')
  if (allowed.size !== 2 || ![...allowed].every(email => /^[a-z0-9.]+@gmail\.com$/.test(email)))
    errors.push('VIEWER_EMAILS exige dois Gmail distintos separados por vírgula')
  const ready = errors.length === 0
  if (!ready) console.error('[Acesso privado] ' + errors.join(' | '))
  const cookie = '__Host-nuvizion'
  router.use((req, res, next) => {
    res.set('Cache-Control', 'private, no-store')
    res.set('X-Robots-Tag', 'noindex, nofollow')
    res.set('X-Frame-Options', 'DENY')
    if (!ready) return res.status(503).send('Acesso privado em configuração.')
    next()
  })
  router.get('/entrar', (req, res) =>
    res.type('html').send(`<!doctype html>
  <html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Acesso privado • Nuvizion</title>
  <style>body{margin:0;display:grid;place-items:center;min-height:100dvh;background:#151317;color:white;font:16px system-ui}main{text-align:center;border-radius:24px;background:#252128;padding:32px 20px}h1{letter-spacing:4px}p{color:#e7a1ff}#login{display:flex;justify-content:center}</style>
  <main><h1>NUVIZION</h1><p>Demonstração privada</p><div id="login"></div><p role="alert"></p></main>
  <script>
  async function authenticate({credential}){
    try{
      const response=await fetch('/entrar',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({credential})})
      if(response.ok)return location.replace('/')
    }catch{}
    document.querySelector('[role=alert]').textContent='Não foi possível entrar. Confira a conta selecionada.'
  }
  function init(){
    google.accounts.id.initialize({client_id:'${id}',callback:authenticate})
    google.accounts.id.renderButton(document.querySelector('#login'),{theme:'filled_black',shape:'pill'})
  }
  </script><script src="https://accounts.google.com/gsi/client" onload="init()" async></script></html>`),
  )
  router.post('/entrar', express.json({ limit: '12kb' }), async (req, res) => {
    if (!req.is('application/json') || typeof req.body?.credential !== 'string')
      return res.sendStatus(400)
    try {
      const ticket = await google.verifyIdToken({
        idToken: req.body.credential,
        audience: id,
      })
      const { email, email_verified } = ticket.getPayload()
      if (email_verified !== true || !allowed.has(email?.toLowerCase()))
        return res.sendStatus(403)
      const token = jwt.sign({ email: email.toLowerCase() }, key, {
        audience: 'preview',
        expiresIn: '4h',
      })
      res.cookie(cookie, token, {
        secure: true,
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        maxAge: 14400000,
      })
      res.sendStatus(204)
    } catch {
      return res.sendStatus(403)
    }
  })
  router.post('/sair', (req, res) => {
    res.clearCookie(cookie, {
      secure: true,
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
    })
    res.redirect(303, '/entrar')
  })
  router.use((req, res, next) => {
    const token = req.headers.cookie
      ?.split(/;\s*/)
      .find((v) => v.startsWith(cookie + '='))
      ?.slice(cookie.length + 1)
    let viewer
    try {
      viewer = jwt.verify(token, key, {
        audience: 'preview',
        algorithms: ['HS256'],
      })
    } catch {}
    if (viewer && allowed.has(viewer.email)) return next()
    if (
      req.method === 'GET' &&
      req.accepts('html') &&
      !req.path.startsWith('/api/')
    )
      return res.redirect('/entrar')
    res.sendStatus(401)
  })
  return router
}
