const express = require('express')

const router = express.Router()

const {
    listarCategorias,
    listarModelos
} = require('../controllers/categoriasController')

router.get('/', listarCategorias)

router.get('/:id/modelos', listarModelos)

module.exports = router