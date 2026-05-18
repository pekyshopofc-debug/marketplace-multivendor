const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, '../database/marketplace.db');
const db = new Database(dbPath);

console.log('Updating shipping_settings for KM-based pricing...');

const columns = [
    { name: 'local_base_price', type: 'REAL DEFAULT 0' },
    { name: 'local_base_km', type: 'REAL DEFAULT 0' },
    { name: 'local_price_per_km', type: 'REAL DEFAULT 0' }
];

columns.forEach(col => {
    try {
        db.prepare(`ALTER TABLE shipping_settings ADD COLUMN ${col.name} ${col.type}`).run();
        console.log(`✓ Added column: ${col.name}`);
    } catch (error) {
        if (error.message.includes('duplicate column')) {
            console.log(`ℹ Column ${col.name} already exists`);
        } else {
            console.error(`Error adding column ${col.name}:`, error.message);
        }
    }
});

console.log('✓ Migration completed');
db.close();
