require('dotenv').config()
const express = require("express")
const mongoose = require('mongoose')

const app = express()
const PORT = 3000

app.use(express.urlencoded({ extended: true }))

app.post('/enviar', (req, res) => {
    const { name, email } = req.body;

    console.table(req.body);

    res.send(`
        <h2>Dados recebidos com sucesso!</h2>
        <p><strong>Nome:</strong> ${name}</p>
        <p><strong>E-mail:</strong> ${email}</p>
        <a  href="javascript:history.back()">Voltar</a>    
    `)
})

app.listen(PORT, () => console.log(`Servidor rodando em http://localhost:${PORT}`))