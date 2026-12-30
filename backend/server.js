require('dotenv').config({ quiet: true })

const express = require('express')
const cors = require('cors')

const categoriasRoutes = require('./routes/categoriaRoutes')

const app = express()

const PORT = process.env.PORT || 3000

const hosted = process.env.NODE_ENV === 'production' || !!process.env.RENDER
if (hosted) {
  app.use(require('./middlewares/private')(process.env))
  app.get('/api/session', (req, res) => res.json({ private: true }))
} else
  app.use(
    cors({
      origin: ['http://localhost:5500', 'http://127.0.0.1:5500'],
    }),
  )

if (!hosted) app.get('/api/session', (req, res) => res.json({ private: false }))
app.use(express.json())

app.get('/api/health', (req, res) => {
  res.json({
    mensagem: 'API Nuvizion funcionando!',
  })
})

// Rotas
app.use('/api/categorias', categoriasRoutes)

app.use('/api', require('./routes/api'))
app.use(express.static(require('path').join(__dirname, '../frontend')))
app.use((err, req, res, next) => {
  if (
    err.code?.startsWith?.('23') ||
    err.code?.startsWith?.('22') ||
    err.status === 400
  )
    return res
      .status(400)
      .json({ erro: 'Confira os campos, vínculos e valores duplicados.' })
  console.error(err.code || err.message)
  res.status(500).json({ erro: 'Não foi possível concluir. Tente novamente.' })
})
async function start() {
  // Cria a estrutura de anexos no banco configurado para este ambiente.
  const migration = require('path').join(
    __dirname,
    '../database/migrations/003_anexos.sql',
  )
  await require('./db').query(require('fs').readFileSync(migration, 'utf8'))
  app.listen(PORT, hosted ? '0.0.0.0' : process.env.HOST || '127.0.0.1', () =>
    console.log('Nuvizion na porta ' + PORT),
  )
}
if (require.main === module)
  start().catch((err) => {
    console.error('Falha ao preparar banco de dados', err.code)
    process.exit(1)
  })
module.exports = app
