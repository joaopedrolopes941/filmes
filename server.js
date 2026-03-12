import Fastify from 'fastify'
import { Pool } from 'pg'

const sql = new Pool({
    user: "postgres",
    password: "senai",
    host: "localhost",
    port: 5432,
    database: "cinema_db"
})

const servidor = Fastify();

servidor.get('/filmes', async () => {
    const resultado = await sql.query('select * from filmes')
    return resultado.rows
})

servidor.post('/filmes', async (request, reply) => {
    const body = request.body

    if (!body || !body.titulo || !body.genero || !body.ano_lancamento || !body.diretor) {
        {
            return reply.status(400).send({ message: "titulo, genêro, ano de lancamento e diretor são obrigatórios" })
        }
    }

    const ano= parseInt(body.ano_lancamento)
    if (Number.isNaN(ano))  {
        return reply.status(400).send({ message: "ano_lancamento deve ser um número inteiro" })
    }

    const resultado = await sql.query('insert into  filmes (titulo, genero, ano_lancamento, diretor) values ($1, $2, $3, $4)', [body.titulo, body.genero, body.ano_lancamento, body.diretor])
    reply.status(201).send({ message: 'FILME Criado' })
})

servidor.put('/filmes/:id', async (request, reply) => {
    const body = request.body
    const id = request.params.id

    if (!body || !body.titulo || !body.genero || !body.ano_lancamento || !body.diretor) {
        return reply.status(400).send({ message: "titulo, genêro, ano de lancamento e diretor são obrigatórios" })
    }

    else if (!id) {
        return reply.status(400).send({
            message: "id obrigatório"
        })
    }

    const filme = await sql.query('SELECT * FROM filmes WHERE id = $1', [id])
    if (filme.rows.length === 0) {
        return reply.status(404).send({
            message: "filme não encontrado"
        })
    }
    const resultado = await sql.query('UPDATE filmes SET titulo = $1, genero = $2, ano_lancamento = $3, diretor = $4 WHERE id = $5', [body.titulo, body.genero, body.ano_lancamento, body.diretor, id])

    reply.status(200).send({ message: 'FILME ATUALIZADO' })
})

servidor.delete('/filmes/:id', async (request, reply) => {
    const id = request.params.id

    if (!id) {
        return reply.status(400).send({ message: "id obrigatório" })
    }

    const resultado = await sql.query('DELETE FROM filmes WHERE id = $1', [id])
    console.log(resultado);

    reply.status(200).send({ message: 'FILME DELETADO' })
})

servidor.listen({ port: 3000 })