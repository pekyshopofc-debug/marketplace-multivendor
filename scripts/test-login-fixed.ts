import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';
import bcrypt from 'bcryptjs';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabase = createClient(supabaseUrl, supabaseKey);

async function testLoginFixed() {
    const testEmail = 'sys_7k9m2x@internal.local';
    const testPassword = 'X7#mK9$pL2@nQ8vR5wT3yU6zA1bC4dE!fG0hJ';

    console.log('\n🔍 Testando login corrigido...\n');
    console.log('Email:', testEmail);
    console.log('Senha:', testPassword.substring(0, 10) + '...');

    // Simular signIn
    const { data: user, error } = await supabase
        .from('users')
        .select('*')
        .eq('email', testEmail)
        .single();

    if (error || !user) {
        console.log('❌ Usuário não encontrado');
        return;
    }

    console.log('\n✅ Usuário encontrado!');
    console.log('   Password column:', user.password ? 'Preenchido' : 'VAZIO');
    console.log('   Hash:', user.password?.substring(0, 30) + '...');

    // Testar bcrypt
    const passwordMatch = bcrypt.compareSync(testPassword, user.password);

    console.log('\n🔑 Teste de senha:', passwordMatch ? '✅ LOGIN FUNCIONANDO!' : '❌ Senha incorreta');

    if (passwordMatch) {
        console.log('\n🎉 Autenticação OK! O login vai funcionar agora.');
        console.log('\n📋 Credenciais para acessar o sistema:');
        console.log('   Email:', testEmail);
        console.log('   Senha:', testPassword);
    }
}

testLoginFixed();
