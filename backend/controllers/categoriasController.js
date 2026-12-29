const pool = require('../db')

// Listar todas as categorias ativas
async function listarCategorias(req, res) {
    try {
        const resultado = await pool.query(`
            SELECT * FROM categorias
            WHERE ativo = TRUE
            ORDER BY id
        `)

        res.json(resultado.rows)

    } catch (error) {
        console.error(error)

        res.status(500).json({
            erro: 'Erro ao listar categorias'
        })
    }
}

// Listar modelos de uma categoria
async function listarModelos(req, res) {
    try {
        const id = Number(req.params.id)

        if (!Number.isInteger(id) || id <= 0 || id > 2147483647) {
            return res.status(400).json({
                erro: 'ID inválido'
            })
        }

        const resultado = await pool.query(`
            SELECT m.*
            FROM modelos m
            JOIN categorias c ON c.id = m.categoria_id
            WHERE m.categoria_id = $1
            AND m.ativo = TRUE
            AND c.ativo = TRUE
            ORDER BY m.id
        `, [id])

        res.json(resultado.rows)

    } catch (error) {
        console.error(error)

        res.status(500).json({
            erro: 'Erro ao listar modelos'
        })
    }
}

module.exports = {
    listarCategorias,
    listarModelos
}