import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabase = createClient(supabaseUrl, supabaseKey);

async function setupShippingSettings() {
    console.log('🔍 Verificando configurações de frete...\n');

    // Buscar todas as lojas
    const { data: stores, error: storeError } = await supabase
        .from('stores')
        .select('id, name, address_zipcode');

    if (storeError) {
        console.error('❌ Erro ao buscar lojas:', storeError.message);
        return;
    }

    console.log(`📋 Encontradas ${stores?.length || 0} loja(s)\n`);

    // Buscar shipping_settings existentes
    const { data: existingSettings } = await supabase
        .from('shipping_settings')
        .select('store_id');

    const storesWithSettings = new Set(existingSettings?.map(s => s.store_id) || []);

    console.log(`📦 Lojas com configuração de frete: ${storesWithSettings.size}\n`);

    // Criar configurações para lojas que não têm
    for (const store of stores || []) {
        if (storesWithSettings.has(store.id)) {
            console.log(`✓ ${store.name} - já tem configuração`);

            // Atualizar para garantir que está ativo
            await supabase
                .from('shipping_settings')
                .update({
                    local_delivery_active: true,
                    updated_at: new Date().toISOString()
                })
                .eq('store_id', store.id);

        } else {
            console.log(`+ ${store.name} - criando configuração...`);

            const { error: insertError } = await supabase
                .from('shipping_settings')
                .insert({
                    id: `ship-${store.id}`,
                    store_id: store.id,
                    local_delivery_active: true,
                    local_base_price: 10.00,
                    local_base_km: 5,
                    local_price_per_km: 2.00,
                    national_delivery_active: false,
                    free_shipping_threshold: 200,
                    created_at: new Date().toISOString(),
                    updated_at: new Date().toISOString()
                });

            if (insertError) {
                console.error(`  ❌ Erro: ${insertError.message}`);
            } else {
                console.log(`  ✅ Configuração criada!`);
            }
        }
    }

    console.log('\n✅ Configurações de frete atualizadas!');
}

setupShippingSettings().catch(console.error);
