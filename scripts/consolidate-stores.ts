import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabase = createClient(supabaseUrl, supabaseKey);

async function consolidateStores() {
    const mainStoreName = 'Loja Teste 123';

    console.log(`🏪 Consolidando todas as lojas em "${mainStoreName}"...\n`);

    // Buscar a loja principal
    const { data: mainStore, error: mainError } = await supabase
        .from('stores')
        .select('id, name')
        .eq('name', mainStoreName)
        .single();

    if (mainError || !mainStore) {
        console.error('❌ Loja principal não encontrada:', mainError?.message);
        return;
    }

    console.log(`✅ Loja principal: ${mainStore.name} (${mainStore.id})\n`);

    // Buscar todas as outras lojas
    const { data: otherStores } = await supabase
        .from('stores')
        .select('id, name')
        .neq('id', mainStore.id);

    if (!otherStores || otherStores.length === 0) {
        console.log('ℹ️ Não há outras lojas para consolidar.');
        return;
    }

    console.log(`📦 Lojas a serem removidas: ${otherStores.length}\n`);

    // Para cada loja, transferir produtos
    for (const store of otherStores) {
        console.log(`\n🔄 Processando: ${store.name}`);

        // Contar produtos desta loja
        const { count: productCount } = await supabase
            .from('products')
            .select('id', { count: 'exact', head: true })
            .eq('store_id', store.id);

        console.log(`   - Produtos: ${productCount || 0}`);

        if (productCount && productCount > 0) {
            // Transferir produtos para a loja principal
            const { error: updateError } = await supabase
                .from('products')
                .update({ store_id: mainStore.id })
                .eq('store_id', store.id);

            if (updateError) {
                console.log(`   ❌ Erro ao transferir produtos: ${updateError.message}`);
            } else {
                console.log(`   ✅ ${productCount} produtos transferidos!`);
            }
        }

        // Deletar shipping_settings
        await supabase
            .from('shipping_settings')
            .delete()
            .eq('store_id', store.id);

        // Deletar subscriptions
        await supabase
            .from('subscriptions')
            .delete()
            .eq('store_id', store.id);

        // Deletar orders (se existirem)
        await supabase
            .from('orders')
            .delete()
            .eq('store_id', store.id);

        // Deletar a loja
        const { error: deleteError } = await supabase
            .from('stores')
            .delete()
            .eq('id', store.id);

        if (deleteError) {
            console.log(`   ❌ Erro ao deletar loja: ${deleteError.message}`);
        } else {
            console.log(`   🗑️ Loja deletada!`);
        }
    }

    // Resumo final
    const { count: finalProductCount } = await supabase
        .from('products')
        .select('id', { count: 'exact', head: true })
        .eq('store_id', mainStore.id);

    const { count: finalStoreCount } = await supabase
        .from('stores')
        .select('id', { count: 'exact', head: true });

    console.log('\n' + '='.repeat(50));
    console.log('📊 RESUMO FINAL:');
    console.log(`   - Lojas restantes: ${finalStoreCount}`);
    console.log(`   - Produtos na loja principal: ${finalProductCount}`);
    console.log('='.repeat(50));
    console.log('\n✅ Consolidação concluída!');
}

consolidateStores().catch(console.error);
