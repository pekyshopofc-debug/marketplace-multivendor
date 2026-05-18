import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabase = createClient(supabaseUrl, supabaseKey);

async function testHomepageQuery() {
    console.log('\n🔍 TESTANDO QUERY DA HOMEPAGE\n');

    // Mesma query que o page.tsx usa
    const { data: products, error } = await supabase
        .from('products')
        .select(`*, categories(name), stores(name)`)
        .eq('status', 'published')
        .order('created_at', { ascending: false })
        .limit(20);

    if (error) {
        console.log('❌ Erro na query:', error.message);
        console.log('   Detalhes:', JSON.stringify(error, null, 2));
        return;
    }

    console.log(`✅ Query retornou ${products?.length || 0} produtos\n`);

    if (products && products.length > 0) {
        console.log('Primeiro produto:');
        console.log(JSON.stringify(products[0], null, 2));
    } else {
        // Testar query simples
        console.log('\nTestando query simples...');
        const { data: simple, error: simpleError } = await supabase
            .from('products')
            .select('id, title, status, store_id')
            .limit(5);

        if (simpleError) {
            console.log('❌ Erro query simples:', simpleError.message);
        } else {
            console.log('Produtos encontrados (query simples):');
            simple?.forEach(p => {
                console.log(`  - ${p.title} | status: ${p.status} | store: ${p.store_id}`);
            });
        }
    }

    // Testar relação com stores
    console.log('\n📊 Verificando relação products -> stores...');
    const { data: storeCheck, error: storeError } = await supabase
        .from('products')
        .select('title, store_id, stores(id, name)')
        .limit(3);

    if (storeError) {
        console.log('❌ Erro na relação stores:', storeError.message);
    } else {
        console.log('Relação com stores:');
        console.log(JSON.stringify(storeCheck, null, 2));
    }
}

testHomepageQuery().catch(console.error);
