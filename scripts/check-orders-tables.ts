import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
dotenv.config();

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
);

async function checkTables() {
    console.log('🔍 Verificando tabelas de pedidos...\n');

    const { error: ordersErr } = await supabase.from('orders').select('id').limit(1);
    console.log('📦 orders:', ordersErr ? '❌ NÃO EXISTE' : '✅ OK');

    const { error: itemsErr } = await supabase.from('order_items').select('id').limit(1);
    console.log('📦 order_items:', itemsErr ? '❌ NÃO EXISTE' : '✅ OK');

    if (ordersErr || itemsErr) {
        console.log('\n⚠️ TABELAS FALTANDO! Por favor, execute o SQL abaixo no Supabase Dashboard:\n');
        console.log(`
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
        `);
    } else {
        console.log('\n✅ Todas as tabelas existem!');
    }
}

checkTables();
