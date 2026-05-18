/**
 * Script para verificar pedidos de um usuário específico
 */

import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';

dotenv.config({ path: '.env' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkOrders() {
    console.log('\n========================================');
    console.log('🛒 VERIFICANDO PEDIDOS NO BANCO');
    console.log('========================================\n');

    // 1. Listar TODOS os pedidos
    console.log('1️⃣  Todos os pedidos no banco:\n');
    const { data: allOrders, error: ordersError } = await supabase
        .from('orders')
        .select('id, customer_name, customer_email, customer_phone, delivery_status, created_at')
        .order('created_at', { ascending: false });

    if (ordersError) {
        console.log('   ❌ Erro:', ordersError.message);
        return;
    }

    if (!allOrders || allOrders.length === 0) {
        console.log('   ⚠️  NENHUM PEDIDO ENCONTRADO NO BANCO!');
        console.log('   Isso significa que a tabela orders está vazia.');
        return;
    }

    console.log(`   Total de pedidos: ${allOrders.length}`);
    allOrders.forEach(o => {
        console.log(`   - ${o.id.substring(0, 8)}... | ${o.customer_email || 'SEM EMAIL'} | ${o.customer_phone || 'SEM PHONE'} | ${o.delivery_status}`);
    });

    // 2. Verificar usuário kallexp@gmail.com
    console.log('\n2️⃣  Verificando usuário kallexp@gmail.com:\n');
    const { data: user, error: userError } = await supabase
        .from('users')
        .select('id, email, phone, full_name')
        .eq('email', 'kallexp@gmail.com')
        .single();

    if (userError || !user) {
        console.log('   ❌ Usuário não encontrado');
        return;
    }

    console.log(`   ✅ Usuário: ${user.full_name} (${user.email})`);
    console.log(`   📱 Telefone no cadastro: "${user.phone}"`);

    // 3. Buscar pedidos BY EMAIL exato
    const { data: byEmail } = await supabase
        .from('orders')
        .select('id, customer_email')
        .eq('customer_email', user.email);

    console.log(`\n3️⃣  Pedidos por EMAIL exato (${user.email}): ${byEmail?.length || 0}`);

    // 4. Buscar pedidos BY PHONE exato (como está no banco)
    if (user.phone) {
        const { data: byPhone } = await supabase
            .from('orders')
            .select('id, customer_phone')
            .eq('customer_phone', user.phone);

        console.log(`4️⃣  Pedidos por PHONE exato (${user.phone}): ${byPhone?.length || 0}`);

        // 5. Buscar pedidos BY PHONE limpo (só números)
        const cleanPhone = user.phone.replace(/\D/g, '');
        const { data: byCleanPhone } = await supabase
            .from('orders')
            .select('id, customer_phone')
            .eq('customer_phone', cleanPhone);

        console.log(`5️⃣  Pedidos por PHONE limpo (${cleanPhone}): ${byCleanPhone?.length || 0}`);
    }

    // 6. Mostrar formato do customer_phone nos pedidos
    console.log('\n6️⃣  Formato do customer_phone nos pedidos:');
    allOrders.slice(0, 5).forEach(o => {
        console.log(`   - "${o.customer_phone}" (${o.customer_phone?.length || 0} chars)`);
    });

    console.log('\n========================================\n');
}

checkOrders();
