const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('❌ Login error: Missing Env vars');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkStorage() {
    const BUCKET_NAME = 'marketplace';

    console.log(`🔍 Checking bucket: ${BUCKET_NAME}...`);

    const { data: buckets, error } = await supabase.storage.listBuckets();

    if (error) {
        console.error('❌ Error listing buckets:', error);
        return;
    }

    const bucket = buckets.find(b => b.name === BUCKET_NAME);

    if (bucket) {
        console.log('✅ Bucket exists.');
        console.log('Bucket info:', bucket);

        // Check if public (info doesn't always show this easily via JS SDK v2 list, but we can try update)
        if (!bucket.public) {
            console.log('⚠️ Bucket is not public. Updating...');
            const { error: updateError } = await supabase.storage.updateBucket(BUCKET_NAME, {
                public: true
            });
            if (updateError) console.error('❌ Error updating bucket:', updateError);
            else console.log('✅ Bucket updated to Public.');
        }

    } else {
        console.log('✨ Bucket not found. Creating...');
        const { data, error: createError } = await supabase.storage.createBucket(BUCKET_NAME, {
            public: true,
            fileSizeLimit: 5242880, // 5MB
            allowedMimeTypes: ['image/png', 'image/jpeg', 'image/jpg', 'image/webp']
        });

        if (createError) {
            console.error('❌ Error creating bucket:', createError);
        } else {
            console.log('✅ Bucket created successfully.');
        }
    }
}

checkStorage().catch(console.error);
