require('dotenv').config()
const express = require("express")
const mongoose = require('mongoose')

const app = express()
const PORT = 3000

app.use(express.urlencoded({ extended: true }))
app.use(express.json())

// Schema para criar a tabela no banco
const contactSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true },
        email: { type: String, required: true, trim: true, lowercase: true },
    },
    { timestamps: { createdAt: "createdAt", updatedAt: "updatedAt" } }
);


const contact = mongoose.model('Contact', contactSchema);

// Cadastro de usuário no banco
app.post('/enviar', async (req, res) => {
    try {
        const name = req.body.name?.trim();
        const email = req.body.email?.trim();

        if (!name || !email) {
            return res.status(400).json({ erro: 'Nome e e-mail são obrigatórios.' });
        }

        const newContact = await contact.create({ name, email })

        return res.status(201).send(`
            <h2>Dados recebidos com sucesso!</h2>
            <p><strong>Nome:</strong> ${name}</p>
            <p><strong>E-mail:</strong> ${email}</p>
            <a  href="javascript:history.back()">Voltar</a>    
        `)
    } catch (err) {
        if (err.name === "ValidationError") {
            return res.status(400).json({ erro: err.message });
        }
        console.error("Error ao inserir no MongoDB:", err)
    }

    res.send(`
        <h2>Dados recebidos com sucesso!</h2>
        <p><strong>Nome:</strong> ${name}</p>
        <p><strong>E-mail:</strong> ${email}</p>
        <a  href="javascript:history.back()">Voltar</a>    
    `)
})

// ConnectionString do Banco
async function StartServer() {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("MongoDB: Connected");
    app.listen(PORT, () => console.log(`Server is running: http://localhost:${PORT}`))
}

StartServer().catch((err) => {
    console.error("Falha ao iniciar:", err)
    process.exit(1);
})