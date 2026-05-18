const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, '..', 'database', 'marketplace.db');
const db = new Database(dbPath);

console.log('📦 Atualizando schema de categorias...');

try {
    const columns = db.prepare('PRAGMA table_info(categories)').all();
    const hasColor = columns.some(c => c.name === 'color');
    const hasType = columns.some(c => c.name === 'type'); // 'icon' or 'image'

    if (!hasColor) {
        console.log('Adding color column...');
        db.exec('ALTER TABLE categories ADD COLUMN color TEXT DEFAULT "#3b82f6"');
    }

    if (!hasType) {
        console.log('Adding type column...');
        db.exec('ALTER TABLE categories ADD COLUMN type TEXT DEFAULT "icon"');
    }

    console.log('✅ Schema atualizado!');
} catch (error) {
    console.error('Erro:', error.message);
}

db.close();
