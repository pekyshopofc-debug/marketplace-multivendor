
const { createClient } = require('@supabase/supabase-js');
const supabase = createClient('https://muxmdkbpjspiujzqdmjh.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im11eG1ka2JwanNwaXVqenFkbWpoIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2ODY2NDYzOCwiZXhwIjoyMDg0MjQwNjM4fQ.wHpEFb1zcyykx4zytDnBihbDrWpieGg_Ef2YF_osraA');
async function check() {
    const { data: orders, error } = await supabase.from('orders').select('id, customer_email, customer_phone, delivery_status').limit(20);
    if (error) console.error(error);
    else console.log(JSON.stringify(orders, null, 2));
    process.exit(0);
}
check();
