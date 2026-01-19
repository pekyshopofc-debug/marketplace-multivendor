
import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import bcrypt from 'bcryptjs';

dotenv.config({ path: '.env' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing environment variables');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function debugData() {
    console.log('--- DEBUGGING DATA ---');

    // Check User
    const emailToCheck = 'kallexp@gmail.com';
    console.log(`Checking user: ${emailToCheck}`);
    const { data: user, error: userError } = await supabase
        .from('users')
        .select('*')
        .eq('email', emailToCheck)
        .single();

    if (user) {
        console.log('User found:', {
            id: user.id,
            email: user.email,
            phone: user.phone,
            role: user.role
        });
    } else {
        console.log('User not found or error:', userError);
    }

    console.log('\n--- Orders for this user ---');
    // Simulate the query we use in the API
    if (user) {
        const userPhone = user.phone || '';

        // Query 1: By Email
        const { data: byEmail } = await supabase
            .from('orders')
            .select('id, customer_email')
            .eq('customer_email', user.email);
        console.log(`Orders found by EXACT email (${user.email}): ${byEmail?.length || 0}`);

        // Query 2: By Phone (Exact)
        if (userPhone) {
            const { data: byPhone } = await supabase
                .from('orders')
                .select('id, customer_phone')
                .eq('customer_phone', userPhone);
            console.log(`Orders found by EXACT phone (${userPhone}): ${byPhone?.length || 0}`);
        }

        // Query 3: By Phone (Stripped)
        if (userPhone) {
            const strippedPhone = userPhone.replace(/\D/g, '');
            const { data: byPhoneStripped } = await supabase
                .from('orders')
                .select('id, customer_phone')
                .eq('customer_phone', strippedPhone);
            console.log(`Orders found by STRIPPED phone (${strippedPhone}): ${byPhoneStripped?.length || 0}`);
        }
    }
}

debugData();
