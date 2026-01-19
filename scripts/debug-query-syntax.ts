
import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';

dotenv.config({ path: '.env' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

if (!supabaseUrl || !supabaseKey) {
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function testQuery() {
    const email = 'kallexp@gmail.com';
    const phone = '65992150415';

    console.log(`Testing query for email: ${email}, phone: ${phone}`);

    // Simulating the exact logic from route.ts
    const queryString = `customer_email.eq."${email}"${phone ? `,customer_phone.eq."${phone}"` : ''}`;
    console.log('Generated OR string:', queryString);

    const { data, error } = await supabase
        .from('orders')
        .select('id, customer_email, customer_phone')
        .or(queryString);

    if (error) {
        console.error('Query Error:', error);
    } else {
        console.log(`Query Success! Found ${data?.length} orders.`);
        data?.forEach(o => console.log(`- ${o.id} (${o.customer_email})`));
    }
}

testQuery();
