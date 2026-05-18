const { Client } = require('pg');
require('dotenv').config();

console.log('🚀 Iniciando Instalação Forçada do EXEC_SQL...');

// Tenta pegar URL do banco da variavel DATABASE_URL
// Se falhar, tenta construir a partir das outras vars (ex: SUPABASE_URL)
let connectionString = process.env.DATABASE_URL;

if (!connectionString) {
    console.log('⚠️ DATABASE_URL não encontrada. Tentando construir...');
    // Fallback: Tenta construir string padrão do Supabase
    // postgres://postgres:[PASSWORD]@[HOST]:5432/postgres
    // Precisamos da senha do banco, que geralmente não está no .env público (apenas SERVICE_ROLE).
    // Mas se o usuário rodar localmente, talvez ele tenha.
    console.error('❌ ERRO: Preciso da DATABASE_URL no .env para conectar direto no Postgres.');
    process.exit(1);
}

const client = new Client({
    connectionString: connectionString,
    ssl: { rejectUnauthorized: false }
});

async function forceInstall() {
    try {
        console.log('📡 Conectando ao Postgres...');
        await client.connect();

        console.log('🔨 Criando função exec_sql...');

        // Roda APENAS a criação da função, isolada de qualquer outra coisa
        const sql = `
            CREATE OR REPLACE FUNCTION exec_sql(query text)
            RETURNS void
            LANGUAGE plpgsql
            SECURITY DEFINER
            AS $$
            BEGIN
              EXECUTE query;
            END;
            $$;
        `;

        await client.query(sql);
        console.log('✅ SUCESSO! Função exec_sql instalada.');
        console.log('🚀 Agora os outros scripts vão funcionar.');

    } catch (err) {
        console.error('❌ Erro:', err.message);
        if (err.message.includes('ENOTFOUND')) {
            console.log('\n⚠️ DICA: Seu computador não está conseguindo acessar o endereço do banco.');
            console.log('Verifique sua internet ou VPN.');
        }
    } finally {
        await client.end();
    }
}

forceInstall();
