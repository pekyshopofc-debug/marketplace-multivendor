import { Pool } from 'pg';
import * as dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';

dotenv.config();

// Postgres Pool for DDL
const pool = new Pool({
    host: 'db.muxmdkbpjspiujzqdmjh.supabase.co',
    port: 5432,
    database: 'postgres',
    user: 'postgres',
    password: 'isWXl7GLjXd@2&ta5ku!sUu3Vmf6XYK4',
    ssl: { rejectUnauthorized: false }
});

// Supabase Client for updates
const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
);

async function configureStoreAndCheckout() {
    console.log('🔧 Configurando Checkout (WhatsApp-Only)...\n');

    // 1. Atualizar Telefone da Loja
    const targetPhone = '62933003461';
    console.log(`📱 Atualizando telefone da loja para ${targetPhone}...`);

    // Atualiza TODAS as lojas para esse número (já que só deve ter uma)
    const { data: stores, error: updateError } = await supabase
        .from('stores')
        .update({ phone: targetPhone })
        .neq('id', 'dummy');

    if (updateError) {
        console.log(`❌ Erro ao atualizar telefone: ${updateError.message}`);
    } else {
        console.log(`✅ Telefone atualizado!`);
    }

    // 2. Criar tabelas de Pedido (via Postgres)
    const client = await pool.connect();
    try {
        console.log('\n📦 Criando tabelas de Orders...');

        await client.query(`
            CREATE TABLE IF NOT EXISTS orders (
                id TEXT PRIMARY KEY,
                store_id TEXT NOT NULL REFERENCES stores(id),
                customer_name TEXT NOT NULL,
                customer_email TEXT,
                customer_phone TEXT,
                customer_document TEXT,
                address_street TEXT,
                address_number TEXT,
                address_complement TEXT,
                address_neighborhood TEXT,
                address_city TEXT,
                address_state TEXT,
                address_zipcode TEXT,
                items_total DECIMAL(10,2) NOT NULL,
                shipping_cost DECIMAL(10,2) DEFAULT 0,
                grand_total DECIMAL(10,2) NOT NULL,
                payment_method TEXT NOT NULL,
                payment_status TEXT DEFAULT 'pending',
                payment_link TEXT,
                transaction_id TEXT,
                delivery_method TEXT,
                delivery_status TEXT DEFAULT 'pending',
                tracking_code TEXT,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
                updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
            );

            CREATE INDEX IF NOT EXISTS idx_orders_store_id ON orders(store_id);

            CREATE TABLE IF NOT EXISTS order_items (
                id TEXT PRIMARY KEY,
                order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
                product_id TEXT REFERENCES products(id),
                product_title TEXT NOT NULL,
                quantity INTEGER NOT NULL,
                unit_price DECIMAL(10,2) NOT NULL,
                total_price DECIMAL(10,2) NOT NULL,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
            );

            CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);
        `);

        console.log('✅ Tabelas criadas com sucesso!');

    } catch (err: any) {
        console.error('❌ Erro ao criar tabelas:', err.message);
    } finally {
        client.release();
        await pool.end();
    }
}

configureStoreAndCheckout().catch(console.error);
