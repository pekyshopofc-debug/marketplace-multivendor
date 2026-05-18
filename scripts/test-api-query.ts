/**
 * Simula a query exata que a API faz
 */

import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';

dotenv.config({ path: '.env' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabase = createClient(supabaseUrl, supabaseKey);

async function testApiQuery() {
    console.log('\n========================================');
    console.log('🔍 TESTANDO QUERY DA API');
    console.log('========================================\n');

    const email = 'kallexp@gmail.com';
    const phone = '65992150415';

    // Query EXATAMENTE como está na API (com aspas duplas)
    console.log('1️⃣  Query com aspas duplas (ATUAL):');
    const queryWithQuotes = `customer_email.eq."${email}",customer_phone.eq."${phone}"`;
    console.log(`   OR string: ${queryWithQuotes}`);

    const { data: withQuotes, error: err1 } = await supabase
        .from('orders')
        .select('id, customer_email, customer_phone')
        .or(queryWithQuotes);

    console.log(`   Resultado: ${withQuotes?.length || 0} pedidos`);
    if (err1) console.log(`   ❌ Erro: ${err1.message}`);

    // Query SEM aspas duplas
    console.log('\n2️⃣  Query SEM aspas:');
    const queryNoQuotes = `customer_email.eq.${email},customer_phone.eq.${phone}`;
    console.log(`   OR string: ${queryNoQuotes}`);

    const { data: noQuotes, error: err2 } = await supabase
        .from('orders')
        .select('id, customer_email, customer_phone')
        .or(queryNoQuotes);

    console.log(`   Resultado: ${noQuotes?.length || 0} pedidos`);
    if (err2) console.log(`   ❌ Erro: ${err2.message}`);

    // Query separada - só por email
    console.log('\n3️⃣  Query só por EMAIL:');
    const { data: byEmail, error: err3 } = await supabase
        .from('orders')
        .select('id')
        .eq('customer_email', email);

    console.log(`   Resultado: ${byEmail?.length || 0} pedidos`);
    if (err3) console.log(`   ❌ Erro: ${err3.message}`);

    // Query separada - só por phone
    console.log('\n4️⃣  Query só por PHONE:');
    const { data: byPhone, error: err4 } = await supabase
        .from('orders')
        .select('id')
        .eq('customer_phone', phone);

    console.log(`   Resultado: ${byPhone?.length || 0} pedidos`);
    if (err4) console.log(`   ❌ Erro: ${err4.message}`);

    console.log('\n========================================\n');
}

testApiQuery();
