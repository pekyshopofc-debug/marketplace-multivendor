require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');
// const fetch = require('node-fetch'); // Native fetch in Node 18+

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabaseClient = createClient(supabaseUrl, supabaseKey); // Rename variable

async function run() {
    console.log('Starting debug...');

    // 1. Get the latest order (assuming it's the one failing)
    const { data: order, error } = await supabaseClient
        .from('orders')
        .select('*, order_items(*)')
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

    if (error || !order) {
        console.error('Order error:', error);
        return;
    }
    console.log('Testing Order:', order.id);

    // 2. Get Store
    const { data: store } = await supabaseClient
        .from('stores')
        .select('*')
        .eq('id', order.store_id)
        .single();

    // 3. Get Settings
    const { data: settings } = await supabaseClient
        .from('shipping_settings')
        .select('*')
        .eq('store_id', order.store_id)
        .single();

    if (!settings?.melhor_envio_token) {
        console.error('No token found');
        return;
    }

    const isSandbox = !!settings.melhor_envio_sandbox;
    const baseUrl = isSandbox ? 'https://sandbox.melhorenvio.com.br' : 'https://www.melhorenvio.com.br';

    // 4. Construct Payload
    const products = order.order_items.map((item) => ({
        name: item.product_title,
        quantity: item.quantity,
        unitary_value: item.unit_price,
        weight: 0.3,
        width: 11,
        height: 11,
        length: 11
    }))

    const payload = {
        service: order.shipping_service_id || 1,
        agency: 0,
        from: {
            name: store.name,
            phone: store.phone,
            email: store.email,
            document: "07267154109", // Hardcoded CPF for test if missing
            address: "Rua Exemplo",
            complement: "",
            number: "0",
            district: "Centro",
            city: "Goiânia",
            state_abbr: "GO",
            country_id: "BR",
            postal_code: store.address_zipcode.replace(/\D/g, '')
        },
        to: {
            name: order.customer_name,
            phone: order.customer_phone,
            email: order.customer_email || "cliente@email.com",
            document: "07267154109", // Hardcoded CPF for test
            address: order.address_street,
            complement: order.address_complement,
            number: order.address_number,
            district: order.address_neighborhood,
            city: order.address_city,
            state_abbr: order.address_state,
            country_id: "BR",
            postal_code: order.address_zipcode.replace(/\D/g, '')
        },
        products: products,
        volumes: products.map((p) => ({
            height: p.height, width: p.width, length: p.length, weight: p.weight
        })),
        options: {
            insurance_value: order.items_total,
            receipt: false,
            own_hand: false
        }
    }

    console.log('Sending payload...');
    const res = await fetch(`${baseUrl}/api/v2/me/cart`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${settings.melhor_envio_token}`,
            'User-Agent': 'Marketplace (contato@pekyshop.com.br)'
        },
        body: JSON.stringify(payload)
    });

    const data = await res.json();
    console.log('Status:', res.status);
    console.log('Response:', JSON.stringify(data, null, 2));
}

run();
