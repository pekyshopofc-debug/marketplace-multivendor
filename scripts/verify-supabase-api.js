require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

async function testConnection() {
    console.log('🔄 Testando conexão com Supabase API...');

    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!url || !key) {
        console.error('❌ Configuração ausente. Verifique .env');
        console.log(`   URL: ${url ? 'OK' : 'MISSING'}`);
        console.log(`   KEY: ${key ? 'OK' : 'MISSING'}`);
        process.exit(1);
    }

    try {
        const supabase = createClient(url, key);

        // Tentar ler settings (tabela pública/comum)
        const { data, error } = await supabase.from('system_settings').select('count', { count: 'exact', head: true });

        if (error) {
            console.error('❌ Falha na conexão/query:', error.message);
            console.error('   Detalhes:', error);
        } else {
            console.log('✅ Conexão bem sucedida!');
            console.log(`   Acesso à tabela system_settings OK.`);
        }

        // Testar Storage
        const { data: buckets, error: storageError } = await supabase.storage.listBuckets();
        if (storageError) {
            console.warn('⚠️  Acesso ao Storage falhou (verifique permissões se necessário):', storageError.message);
        } else {
            const marketplaceBucket = buckets.find(b => b.name === 'marketplace');
            if (marketplaceBucket) {
                console.log('✅ Bucket "marketplace" encontrado.');
                if (!marketplaceBucket.public) {
                    console.warn('⚠️  AVISO: Bucket "marketplace" NÃO é público. Imagens podem não carregar.');
                }
            } else {
                console.warn('⚠️  Bucket "marketplace" NÃO encontrado. Crie-o no painel do Supabase.');
            }
        }

    } catch (e) {
        console.error('❌ Erro inesperado:', e.message);
    }
}

testConnection();
