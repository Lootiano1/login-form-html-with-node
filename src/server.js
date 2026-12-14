require('dotenv').config()
const express = require("express")
const mongoose = require('mongoose')
const nodemailer = require('nodemailer')
const crypto = require('crypto')

const app = express()
const PORT = 3000

app.use(express.urlencoded({ extended: true }))
app.use(express.json())

// se abrir o HTML de outra origem local (ex.: Live Server / file://), habilite CORS simples
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Headers', 'Content-Type');
    if (req.method === 'OPTIONS') return res.sendStatus(204);
    next();
})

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

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: true,
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,

});

const pendingCodes = new Map();

app.post('/enviar-codigo', async (req, res) => {
    const name = req.body.name?.trim();
    const email = req.body.email?.trim().toLowerCase();
    console.log(email)
    if (!name || !email) {
        return res.status(400).json({ erro: "Nome e e-mail são obrigatórios." });
    }

    const code = String(crypto.randomInt(100000, 999999));
    pendingCodes.set(email, {
        code,
        expireIn: Date.now() + 10 * 60 * 1000,
    });

    try {
        await transporter.sendMail({
            from: `${process.env.SMTP_USER}`,
            to: email,
            subject: 'Seu código de verificação',
            text: `Olá, ${name}! Seu código de autenticação é: ${code}. Ele expira em 10 minutos.`,
        });

        return res.status(200).json({ message: 'código enviado.' });
    } catch (err) {
        console.log(err);
        return res.status(500).json({ erro: 'Falha ao enviar o e-mail.' });
    }
});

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