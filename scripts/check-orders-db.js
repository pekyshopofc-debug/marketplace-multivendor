require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing env vars');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkTables() {
    console.log('Checking orders...');
    const { data: orders, error: ordersError } = await supabase.from('orders').select('*').limit(5);
    if (ordersError) console.error('Orders Error:', ordersError);
    else console.log('Orders found:', orders.length);

    console.log('Checking order_items...');
    const { data: items, error: itemsError } = await supabase.from('order_items').select('*').limit(5);
    if (itemsError) console.error('Order Items Error:', itemsError);
    else console.log('Order Items found:', items.length);

    // Check relationship
    if (orders.length > 0) {
        console.log('Checking Join...');
        const { data: join, error: joinError } = await supabase
            .from('orders')
            .select('*, order_items(*)')
            .limit(1);

        if (joinError) {
            console.error('Join Error (Use explicit FK?):', joinError);
        } else {
            console.log('Join Success! Items:', join[0].order_items?.length);
        }
    }
}

checkTables();
