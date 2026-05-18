import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabase = createClient(supabaseUrl, supabaseKey);

async function listStoresAndSellers() {
    console.log('\n📋 LOJAS E VENDEDORES CADASTRADOS\n');
    console.log('='.repeat(50));

    // Buscar todos os usuários sellers
    const { data: sellers, error: sellersError } = await supabase
        .from('users')
        .select('id, email, full_name, role')
        .eq('role', 'seller');

    if (sellersError) {
        console.log('Erro ao buscar sellers:', sellersError.message);
    }

    // Buscar todas as lojas
    const { data: stores, error: storesError } = await supabase
        .from('stores')
        .select('id, name, slug, owner_id, status, email')
        .order('created_at');

    if (storesError) {
        console.log('Erro ao buscar lojas:', storesError.message);
        return;
    }

    if (!stores || stores.length === 0) {
        console.log('\n⚠️ Nenhuma loja cadastrada no banco.');
        console.log('\nUsuários sellers encontrados:', sellers?.length || 0);
        sellers?.forEach(s => {
            console.log(`  - ${s.email} (${s.full_name || 'Sem nome'})`);
        });
        return;
    }

    console.log(`\nTotal de lojas: ${stores.length}`);
    console.log('-'.repeat(50));

    for (const store of stores) {
        // Buscar o dono da loja
        const owner = sellers?.find(s => s.id === store.owner_id);

        console.log(`\n🏪 LOJA: ${store.name}`);
        console.log(`   Slug: ${store.slug}`);
        console.log(`   Status: ${store.status}`);
        console.log(`   Email loja: ${store.email || 'N/A'}`);

        if (owner) {
            console.log(`   👤 Dono: ${owner.email}`);
            console.log(`   Nome: ${owner.full_name || 'N/A'}`);
        } else {
            console.log(`   👤 Owner ID: ${store.owner_id}`);
        }
    }

    console.log('\n' + '='.repeat(50));
    console.log('\n⚠️  NOTA: As senhas dos sellers são desconhecidas.');
    console.log('    Para resetar, use: npx tsx scripts/reset-seller-password.ts <email>');
}

listStoresAndSellers();
