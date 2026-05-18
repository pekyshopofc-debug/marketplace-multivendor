const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, '..', 'database', 'marketplace.db');
const db = new Database(dbPath);

console.log('📦 Atualizando schema de banners...');

try {
    const columns = db.prepare('PRAGMA table_info(marketplace_banners)').all();
    const hasMediaType = columns.some(c => c.name === 'media_type');
    const hasWidth = columns.some(c => c.name === 'width');

    if (!hasMediaType) {
        console.log('Adding media_type column...');
        db.exec('ALTER TABLE marketplace_banners ADD COLUMN media_type TEXT DEFAULT "image"');
    }

    if (!hasWidth) {
        console.log('Adding width column...');
        db.exec('ALTER TABLE marketplace_banners ADD COLUMN width INTEGER DEFAULT 800');
    }

    const hasHeight = columns.some(c => c.name === 'height');
    if (!hasHeight) {
        console.log('Adding height column...');
        db.exec('ALTER TABLE marketplace_banners ADD COLUMN height INTEGER DEFAULT 400');
    }

    const hasDuration = columns.some(c => c.name === 'duration');
    if (!hasDuration) {
        console.log('Adding duration column...');
        db.exec('ALTER TABLE marketplace_banners ADD COLUMN duration INTEGER DEFAULT 5');
    }

    console.log('✅ Schema de banners atualizado!');
} catch (error) {
    console.error('Erro:', error.message);
}

db.close();
