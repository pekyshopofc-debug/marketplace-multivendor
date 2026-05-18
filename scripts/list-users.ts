import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabase = createClient(supabaseUrl, supabaseKey);

async function listUsers() {
    console.log('\n📋 Usuários cadastrados no banco:\n');

    const { data: users, error } = await supabase
        .from('users')
        .select('id, email, name, role, created_at')
        .order('role');

    if (error) {
        console.error('❌ Erro:', error.message);
        return;
    }

    if (!users || users.length === 0) {
        console.log('⚠️ Nenhum usuário encontrado no banco.');
        return;
    }

    users.forEach(u => {
        console.log(`- ${u.role?.toUpperCase() || 'N/A'}: ${u.email}`);
        console.log(`  Nome: ${u.name || 'N/A'}`);
        console.log(`  ID: ${u.id}`);
        console.log('');
    });

    console.log(`Total: ${users.length} usuário(s)\n`);
}

listUsers();
