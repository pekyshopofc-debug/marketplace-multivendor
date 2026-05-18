import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
dotenv.config();

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
);

// CEPs para teste
const STORE_CEP = '74085325'; // CEP da loja configurado
const CUSTOMER_CEP = '74496344'; // CEP do cliente que está testando

async function getCoordinatesFromCEP(cep: string) {
    try {
        const cleanCep = cep.replace(/\D/g, '');
        console.log(`\n📍 Buscando coordenadas para CEP ${cleanCep}...`);

        const res = await fetch(`https://brasilapi.com.br/api/cep/v2/${cleanCep}`);

        if (!res.ok) {
            console.log(`   ❌ Erro HTTP: ${res.status}`);
            return null;
        }

        const data = await res.json();
        console.log(`   📌 Endereço: ${data.street}, ${data.neighborhood}, ${data.city}/${data.state}`);

        if (data.location && data.location.coordinates) {
            console.log(`   ✅ Coordenadas: ${data.location.coordinates.latitude}, ${data.location.coordinates.longitude}`);
            return {
                lat: parseFloat(data.location.coordinates.latitude),
                lng: parseFloat(data.location.coordinates.longitude)
            };
        } else {
            console.log(`   ❌ SEM COORDENADAS! A BrasilAPI não retornou location.coordinates`);
            console.log(`   📦 Dados retornados:`, JSON.stringify(data.location, null, 2));
            return null;
        }
    } catch (error: any) {
        console.log(`   ❌ Erro: ${error.message}`);
        return null;
    }
}

async function diagnose() {
    console.log('🔍 DIAGNÓSTICO DE FRETE\n');
    console.log('='.repeat(50));

    // 1. Verificar Loja
    console.log('\n📦 1. VERIFICANDO LOJA...');
    const { data: stores, error: storeError } = await supabase
        .from('stores')
        .select('id, name, address_zipcode');

    if (storeError) {
        console.log(`   ❌ Erro: ${storeError.message}`);
        return;
    }

    console.log(`   Encontradas ${stores?.length || 0} loja(s):`);
    stores?.forEach(s => {
        console.log(`   - ${s.name} (CEP: ${s.address_zipcode || 'NÃO DEFINIDO'})`);
    });

    // 2. Verificar Shipping Settings
    console.log('\n📦 2. VERIFICANDO SHIPPING SETTINGS...');
    const { data: settings, error: settingsError } = await supabase
        .from('shipping_settings')
        .select('*');

    if (settingsError) {
        console.log(`   ❌ Erro: ${settingsError.message}`);
        if (settingsError.message.includes('does not exist')) {
            console.log('   ⚠️ TABELA shipping_settings NÃO EXISTE!');
        }
    } else if (!settings || settings.length === 0) {
        console.log('   ⚠️ NENHUMA configuração de frete encontrada!');
    } else {
        console.log(`   Encontradas ${settings.length} configuração(ões):`);
        settings.forEach(s => {
            console.log(`   - Store ID: ${s.store_id.substring(0, 8)}...`);
            console.log(`     local_delivery_active: ${s.local_delivery_active ? '✅ SIM' : '❌ NÃO'}`);
            console.log(`     local_base_price: R$ ${s.local_base_price}`);
            console.log(`     local_base_km: ${s.local_base_km}km`);
        });
    }

    // 3. Testar BrasilAPI
    console.log('\n📦 3. TESTANDO BRASILAPI...');
    const storeCoords = await getCoordinatesFromCEP(STORE_CEP);
    const customerCoords = await getCoordinatesFromCEP(CUSTOMER_CEP);

    // 4. Calcular distância se ambos tiverem coordenadas
    if (storeCoords && customerCoords) {
        const R = 6371; // km
        const dLat = (customerCoords.lat - storeCoords.lat) * Math.PI / 180;
        const dLon = (customerCoords.lng - storeCoords.lng) * Math.PI / 180;
        const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(storeCoords.lat * Math.PI / 180) * Math.cos(customerCoords.lat * Math.PI / 180) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        const distance = R * c;

        console.log(`\n📏 DISTÂNCIA CALCULADA: ${distance.toFixed(2)}km (linha reta)`);
        console.log(`   Com margem de 30%: ${(distance * 1.3).toFixed(2)}km`);
    } else {
        console.log('\n⚠️ NÃO FOI POSSÍVEL CALCULAR DISTÂNCIA - Coordenadas faltando!');
    }

    console.log('\n' + '='.repeat(50));
    console.log('FIM DO DIAGNÓSTICO\n');
}

diagnose().catch(console.error);
