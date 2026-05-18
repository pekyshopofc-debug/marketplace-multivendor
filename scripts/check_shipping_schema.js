
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function inspectShipping() {
    console.log('Fetching shipping_settings table info...');
    const { data, error } = await supabase
        .from('shipping_settings')
        .select('*')
        .limit(1);

    if (error) {
        console.error('Error:', error);
        return;
    }

    if (data && data.length > 0) {
        console.log('Columns found:', Object.keys(data[0]));
    } else {
        console.log('No rows found, but table likely exists.');
        // Try to insert a dummy row or just rely on error if table didn't exist
    }
}

inspectShipping();
