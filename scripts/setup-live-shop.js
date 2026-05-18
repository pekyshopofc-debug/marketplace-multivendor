/**
 * Script para criar tabela de configurações do Live Shop
 */

const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, '../database/marketplace.db');
const db = new Database(dbPath);

console.log('Criando tabela live_shop_settings...');

db.exec(`
    CREATE TABLE IF NOT EXISTS live_shop_settings (
        id TEXT PRIMARY KEY,
        store_id TEXT UNIQUE NOT NULL,
        is_active INTEGER DEFAULT 0,
        youtube_url TEXT,
        pix_discount INTEGER DEFAULT 0,
        notification_sound_url TEXT,
        fake_viewers_min INTEGER DEFAULT 50,
        fake_viewers_max INTEGER DEFAULT 500,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (store_id) REFERENCES stores(id)
    );
`);

console.log('✓ Tabela live_shop_settings criada');

// Adicionar coluna is_live_shop na tabela products se não existir
console.log('Adicionando coluna is_live_shop na tabela products...');

try {
    db.exec(`ALTER TABLE products ADD COLUMN is_live_shop INTEGER DEFAULT 0`);
    console.log('✓ Coluna is_live_shop adicionada');
} catch (e) {
    if (e.message.includes('duplicate column')) {
        console.log('⚠ Coluna is_live_shop já existe');
    } else {
        console.error('Erro:', e.message);
    }
}

// Criar tabela de mensagens automáticas
console.log('Criando tabela live_shop_messages...');

db.exec(`
    CREATE TABLE IF NOT EXISTS live_shop_messages (
        id TEXT PRIMARY KEY,
        store_id TEXT NOT NULL,
        message TEXT NOT NULL,
        interval_seconds INTEGER DEFAULT 60,
        is_active INTEGER DEFAULT 1,
        display_order INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (store_id) REFERENCES stores(id)
    );
`);

console.log('✓ Tabela live_shop_messages criada');

console.log('\n========================================');
console.log('Live Shop schema criado com sucesso!');
console.log('========================================');

db.close();
