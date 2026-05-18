import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkCheckoutReadiness() {
    console.log('🔍 Verificando prontidão para checkout...\n');

    // 1. Verificar tabelas
    console.log('📦 Verificando tabelas de pedidos...');
    const { error: ordersError } = await supabase.from('orders').select('id').limit(1);

    if (ordersError) {
        if (ordersError.message.includes('does not exist')) {
            console.log('   ❌ Tabela "orders" NÃO EXISTE.');
        } else {
            console.log(`   ❌ Erro ao acessar "orders": ${ordersError.message}`);
        }
    } else {
        console.log('   ✅ Tabela "orders" existe.');
    }

    // 2. Verificar order_items
    const { error: itemsError } = await supabase.from('order_items').select('id').limit(1);
    if (itemsError) {
        if (itemsError.message.includes('does not exist')) {
            console.log('   ❌ Tabela "order_items" NÃO EXISTE.');
        } else {
            console.log(`   ❌ Erro ao acessar "order_items": ${itemsError.message}`);
        }
    } else {
        console.log('   ✅ Tabela "order_items" existe.');
    }

    // 3. Verificar Loja
    console.log('\n🏪 Verificando configurações da loja...');
    const { data: stores, error: storeError } = await supabase
        .from('stores')
        .select('id, name, asaas_api_key');

    if (storeError) {
        console.log(`   ❌ Erro ao buscar lojas: ${storeError.message}`);
    } else if (!stores || stores.length === 0) {
        console.log('   ❌ Nenhuma loja encontrada.');
    } else {
        for (const store of stores) {
            console.log(`   - Loja: ${store.name}`);
            if (store.asaas_api_key) {
                console.log(`     ✅ Chave Asaas configurada (${store.asaas_api_key.substring(0, 5)}...)`);
            } else {
                console.log('     ⚠️ Chave Asaas NÃO configurada (Pagamento Online falhará)');
            }
        }
    }
}

checkCheckoutReadiness().catch(console.error);
