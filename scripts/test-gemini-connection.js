const fs = require('fs');
const path = require('path');
const { GoogleGenerativeAI } = require('@google/generative-ai');

async function testGemini() {
    try {
        console.log('Lendo .env...');
        const envPath = path.join(__dirname, '..', '.env');
        const envContent = fs.readFileSync(envPath, 'utf8');

        // Extrair chave API
        const match = envContent.match(/GOOGLE_GEMINI_API_KEY=(.*)/);
        if (!match) {
            throw new Error('GOOGLE_GEMINI_API_KEY não encontrada no .env');
        }

        const apiKey = match[1].trim();
        console.log('API Key encontrada (primeiros 4 chars):', apiKey.substring(0, 4));

        console.log('Inicializando Gemini...');
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

        /*
        console.log('Enviando mensagem de teste processando...');
        const result = await model.generateContent('Diga "Olá, teste bem sucedido" se você estiver funcionando.');
        const response = await result.response;
        const text = response.text();
        console.log('SUCESSO! Resposta do Gemini:', text);
        */

        console.log("Listando modelos...");
        // Need to act on the class/client, not model instance usually?
        // Actually in GoogleGenerativeAI SDK, listing models is usually via an API call not directly on the instance easily unless using specific method.
        // Looking at docs: genAI doesn't have listModels directly in some versions?
        // Wait, usually it is not exposed in the high level GoogleGenerativeAI helper?
        // Let's try to just use 'gemini-pro' as a fallback test.

        /*
       const modelPro = genAI.getGenerativeModel({ model: 'gemini-pro' });
       console.log('Tentando gemini-pro...');
       const resultPro = await modelPro.generateContent('Teste');
       console.log('SUCESSO com gemini-pro:', resultPro.response.text());
       */

        /*
        console.log('Listando modelos via REST API...');
        try {
            const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
            const data = await response.json();
            if (data.models) {
                console.log('Modelos disponíveis:');
                const lines = data.models.map(m => `- ${m.name} (${m.supportedGenerationMethods.join(', ')})`).join('\n');
                fs.writeFileSync('clean_models.txt', lines, 'utf8');
                console.log('Saved to clean_models.txt');
                // data.models.forEach(m => console.log(`- ${m.name} (${m.supportedGenerationMethods.join(', ')})`));
            } else {
                console.log('Resposta inesperada:', JSON.stringify(data, null, 2));
            }
        } catch (err) {
            console.error('Erro no fetch:', err);
        }
        */

        const modelFinal = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
        console.log('Tentando gemini-2.0-flash...');
        const resultFinal = await modelFinal.generateContent('Teste rápido de conexão.');
        console.log('SUCESSO com gemini-2.0-flash:', resultFinal.response.text());

    } catch (error) {
        console.error('FALHA check log file');
        fs.writeFileSync('gemini-error.log', JSON.stringify(error, Object.getOwnPropertyNames(error), 2));
        fs.writeFileSync('gemini-error-msg.txt', error.toString());
    }
}

testGemini();
