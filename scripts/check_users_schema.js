
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function inspectUsers() {
    console.log('Fetching users table info...');
    const { data, error } = await supabase
        .from('users')
        .select('*')
        .limit(1);

    if (error) {
        console.error('Error:', error);
        return;
    }

    if (data && data.length > 0) {
        console.log('User columns found:', Object.keys(data[0]));
        // Specifically check for address fields
        const user = data[0];
        console.log('--- Address Fields ---');
        console.log('address:', user.address);
        console.log('city:', user.city);
        console.log('state:', user.state);
        console.log('zip_code:', user.zip_code);
        console.log('complement:', user.complement);
    } else {
        console.log('No users found to inspect keys.');
    }
}

inspectUsers();
