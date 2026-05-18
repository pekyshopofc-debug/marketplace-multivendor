const db = require('better-sqlite3')('database.db');

console.log('Creating Orders tables...');

// Enable foreign keys
db.pragma('foreign_keys = ON');

try {
    // 1. ORDERS Table
    db.prepare(`
        CREATE TABLE IF NOT EXISTS orders (
            id TEXT PRIMARY KEY,
            store_id TEXT NOT NULL,
            customer_name TEXT NOT NULL,
            customer_email TEXT,
            customer_phone TEXT,
            customer_document TEXT, -- CPF/CNPJ
            
            address_street TEXT,
            address_number TEXT,
            address_complement TEXT,
            address_neighborhood TEXT,
            address_city TEXT,
            address_state TEXT,
            address_zipcode TEXT,
            
            items_total REAL NOT NULL,
            shipping_cost REAL NOT NULL,
            discount_total REAL DEFAULT 0,
            grand_total REAL NOT NULL,
            
            payment_method TEXT NOT NULL, -- 'online_card', 'online_pix', 'whatsapp', 'manual'
            payment_status TEXT DEFAULT 'pending', -- 'pending', 'paid', 'failed', 'refunded'
            
            delivery_method TEXT, -- 'local_delivery', 'national_delivery', 'pickup'
            delivery_status TEXT DEFAULT 'pending', -- 'pending', 'shipped', 'delivered', 'returned'
            tracking_code TEXT,
            
            notes TEXT,
            
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            
            FOREIGN KEY (store_id) REFERENCES stores(id)
        );
    `).run();

    // 2. ORDER ITEMS Table
    db.prepare(`
        CREATE TABLE IF NOT EXISTS order_items (
            id TEXT PRIMARY KEY,
            order_id TEXT NOT NULL,
            product_id TEXT NOT NULL,
            product_title TEXT NOT NULL, -- Snapshot of title
            quantity INTEGER NOT NULL,
            unit_price REAL NOT NULL, -- Snapshot of price at purchase time
            total_price REAL NOT NULL,
            
            FOREIGN KEY (order_id) REFERENCES orders(id),
            FOREIGN KEY (product_id) REFERENCES products(id)
        );
    `).run();

    console.log('Orders tables created successfully.');
} catch (error) {
    console.error('Error creating orders tables:', error);
}
