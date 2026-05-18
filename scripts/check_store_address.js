
const { createClient } = require('@supabase/supabase-js');

// Load env vars
require('dotenv').config({ path: '.env' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY; // Use service role to bypass RLS for inspection

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing Supabase credentials');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function inspectStore() {
    console.log('Fetching stores...');

    // Fetch the first store found (or we could filter by specific ID if known)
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
    console.log('Store Name:', store.name);
    console.log('--- Address Fields ---');
    console.log('address_zipcode:', store.address_zipcode);
    console.log('address_street:', store.address_street);
    console.log('address_number:', store.address_number);
    console.log('address_city:', store.address_city);
    console.log('address_state:', store.address_state);
}

inspectStore();
