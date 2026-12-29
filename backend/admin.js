const pool = require('./db')
async function create() {
  const email = process.argv[2],
    senha = require('fs').readFileSync(0, 'utf8').trim()
  if (
    !email?.includes('@') ||
    senha.length < 12 ||
    Buffer.byteLength(senha) > 72
  )
    throw Error('Informe email e senha de 12 a 72 bytes')
  await pool.query(
    'INSERT INTO administradores(nome,email,senha_hash) VALUES($1,$2,$3)',
    [email.split('@')[0], email, await require('bcryptjs').hash(senha, 12)],
  )
  console.log('Administrador criado')
}
create()
  .catch((e) => {
    console.error(e.code || e.message)
    process.exitCode = 1
  })
  .finally(() => pool.end())
