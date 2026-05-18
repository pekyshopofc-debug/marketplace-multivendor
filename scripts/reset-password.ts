import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';
import bcrypt from 'bcryptjs';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabase = createClient(supabaseUrl, supabaseKey);

async function resetAdminPassword() {
    const email = 'sys_7k9m2x@internal.local';
    const newPassword = 'Admin@2024!'; // Senha mais simples e forte

    console.log('\n🔧 Resetando senha do admin...\n');

    // Gerar novo hash bcrypt
    const newHash = bcrypt.hashSync(newPassword, 10);
    console.log('Novo hash gerado:', newHash.substring(0, 30) + '...');

    // Atualizar no banco
    const { error } = await supabase
        .from('users')
        .update({ password: newHash })
        .eq('email', email);

    if (error) {
        console.log('❌ Erro ao atualizar:', error.message);
        return;
    }

    // Verificar
    const { data: user } = await supabase
        .from('users')
        .select('password')
        .eq('email', email)
        .single();

    if (user) {
        const testMatch = bcrypt.compareSync(newPassword, user.password);
        console.log('\n✅ Senha atualizada!');
        console.log('   Teste de validação:', testMatch ? '✅ OK' : '❌ Falhou');

        if (testMatch) {
            console.log('\n🎉 PRONTO! Use estas credenciais:');
            console.log('   ================================');
            console.log('   Email: sys_7k9m2x@internal.local');
            console.log('   Senha: Admin@2024!');
            console.log('   ================================');
        }
    }
}

resetAdminPassword();
