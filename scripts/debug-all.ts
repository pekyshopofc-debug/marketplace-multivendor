
const { createClient } = require('@supabase/supabase-js');
const supabase = createClient('https://muxmdkbpjspiujzqdmjh.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im11eG1ka2JwanNwaXVqenFkbWpoIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2ODY2NDYzOCwiZXhwIjoyMDg0MjQwNjM4fQ.wHpEFb1zcyykx4zytDnBihbDrWpieGg_Ef2YF_osraA');

async function debug() {
    console.log('--- USERS ---');
    const { data: users } = await supabase.from('users').select('id, email, phone, full_name, role');
    console.log(JSON.stringify(users, null, 2));

    console.log('\n--- ORDERS ---');
    const { data: orders } = await supabase.from('orders').select('id, customer_name, customer_email, customer_phone, delivery_status, store_id');
    console.log(JSON.stringify(orders, null, 2));

    process.exit(0);
}

debug();
