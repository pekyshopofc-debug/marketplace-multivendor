import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabase = createClient(supabaseUrl, supabaseKey);

async function createShippingSettingsTable() {
    console.log('🔧 Criando tabela shipping_settings e inserindo dados...\n');

    // Criar tabela usando SQL direto via RPC ou usar insert para testar
    // Primeiro vamos verificar se a tabela existe tentando um select
    const { error: checkError } = await supabase
        .from('shipping_settings')
        .select('id')
        .limit(1);

    if (checkError && checkError.message.includes('does not exist')) {
        console.log('⚠️ Tabela shipping_settings não existe!');
        console.log('📝 Execute o seguinte SQL no Supabase Dashboard:\n');

        const sql = `
-- TABELA: shipping_settings
CREATE TABLE IF NOT EXISTS shipping_settings (
    id TEXT PRIMARY KEY,
    store_id TEXT NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
    local_delivery_active BOOLEAN DEFAULT false,
    local_fixed_price DECIMAL(10,2) DEFAULT 0,
    local_base_price DECIMAL(10,2) DEFAULT 10.00,
    local_base_km INTEGER DEFAULT 5,
    local_price_per_km DECIMAL(10,2) DEFAULT 2.00,
    national_delivery_active BOOLEAN DEFAULT false,
    melhor_envio_token TEXT,
    melhor_envio_app_name TEXT,
    melhor_envio_email TEXT,
    melhor_envio_sandbox BOOLEAN DEFAULT true,
    free_shipping_threshold DECIMAL(10,2),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(store_id)
);

-- Índice
CREATE INDEX idx_shipping_settings_store_id ON shipping_settings(store_id);
`;
        console.log(sql);
        return;
    } else if (checkError) {
        console.log('❌ Erro ao verificar tabela:', checkError.message);
        return;
    }

    console.log('✅ Tabela shipping_settings já existe!');

    // Buscar lojas
    const { data: stores } = await supabase
        .from('stores')
        .select('id, name');

    console.log(`\n📋 Configurando frete para ${stores?.length || 0} loja(s)...`);

    for (const store of stores || []) {
        // Verificar se já existe
        const { data: existing } = await supabase
            .from('shipping_settings')
            .select('id')
            .eq('store_id', store.id)
            .single();

        if (existing) {
            console.log(`✓ ${store.name} - já configurada`);
            continue;
        }

        const { error } = await supabase
            .from('shipping_settings')
            .insert({
                id: `ship-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                store_id: store.id,
                local_delivery_active: true,
                local_base_price: 10.00,
                local_base_km: 5,
                local_price_per_km: 2.00,
                national_delivery_active: false,
                free_shipping_threshold: 200
            });

        if (error) {
            console.log(`❌ ${store.name} - Erro: ${error.message}`);
        } else {
            console.log(`+ ${store.name} - configurada!`);
        }
    }

    console.log('\n✅ Concluído!');
}

createShippingSettingsTable().catch(console.error);
