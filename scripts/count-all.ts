import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabase = createClient(supabaseUrl, supabaseKey);

async function countAll() {
    console.log('\n📊 CONTAGEM DE REGISTROS\n');

    const tables = ['users', 'stores', 'categories', 'products'];

    for (const table of tables) {
        const { count, error } = await supabase
            .from(table)
            .select('*', { count: 'exact', head: true });

        if (error) {
            console.log(`${table}: ERRO - ${error.message}`);
        } else {
            console.log(`${table}: ${count} registro(s)`);
        }
    }

    // Tentar pegar qualquer dado da tabela products
    console.log('\n📋 Verificando estrutura do products...');

    const { data, error } = await supabase.rpc('to_jsonb', {
        val: supabase.from('products').select('*').limit(1)
    });

    // Tenta via SQL direto (se RPC estiver habilitado)
    console.log('\nTentando buscar via API...');

    const resp = await fetch(`${supabaseUrl}/rest/v1/products?limit=1`, {
        headers: {
            'apikey': supabaseKey,
            'Authorization': `Bearer ${supabaseKey}`
        }
    });

    const json = await resp.json();
    console.log('Resposta da API:', JSON.stringify(json, null, 2));
}

countAll().catch(console.error);
