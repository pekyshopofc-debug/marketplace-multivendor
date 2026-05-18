import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabase = createClient(supabaseUrl, supabaseKey);

async function inspectSchema() {
    console.log('\n🔍 Inspecionando schema da tabela users...\n');

    // Buscar um usuário com todas as colunas
    const { data: user, error } = await supabase
        .from('users')
        .select('*')
        .limit(1)
        .single();

    if (error) {
        console.log('Erro:', error.message);
        return;
    }

    console.log('Colunas da tabela users:');
    console.log('========================');
    Object.keys(user).forEach(key => {
        const value = user[key];
        let display = value;
        if (typeof value === 'string' && value.length > 50) {
            display = value.substring(0, 50) + '...';
        }
        console.log(`  ${key}: ${display}`);
    });
}

inspectSchema();
