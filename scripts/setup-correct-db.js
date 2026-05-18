const db = require('better-sqlite3')('database/marketplace.db');
const fs = require('fs');
const path = require('path');

console.log('🔧 Setting up Marketplace Database...');

try {
    // 1. Run core schema
    const schemaPath = path.join(__dirname, '../database/schema.sql');
    const schemaSql = fs.readFileSync(schemaPath, 'utf-8');
    db.exec(schemaSql);
    console.log('✅ Core Schema Applied.');

    // 2. Create Orders Tables (if not exists)
    db.exec(`
        CREATE TABLE IF NOT EXISTS orders (
            id TEXT PRIMARY KEY,
            store_id TEXT NOT NULL,
            customer_name TEXT,
            customer_email TEXT,
            customer_phone TEXT,
            customer_document TEXT,
            address_street TEXT,
            address_number TEXT,
            address_complement TEXT,
            address_neighborhood TEXT,
            address_city TEXT,
            address_state TEXT,
            address_zipcode TEXT,
            items_total REAL,
            shipping_cost REAL,
            grand_total REAL,
            payment_method TEXT,
            payment_status TEXT,
            delivery_method TEXT,
            delivery_status TEXT,
            transaction_id TEXT,
            payment_link TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (store_id) REFERENCES stores(id)
        );

        CREATE TABLE IF NOT EXISTS order_items (
            id TEXT PRIMARY KEY,
            order_id TEXT NOT NULL,
            product_id TEXT,
            product_title TEXT,
            quantity INTEGER,
            unit_price REAL,
            total_price REAL,
            FOREIGN KEY (order_id) REFERENCES orders(id)
        );
    `);
    console.log('✅ Orders Tables Created.');

    // 3. Ensure Migrations
    try {
        db.prepare('ALTER TABLE products ADD COLUMN image_url TEXT').run();
        console.log('✅ Added image_url to products.');
    } catch (e) { }

    try {
        db.prepare('ALTER TABLE stores ADD COLUMN asaas_api_key TEXT').run();
        console.log('✅ Added asaas_api_key to stores.');
    } catch (e) { }

    try {
        db.prepare('ALTER TABLE stores ADD COLUMN asaas_wallet_id TEXT').run();
        console.log('✅ Added asaas_wallet_id to stores.');
    } catch (e) { }

    console.log('🚀 Database Setup Complete!');

} catch (error) {
    console.error('Setup failed:', error);
}
