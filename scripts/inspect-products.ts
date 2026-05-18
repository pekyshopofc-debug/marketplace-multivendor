import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabase = createClient(supabaseUrl, supabaseKey);

async function inspectProducts() {
    console.log('\n🔍 INSPECIONANDO TABELA PRODUCTS\n');

    const { data: products, error } = await supabase
        .from('products')
        .select('*')
        .limit(3);

    if (error) {
        console.log('Erro:', error.message);
        return;
    }

    if (!products || products.length === 0) {
        console.log('Nenhum produto encontrado!');
        return;
    }

    console.log('Colunas da tabela products:');
    console.log('=============================');
    Object.keys(products[0]).forEach(key => {
        console.log(`  ${key}: ${products[0][key]}`);
    });
}

inspectProducts().catch(console.error);
