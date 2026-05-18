
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing Supabase credentials');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function inspectStore() {
    console.log('Fetching stores...');
    const { data: stores, error } = await supabase
        .from('stores')
        .select('*')
        .limit(1);

    if (error) {
        console.error('Error fetching store:', error);
        return;
    }

    if (!stores || stores.length === 0) {
        console.log('No stores found.');
        return;
    }

    const store = stores[0];
    console.log('Store ID:', store.id);
    console.log('--- Payment Fields ---');
    console.log('payment_card:', store.payment_card);
    console.log('payment_cash:', store.payment_cash);
    console.log('payment_pix:', store.payment_pix);
    console.log('payment_link:', store.payment_link);
    console.log('payment_mercadopago_active:', store.payment_mercadopago_active);
}

inspectStore();
