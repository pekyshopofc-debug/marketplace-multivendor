const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

console.log('🚀 Iniciando inspeção do banco de dados (via HTTPS)...');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('❌ Erro: Variáveis de ambiente faltando.');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function inspect() {
    try {
        console.log('📡 Conectando ao Supabase via REST API...');

        // 1. Verificar conexão básica
        const { data: stores, error: storeError } = await supabase.from('stores').select('id').limit(1);

        if (storeError) {
            console.error('❌ Falha na conexão:', storeError.message);
            return;
        }
        console.log('✅ Conexão HTTPS estabelecida com sucesso!');

        // 2. Verificar Tabela shipping_settings
        const { data: shipping, error: shipError } = await supabase
            .from('shipping_settings')
            .select('*')
            .limit(1);

        if (shipError) {
            console.log('⚠️ Tabela shipping_settings: ERRO ao ler (' + shipError.message + ')');
        } else {
            console.log('✅ Tabela shipping_settings: Acessível');
            if (shipping && shipping.length > 0) {
                const keys = Object.keys(shipping[0]);
                console.log('📋 Colunas encontradas:', keys.join(', '));

                const missing = [];
                if (!keys.includes('melhor_envio_app_name')) missing.push('melhor_envio_app_name');
                if (!keys.includes('melhor_envio_sandbox')) missing.push('melhor_envio_sandbox');

                if (missing.length > 0) {
                    console.log('❌ COLUNAS FALTANDO:', missing.join(', '));
                    console.log('   -> É por isso que o salvamento falha.');
                } else {
                    console.log('✅ Todas as colunas necessárias parecem estar presentes.');
                }
            } else {
                console.log('ℹ️ Tabela vazia, não foi possível verificar colunas.');
            }
        }

        // 3. Verificar se existe a função exec_sql
        console.log('\n🔎 Verificando RPC exec_sql...');
        const { error: rpcError } = await supabase.rpc('exec_sql', { query: 'SELECT 1' });

        if (rpcError) {
            console.log('❌ Função exec_sql NÃO detectada (' + rpcError.message + ')');
            console.log('   -> Isso explica porque os scripts de correção SQL falham.');
        } else {
            console.log('✅ Função exec_sql detectada e funcionando!');
        }

    } catch (err) {
        console.error('❌ Erro fatal:', err.message);
    }
}

inspect();
