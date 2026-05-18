import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabase = createClient(supabaseUrl, supabaseKey);

async function updateStoresCEP() {
    const cep = '74085325';

    console.log('🏪 Buscando todas as lojas...');

    // Buscar todas as lojas
    const { data: stores, error: fetchError } = await supabase
        .from('stores')
        .select('id, name, address_zipcode');

    if (fetchError) {
        console.error('❌ Erro ao buscar lojas:', fetchError.message);
        return;
    }

    if (!stores || stores.length === 0) {
        console.log('⚠️ Nenhuma loja encontrada no banco de dados.');
        return;
    }

    console.log(`📋 Encontradas ${stores.length} loja(s):`);
    stores.forEach(store => {
        console.log(`   - ${store.name} (CEP atual: ${store.address_zipcode || 'não definido'})`);
    });

    // Atualizar todas as lojas com o novo CEP
    console.log(`\n🔄 Atualizando CEP para ${cep}...`);

    const { error: updateError, count } = await supabase
        .from('stores')
        .update({
            address_zipcode: cep,
            updated_at: new Date().toISOString()
        })
        .neq('id', ''); // Atualiza todas as lojas

    if (updateError) {
        console.error('❌ Erro ao atualizar CEP:', updateError.message);
        return;
    }

    console.log(`✅ CEP atualizado para ${cep} em todas as ${stores.length} loja(s)!`);

    // Verificar atualização
    const { data: updatedStores } = await supabase
        .from('stores')
        .select('id, name, address_zipcode');

    console.log('\n📋 Lojas após atualização:');
    updatedStores?.forEach(store => {
        console.log(`   - ${store.name} (CEP: ${store.address_zipcode})`);
    });
}

updateStoresCEP().catch(console.error);
