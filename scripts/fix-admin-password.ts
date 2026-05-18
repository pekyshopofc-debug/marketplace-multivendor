import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';
import bcrypt from 'bcryptjs';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabase = createClient(supabaseUrl, supabaseKey);

async function fixAdminPassword() {
    const email = 'sys_7k9m2x@internal.local';
    const newPassword = 'X7#mK9$pL2@nQ8vR5wT3yU6zA1bC4dE!fG0hJ';

    console.log('\n🔧 Corrigindo senha do admin...\n');

    // Gerar hash bcrypt
    const passwordHash = bcrypt.hashSync(newPassword, 10);
    console.log('Hash gerado:', passwordHash.substring(0, 30) + '...');

    // Atualizar no banco
    const { error } = await supabase
        .from('users')
        .update({ password_hash: passwordHash })
        .eq('email', email);

    if (error) {
        console.log('❌ Erro ao atualizar:', error.message);
        return;
    }

    console.log('✅ Senha atualizada com sucesso!');
    console.log('\n📋 Credenciais:');
    console.log('   Email:', email);
    console.log('   Senha:', newPassword);

    // Verificar se foi salvo
    const { data: user } = await supabase
        .from('users')
        .select('password_hash')
        .eq('email', email)
        .single();

    if (user?.password_hash) {
        console.log('\n✅ Verificado: password_hash agora está preenchido!');
        console.log('   Hash salvo:', user.password_hash.substring(0, 30) + '...');

        // Testar se a senha funciona
        const match = bcrypt.compareSync(newPassword, user.password_hash);
        console.log('   Teste de senha:', match ? '✅ FUNCIONANDO!' : '❌ Falhou');
    }
}

fixAdminPassword();
