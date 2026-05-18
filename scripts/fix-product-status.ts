import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabase = createClient(supabaseUrl, supabaseKey);

async function fixProductStatus() {
    console.log('\n🔧 CORRIGINDO STATUS DOS PRODUTOS\n');

    // Verificar status atual
    const { data: products, error } = await supabase
        .from('products')
        .select('id, name, status')
        .limit(50);

    if (error) {
        console.log('Erro:', error.message);
        return;
    }

    console.log(`Total produtos encontrados: ${products?.length || 0}`);

    const statusCounts: Record<string, number> = {};
    products?.forEach(p => {
        statusCounts[p.status || 'null'] = (statusCounts[p.status || 'null'] || 0) + 1;
    });
    console.log('Status atual:', statusCounts);

    // Atualizar todos para 'published'
    const { error: updateError, data: updatedData } = await supabase
        .from('products')
        .update({ status: 'published' })
        .neq('status', 'published')
        .select('id');

    if (updateError) {
        console.log('Erro ao atualizar:', updateError.message);
        return;
    }

    console.log(`\n✅ ${updatedData?.length || 0} produtos atualizados para 'published'`);

    // Verificar novamente
    const { data: updated } = await supabase
        .from('products')
        .select('status')
        .limit(50);

    const newCounts: Record<string, number> = {};
    updated?.forEach(p => {
        newCounts[p.status || 'null'] = (newCounts[p.status || 'null'] || 0) + 1;
    });
    console.log('Novo status:', newCounts);

    console.log('\n🎉 Agora os produtos devem aparecer na homepage!');
}

fixProductStatus().catch(console.error);
