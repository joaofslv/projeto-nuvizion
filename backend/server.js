require('dotenv').config({ quiet: true })

const express = require('express')
const cors = require('cors')

const categoriasRoutes = require('./routes/categoriaRoutes')

const app = express()

const PORT = process.env.PORT || 3000

app.use(
  cors({
    origin: ['http://localhost:5500', 'http://127.0.0.1:5500'],
  }),
)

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
if (require.main === module)
  app.listen(PORT, '127.0.0.1', () =>
    console.log('Nuvizion em http://127.0.0.1:' + PORT),
  )
module.exports = app
