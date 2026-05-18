import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
dotenv.config();

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
);

async function updatePhone() {
    console.log('📱 Atualizando telefone...');
    const targetPhone = '62933003461';

    const { error, count } = await supabase
        .from('stores')
        .update({ phone: targetPhone })
        .neq('id', 'dummy'); // Update all

    if (error) console.error('❌ Erro:', error.message);
    else console.log('✅ Telefone atualizado com sucesso!');
}

updatePhone();
