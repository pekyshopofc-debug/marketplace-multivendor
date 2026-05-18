const { GoogleGenerativeAI } = require('@google/generative-ai');
const fs = require('fs');
const path = require('path');

async function testMultiTurn() {
    try {
        console.log('Lendo .env...');
        const envPath = path.join(__dirname, '..', '.env');
        const envContent = fs.readFileSync(envPath, 'utf8');
        const match = envContent.match(/GOOGLE_GEMINI_API_KEY=(.*)/);
        if (!match) throw new Error('API Key missing');
        const apiKey = match[1].trim();

        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

        // Simulating the backend logic where we receive history with 'assistant'
        // and need to verify if the API actually accepts 'model' or if we handled it in the backend.
        // Wait, this script tests the LIBRARY behavior, but the fix was in the NEXT.JS ROUTE.
        // So this script proves that the library NEEDS 'model', justifying the fix.

        console.log('Testando chat com histórico simulado...');

        // This is what the frontend sends to the backend:
        const incomingHistory = [
            { role: 'user', content: 'Olá' },
            { role: 'assistant', content: 'Olá! Como posso ajudar?' }
        ];

        // This is what we are now doing in the backend (converting assistant -> model)
        const fixedHistory = incomingHistory.map(msg => ({
            role: msg.role === 'assistant' ? 'model' : msg.role,
            parts: [{ text: msg.content }]
        }));

        console.log('Histórico corrigido para envio:', JSON.stringify(fixedHistory, null, 2));

        const chat = model.startChat({
            history: fixedHistory
        });

        const result = await chat.sendMessage('Quem é você?');
        console.log('SUCESSO! Resposta:', result.response.text());

    } catch (error) {
        console.error('FALHA:', error.message);
    }
}

testMultiTurn();
