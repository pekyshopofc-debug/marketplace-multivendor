// Script para atualizar as credenciais do admin
// Execute com: npx tsx scripts/update-admin.ts

import getDb from '../src/lib/db';

const db = getDb();

const newEmail = 'sys_7k9m2x@internal.local';
const newPassword = '$2a$10$GTMRgZtFhqsJZzUw.KXM8uZAKLRh8JicloKAGXPuNwroBloUIkW1a';
const newName = 'Sistema';

const result = db.prepare(`
  UPDATE users 
  SET email = ?, password = ?, full_name = ? 
  WHERE role = 'admin'
`).run(newEmail, newPassword, newName);

console.log('✅ Admin atualizado com sucesso!');
console.log('   Email:', newEmail);
console.log('   Senha: X7#mK9$pL2@nQ8vR5wT3yU6zA1bC4dE!fG0hJ');
