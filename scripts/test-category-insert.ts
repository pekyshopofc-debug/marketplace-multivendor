
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';

// Fix dotenv path
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing env vars');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function testInsert() {
    console.log('--- Testing Category Insertion (Service Role) ---');

    // Hardcode a known store ID from previous debug output
    // Store: Loja Teste 123 (61882e9a-b86d-40a4-9f47-dab20546613b)
    const storeId = '42792530-715f-4775-a937-daacd7f44950'; // from debug-seller-data.ts output

    const newCat = {
        name: 'Categoria Teste Script',
        description: 'Criada via script de debug',
        slug: 'categoria-teste-script-' + Date.now(),
        is_active: 1,
        display_order: 99,
        store_id: storeId
    };

    console.log('Attempting to insert:', newCat);

    const { data, error } = await supabase
        .from('categories')
        .insert(newCat)
        .select()
        .single();

    if (error) {
        console.error('Insert Error:', error);
    } else {
        console.log('Insert Success:', data);

        // Cleanup
        console.log('Cleaning up...');
        await supabase.from('categories').delete().eq('id', data.id);
    }
}

testInsert();
