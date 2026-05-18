import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';
import bcrypt from 'bcryptjs';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabase = createClient(supabaseUrl, supabaseKey);

async function testLogin() {
    const email = 'sys_7k9m2x@internal.local';

    console.log('\n🔍 Testando login...\n');
    console.log('Email:', email);

    // Buscar usuário
    const { data: user, error } = await supabase
        .from('users')
        .select('*')
        .eq('email', email)
        .single();

    if (error) {
        console.log('❌ Erro ao buscar usuário:', error.message);
        return;
    }

    if (!user) {
        console.log('❌ Usuário não encontrado');
        return;
    }

    console.log('✅ Usuário encontrado!');
    console.log('   ID:', user.id);
    console.log('   Email:', user.email);
    console.log('   Role:', user.role);
    console.log('   Hash:', user.password_hash?.substring(0, 50) + '...');

    // Verificar se o hash parece válido
    if (!user.password_hash) {
        console.log('❌ PROBLEMA: password_hash está vazio/nulo!');
        return;
    }

    if (!user.password_hash.startsWith('$2')) {
        console.log('❌ PROBLEMA: password_hash não parece ser bcrypt!');
        console.log('   Valor atual:', user.password_hash);
        return;
    }

    console.log('✅ Hash parece ser bcrypt válido');

    // Testar senhas conhecidas
    const testPasswords = [
        'X7#mK9$pL2@nQ8vR5wT3yU6zA1bC4dE!fG0hJ',
        'Admin@2024!Strong',
        'admin123',
        'admin'
    ];

    console.log('\n🔑 Testando senhas...\n');

    for (const pwd of testPasswords) {
        const match = bcrypt.compareSync(pwd, user.password_hash);
        console.log(`   "${pwd.substring(0, 20)}...": ${match ? '✅ MATCH!' : '❌ Não'}`);
        if (match) {
            console.log('\n🎉 SENHA ENCONTRADA:', pwd);
            break;
        }
    }
}

testLogin();
