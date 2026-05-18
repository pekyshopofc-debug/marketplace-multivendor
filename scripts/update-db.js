const Database = require('better-sqlite3');
const fs = require('fs');
const path = require('path');

const dbDir = path.join(__dirname, '..', 'database');
const dbPath = path.join(dbDir, 'marketplace.db');

if (!fs.existsSync(dbPath)) {
    console.error('❌ Banco de dados não encontrado. Execute npm run db:init primeiro.');
    process.exit(1);
}

const db = new Database(dbPath);

console.log('📦 Atualizando banco de dados...');

// Marketplace Banners
console.log('Creating table: marketplace_banners');
db.exec(`
CREATE TABLE IF NOT EXISTS marketplace_banners (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    image_url TEXT NOT NULL,
    link_url TEXT,
    position TEXT DEFAULT 'home_slider',
    display_order INTEGER DEFAULT 0,
    is_active INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
`);

// Social Proof
console.log('Creating table: social_proof');
db.exec(`
CREATE TABLE IF NOT EXISTS social_proof (
    id TEXT PRIMARY KEY,
    author_name TEXT NOT NULL,
    author_role TEXT,
    author_avatar TEXT,
    content TEXT NOT NULL,
    rating INTEGER DEFAULT 5,
    display_order INTEGER DEFAULT 0,
    is_active INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
`);

// System Settings
console.log('Creating table: system_settings');
db.exec(`
CREATE TABLE IF NOT EXISTS system_settings (
    key TEXT PRIMARY KEY,
    value TEXT,
    description TEXT,
    type TEXT DEFAULT 'string',
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
`);

// Settings Defaults
console.log('Inserting default settings...');
db.prepare(`
INSERT OR IGNORE INTO system_settings (key, value, description, type) VALUES
('site_name', 'Marketplace Multivendor', 'Nome do Marketplace', 'string'),
('site_description', 'O melhor marketplace para seus produtos', 'Descrição SEO', 'string'),
('commission_rate', '10', 'Taxa de comissão padrão (%)', 'number'),
('enable_registration', 'true', 'Permitir novos cadastros de lojas', 'boolean');
`).run();


console.log('✅ Banco de dados atualizado com sucesso!');
db.close();
