
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';

// Fix dotenv path
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || ''; // Use service role to see everything

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing env vars');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkData() {
    console.log('--- Checking Product Categories ---');
    const { data: categories, error: catError } = await supabase
        .from('product_categories')
        .select('*');

    if (catError) console.error('Error fetching categories:', catError);
    else {
        console.log(`Found ${categories?.length} categories:`);
        categories?.forEach(c => console.log(`- [${c.id}] ${c.name} (store_id: ${c.store_id}, active: ${c.is_active})`));
    }

    console.log('\n--- Checking Orders ---');
    const { data: orders, error: orderError } = await supabase
        .from('orders')
        .select('id, store_id, customer_name, created_at');

    if (orderError) console.error('Error fetching orders:', orderError);
    else {
        console.log(`Found ${orders?.length} orders:`);
        orders?.forEach(o => console.log(`- [${o.id}] ${o.customer_name} (store_id: ${o.store_id})`));
    }

    console.log('\n--- Checking Stores ---');
    const { data: stores, error: storeError } = await supabase
        .from('stores')
        .select('id, name, user_id');

    if (storeError) console.error('Error fetching stores:', storeError);
    else {
        console.log(`Found ${stores?.length} stores:`);
        stores?.forEach(s => console.log(`- [${s.id}] ${s.name} (user_id: ${s.user_id})`));
    }
}

checkData();
