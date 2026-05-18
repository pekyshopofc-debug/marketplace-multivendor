// Script para criar tabela shipping_settings via Supabase REST API
import * as dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

async function createTableViaRest() {
    console.log('🔧 Criando tabela shipping_settings via Supabase REST API...\n');

    const sql = `
        CREATE TABLE IF NOT EXISTS shipping_settings (
            id TEXT PRIMARY KEY,
            store_id TEXT NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
            local_delivery_active BOOLEAN DEFAULT false,
            local_base_price DECIMAL(10,2) DEFAULT 10.00,
            local_base_km INTEGER DEFAULT 5,
            local_price_per_km DECIMAL(10,2) DEFAULT 2.00,
            national_delivery_active BOOLEAN DEFAULT false,
            melhor_envio_token TEXT,
            free_shipping_threshold DECIMAL(10,2),
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            UNIQUE(store_id)
        );
        
        CREATE INDEX IF NOT EXISTS idx_shipping_settings_store_id ON shipping_settings(store_id);
    `;

    try {
        // Tentar executar via função RPC (se existir)
        const response = await fetch(`${supabaseUrl}/rest/v1/rpc/exec_sql`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'apikey': supabaseKey,
                'Authorization': `Bearer ${supabaseKey}`
            },
            body: JSON.stringify({ query: sql })
        });

        if (response.ok) {
            console.log('✅ Tabela criada com sucesso!');
        } else {
            const error = await response.text();
            console.log('⚠️ RPC não disponível, tentando método alternativo...');
            console.log('Resposta:', error);
        }
    } catch (error: any) {
        console.log('⚠️ Erro ao conectar:', error.message);
    }

    // Tentar inserir dados mesmo assim (se a tabela já existe)
    console.log('\n📦 Tentando configurar lojas...');

    const { createClient } = await import('@supabase/supabase-js');
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Buscar lojas
    const { data: stores } = await supabase.from('stores').select('id, name');

    if (!stores || stores.length === 0) {
        console.log('❌ Nenhuma loja encontrada');
        return;
    }

    console.log(`Encontradas ${stores.length} lojas\n`);

    for (const store of stores) {
        const { error } = await supabase
            .from('shipping_settings')
            .upsert({
                id: `ship-${store.id}`,
                store_id: store.id,
                local_delivery_active: true,
                local_base_price: 10.00,
                local_base_km: 5,
                local_price_per_km: 2.00,
                national_delivery_active: false,
                free_shipping_threshold: 200
            }, { onConflict: 'store_id' });

        if (error) {
            console.log(`❌ ${store.name}: ${error.message}`);
        } else {
            console.log(`✅ ${store.name}: configurada!`);
        }
    }
}

createTableViaRest().catch(console.error);
