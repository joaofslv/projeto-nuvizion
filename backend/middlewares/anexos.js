const multer = require('multer')
const sharp = require('sharp')
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    files: 3,
    fileSize: 5 * 1024 * 1024,
    fields: 1,
    fieldSize: 100 * 1024,
  },
}).array('anexos', 3)

async function preparar(file) {
  const image = sharp(file.buffer, {
    limitInputPixels: 25000000,
    failOn: 'warning',
  })
  const { format, pages } = await image.metadata()
  if (
    !['jpeg', 'png', 'webp'].includes(format) ||
    pages > 1 ||
    file.mimetype !== 'image/' + format
  )
    throw Error()
  const miniatura = await image
    .rotate()
    .resize(400, 400, { fit: 'inside', withoutEnlargement: true })
    .webp()
    .toBuffer()
  const base = Buffer.from(file.originalname, 'latin1')
    .toString('utf8')
    .replace(/\.[^.]*$/, '')
    .replace(/[^\p{L}\p{N} _-]/gu, '_')
    .slice(0, 100)
  return {
    nome: (base || 'imagem') + '.' + format,
    tipo: file.mimetype,
    original: file.buffer,
    miniatura,
  }
}

module.exports = function anexos(req, res, next) {
  req.anexos = []
  if (!req.is('multipart/form-data')) return next()
  upload(req, res, async (error) => {
    if (error)
      return res
        .status(400)
        .json({ erro: 'Envie até 3 imagens de no máximo 5 MB cada.' })
    try {
      req.body = JSON.parse(req.body.pedido)
      for (const file of req.files) req.anexos.push(await preparar(file))
    } catch {
      return res
        .status(400)
        .json({
          erro: 'Confira os arquivos. Use JPG, PNG ou WebP estático de até 25 megapixels.',
        })
    }
    next()
  })
}
