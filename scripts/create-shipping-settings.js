const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, '../database/marketplace.db');
const db = new Database(dbPath);

console.log('Creating shipping_settings table...');

db.exec(`
    CREATE TABLE IF NOT EXISTS shipping_settings (
        id TEXT PRIMARY KEY,
        store_id TEXT UNIQUE NOT NULL,
        
        -- Local Delivery
        local_delivery_active INTEGER DEFAULT 0,
        local_fixed_price REAL DEFAULT 0,
        free_shipping_threshold REAL, -- Null = disabled
        
        -- National Delivery (Melhor Envio)
        national_delivery_active INTEGER DEFAULT 0,
        melhor_envio_token TEXT,
        melhor_envio_app_name TEXT,
        melhor_envio_email TEXT,
        melhor_envio_sandbox INTEGER DEFAULT 1,
        
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (store_id) REFERENCES stores(id)
    );
`);

console.log('✓ Table shipping_settings created/verified');
db.close();
