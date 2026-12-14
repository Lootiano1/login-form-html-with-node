const form = document.getElementById('registerForm')
const codeGroup = document.getElementById('codeGroup')
const codeInput = document.getElementById('code')
const submitBtn = document.getElementById('submitBtn')
const statusMsg = document.getElementById('statusMsg')

let step = 'solicitar-codigo';

form.addEventListener('submit', async (e) => {
    e.preventDefault()
    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();

    if (step === 'solicitar-codigo') {
        const res = await fetch('http://localhost:3000/enviar-codigo', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email })
        });
        const data = await res.json()

        if (!res.ok) {
            statusMsg.textContent = data.erro || 'Erro ao enviar código';
            return;
        }
    }
})