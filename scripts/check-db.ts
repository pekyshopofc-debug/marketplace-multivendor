import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabase = createClient(supabaseUrl, supabaseKey);

async function listAllUsers() {
    // Buscar tudo para ver as colunas
    const { data: users, error } = await supabase
        .from('users')
        .select('*')
        .limit(20);

    if (error) {
        console.log('Erro:', error.message);
        return;
    }

    console.log('\n=== USUARIOS ===\n');
    users?.forEach(u => {
        console.log('Email:', u.email);
        console.log('Role:', u.role);
        console.log('Colunas:', Object.keys(u).join(', '));
        console.log('---');
    });
    console.log('\nTotal:', users?.length);
}

listAllUsers();
