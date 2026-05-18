
const { createClient } = require('@supabase/supabase-js');
const dotenv = require('dotenv');
const fs = require('fs');
const path = require('path');

// Load .env.local
const envPath = path.resolve(__dirname, '../.env.local');
if (fs.existsSync(envPath)) {
    const envConfig = dotenv.parse(fs.readFileSync(envPath));
    for (const k in envConfig) {
        process.env[k] = envConfig[k];
    }
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('❌ Missing Supabase credentials in .env.local');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function fixStore() {
    const slug = 'loja-teste-123-mkk3x3p9';
    console.log(`🔍 Checking store: ${slug}...`);

    // 1. Check if store exists
    const { data: store, error: fetchError } = await supabase
        .from('stores')
        .select('id, name, status')
        .eq('slug', slug)
        .single();

    if (fetchError) {
        console.error('❌ Error fetching store:', fetchError.message);
        return;
    }

    if (!store) {
        console.error('❌ Store not found!');
        return;
    }

    console.log(`✅ Store found: ${store.name} (Status: ${store.status})`);

    if (store.status === 'active') {
        console.log('🎉 Store is already active!');
        return;
    }

    // 2. Update status
    console.log('🛠 Updating status to "active"...');
    const { error: updateError } = await supabase
        .from('stores')
        .update({ status: 'active' })
        .eq('id', store.id);

    if (updateError) {
        console.error('❌ Failed to update:', updateError.message);
        console.log('⚠️ Hint: You might need the SERVICE_ROLE_KEY if RLS policies block this.');
    } else {
        console.log('✅ Success! Store status updated to "active".');
    }
}

fixStore();
