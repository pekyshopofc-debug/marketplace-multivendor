
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function inspectProfile() {
    console.log('Fetching profiles table info...');
    // We can't query information_schema directly with js client easily without sql function
    // So we just fetch one row and see keys
    const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .limit(1);

    if (error) {
        console.error('Error:', error);
        return;
    }

    if (data && data.length > 0) {
        console.log('Profile columns found:', Object.keys(data[0]));
    } else {
        console.log('No profiles found to inspect keys. Table exists though.');
    }
}

inspectProfile();
