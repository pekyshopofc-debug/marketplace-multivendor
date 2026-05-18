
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

async function fixLiveSettings() {
    const slug = 'loja-teste-123-mkk3x3p9';
    console.log(`🔍 Checking store: ${slug}...`);

    // 1. Get Store ID
    const { data: store, error: fetchError } = await supabase
        .from('stores')
        .select('id, name')
        .eq('slug', slug)
        .single();

    if (fetchError || !store) {
        console.error('❌ Store not found:', fetchError?.message);
        return;
    }

    console.log(`✅ Store found: ${store.name}`);

    // 2. Check Live Settings
    const { data: settings, error: settingsError } = await supabase
        .from('live_shop_settings')
        .select('*')
        .eq('store_id', store.id)
        .single();

    if (settings) {
        console.log(`ℹ️ Settings found. Active? ${settings.is_active}`);
        if (settings.is_active) {
            console.log('🎉 Live shop is already active!');
            return;
        }

        console.log('🛠 Updating is_active to true...');
        const { error: updateError } = await supabase
            .from('live_shop_settings')
            .update({ is_active: true })
            .eq('store_id', store.id);

        if (updateError) console.error('❌ Update failed:', updateError.message);
        else console.log('✅ Updated successfully!');

    } else {
        console.log('⚠️ No settings found. Creating default settings...');
        const { error: insertError } = await supabase
            .from('live_shop_settings')
            .insert({
                store_id: store.id,
                is_active: true,
                youtube_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', // Placeholder
                pix_discount: 5,
                viewer_count_min: 10,
                viewer_count_max: 50
            });

        if (insertError) console.error('❌ Insert failed:', insertError.message);
        else console.log('✅ Created default settings successfully!');
    }
}

fixLiveSettings();
