const Database = require('better-sqlite3');
const fs = require('fs');
const path = require('path');

// Criar diretório database se não existir
const dbDir = path.join(__dirname, '..', 'database');
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

// Caminho do banco de dados
const dbPath = path.join(dbDir, 'marketplace.db');

// Se já existe, deletar para recriar
if (fs.existsSync(dbPath)) {
  console.log('⚠️  Banco de dados existente encontrado. Será recriado...');
  fs.unlinkSync(dbPath);
}

// Criar novo banco de dados
console.log('📦 Criando novo banco de dados...');
const db = new Database(dbPath);

// Ler e executar schema
const schemaPath = path.join(dbDir, 'schema.sql');
const schema = fs.readFileSync(schemaPath, 'utf8');

console.log('🔨 Executando schema SQL...');
db.exec(schema);

// Criar usuário admin com senha criptografada
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

const adminId = uuidv4();
const adminPassword = bcrypt.hashSync('admin123', 10);

// Deletar admin existente e criar novo
db.prepare('DELETE FROM users WHERE email = ?').run('admin@marketplace.com');
db.prepare(`
  INSERT INTO users (id, email, password, role, full_name)
  VALUES (?, ?, ?, ?, ?)
`).run(adminId, 'admin@marketplace.com', adminPassword, 'admin', 'Administrador');

console.log('✅ Banco de dados criado com sucesso!');
console.log('');
console.log('📊 Dados iniciais:');
console.log('   - 4 planos de assinatura');
console.log('   - 8 categorias');
console.log('   - 1 usuário admin');
console.log('');
console.log('🔑 Credenciais do Admin:');
console.log('   Email: admin@marketplace.com');
console.log('   Senha: admin123');
console.log('');
console.log('🚀 Execute "npm run dev" para iniciar o servidor!');

db.close();
