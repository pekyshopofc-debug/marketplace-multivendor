const db = require('better-sqlite3')('database/marketplace.db');

console.log('🔧 Fixing Missing Tables...');

try {
    // USERS
    db.exec(`
        CREATE TABLE IF NOT EXISTS users (
            id TEXT PRIMARY KEY,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            role TEXT NOT NULL DEFAULT 'seller' CHECK(role IN ('admin', 'seller', 'customer')),
            full_name TEXT NOT NULL,
            cpf_cnpj TEXT UNIQUE,
            phone TEXT,
            avatar_url TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );
    `);
    console.log('✅ Users Table.');

    // STORES
    db.exec(`
        CREATE TABLE IF NOT EXISTS stores (
            id TEXT PRIMARY KEY,
            owner_id TEXT NOT NULL,
            name TEXT NOT NULL,
            slug TEXT UNIQUE NOT NULL,
            description TEXT,
            logo_url TEXT,
            banner_url TEXT,
            email TEXT,
            phone TEXT,
            website TEXT,
            address_street TEXT,
            address_number TEXT,
            address_complement TEXT,
            address_neighborhood TEXT,
            address_city TEXT,
            address_state TEXT,
            address_zipcode TEXT,
            address_country TEXT DEFAULT 'Brasil',
            return_policy TEXT,
            shipping_policy TEXT,
            status TEXT DEFAULT 'pending_approval',
            approved_at DATETIME,
            approved_by TEXT,
            rejection_reason TEXT,
            rating REAL DEFAULT 0,
            total_reviews INTEGER DEFAULT 0,
            total_sales INTEGER DEFAULT 0,
            custom_domain TEXT,
            custom_css TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (owner_id) REFERENCES users(id)
        );
    `);
    console.log('✅ Stores Table.');

    // PRODUCTS
    db.exec(`
        CREATE TABLE IF NOT EXISTS products (
            id TEXT PRIMARY KEY,
            store_id TEXT NOT NULL,
            category_id TEXT,
            title TEXT NOT NULL,
            slug TEXT NOT NULL,
            description TEXT,
            short_description TEXT,
            price REAL NOT NULL,
            compare_at_price REAL,
            cost_price REAL,
            sku TEXT,
            barcode TEXT,
            stock_quantity INTEGER DEFAULT 0,
            track_inventory INTEGER DEFAULT 1,
            allow_backorder INTEGER DEFAULT 0,
            weight_kg REAL,
            length_cm REAL,
            width_cm REAL,
            height_cm REAL,
            status TEXT DEFAULT 'draft',
            is_featured INTEGER DEFAULT 0,
            views INTEGER DEFAULT 0,
            sales INTEGER DEFAULT 0,
            rating REAL DEFAULT 0,
            total_reviews INTEGER DEFAULT 0,
            published_at DATETIME,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            image_url TEXT,
            FOREIGN KEY (store_id) REFERENCES stores(id),
            FOREIGN KEY (category_id) REFERENCES categories(id)
        );
    `);
    console.log('✅ Products Table.');

    // PRODUCTS
    // ... (existing code for products) ...
    // Note: I will just append orders table creation here because previous replace was block based.
    // Actually, I'll insert it before 'Ensure columns'.

    // ORDERS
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
    console.log('✅ Orders Tables.');

    // Ensure columns again just in case
    try { db.prepare('ALTER TABLE stores ADD COLUMN asaas_api_key TEXT').run(); } catch (e) { }
    try { db.prepare('ALTER TABLE stores ADD COLUMN asaas_wallet_id TEXT').run(); } catch (e) { }

    console.log('🚀 Fixed!');

} catch (error) {
    console.error('Fix failed:', error);
}
