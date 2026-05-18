const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, '../database/marketplace.db');
const db = new Database(dbPath);

console.log('Updating database schema for Store Settings...');

// Add columns to stores table
const columnsToAdd = [
    { name: 'category_id', type: 'TEXT' },
    { name: 'delivery_estimate', type: 'TEXT' },
    { name: 'whatsapp', type: 'TEXT' },
    { name: 'motoboy_whatsapp', type: 'TEXT' },
    { name: 'pix_key', type: 'TEXT' },
    { name: 'pix_key_type', type: 'TEXT' },
    { name: 'pix_instructions', type: 'TEXT' },
    { name: 'primary_color', type: 'TEXT' },
    { name: 'marketplace_logo_url', type: 'TEXT' },
    { name: 'facebook_url', type: 'TEXT' },
    { name: 'instagram_url', type: 'TEXT' },
    { name: 'twitter_url', type: 'TEXT' },
    { name: 'tiktok_url', type: 'TEXT' },
    { name: 'youtube_url', type: 'TEXT' },
    { name: 'payment_pix', type: 'INTEGER DEFAULT 0' },
    { name: 'payment_link', type: 'INTEGER DEFAULT 0' },
    { name: 'payment_cash', type: 'INTEGER DEFAULT 0' },
    { name: 'payment_card', type: 'INTEGER DEFAULT 0' },
    { name: 'payment_mercadopago_active', type: 'INTEGER DEFAULT 0' }
];

columnsToAdd.forEach(col => {
    try {
        db.prepare(`ALTER TABLE stores ADD COLUMN ${col.name} ${col.type}`).run();
        console.log(`✓ Added column: ${col.name}`);
    } catch (error) {
        if (error.message.includes('duplicate column')) {
            console.log(`ℹ Column ${col.name} already exists`);
        } else {
            console.error(`Error adding column ${col.name}:`, error.message);
        }
    }
});

// Create store_hours table
console.log('Creating store_hours table...');
db.exec(`
    CREATE TABLE IF NOT EXISTS store_hours (
        id TEXT PRIMARY KEY,
        store_id TEXT NOT NULL,
        day_of_week INTEGER NOT NULL, -- 0=Sunday, 1=Monday...
        open_time TEXT,
        close_time TEXT,
        is_closed INTEGER DEFAULT 0,
        FOREIGN KEY (store_id) REFERENCES stores(id)
    );
`);
console.log('✓ Table store_hours created/verified');

console.log('\nSchema update completed!');
db.close();
