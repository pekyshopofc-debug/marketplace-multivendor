const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const path = require('path');

const dbPath = path.join(__dirname, '..', 'database', 'marketplace.db');
const db = new Database(dbPath);

// Criar usuário lojista
const sellerId = uuidv4();
const hashedPassword = bcrypt.hashSync('lojista123', 10);

db.prepare(`
  INSERT INTO users (id, email, password, role, full_name, created_at, updated_at)
  VALUES (?, ?, ?, ?, ?, datetime('now'), datetime('now'))
`).run(sellerId, 'lojista@teste.com', hashedPassword, 'seller', 'Carlos Alexandre');

// Criar loja para o lojista
const storeId = uuidv4();
db.prepare(`
  INSERT INTO stores (id, owner_id, name, slug, status, created_at, updated_at)
  VALUES (?, ?, ?, ?, ?, datetime('now'), datetime('now'))
`).run(storeId, sellerId, 'Minha Loja 01', 'minha-loja-01', 'active');

console.log('');
console.log('✅ Usuário lojista criado com sucesso!');
console.log('');
console.log('📧 Email: lojista@teste.com');
console.log('🔑 Senha: lojista123');
console.log('🏪 Loja: Minha Loja 01');
console.log('');

db.close();
