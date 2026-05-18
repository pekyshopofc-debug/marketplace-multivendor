// Script para atualizar as credenciais do admin
// Execute com: npx tsx scripts/update-admin.ts

import { supabase } from '../src/lib/db';

async function updateAdmin() {
  const newEmail = 'sys_7k9m2x@internal.local';
  const newPassword = '$2a$10$GTMRgZtFhqsJZzUw.KXM8uZAKLRh8JicloKAGXPuNwroBloUIkW1a'; // Hash já pronto
  const newName = 'Sistema';

  const { error } = await supabase
    .from('users')
    .update({
      email: newEmail,
      password: newPassword,
      full_name: newName,
      updated_at: new Date().toISOString()
    })
    .eq('role', 'admin');

  if (error) {
    console.error('❌ Erro ao atualizar admin:', error.message);
  } else {
    console.log('✅ Admin atualizado com sucesso!');
    console.log('   Email:', newEmail);
    console.log('   Senha: X7#mK9$pL2@nQ8vR5wT3yU6zA1bC4dE!fG0hJ');
  }
}

updateAdmin();
