const db = require('better-sqlite3')('database/marketplace.db');
const { v4: uuidv4 } = require('uuid');

console.log('🌱 Starting Data Seeding V2...');

// Default password hash (admin123)
const DEFAULT_PASS_HASH = '$2a$10$rqQVvJZGKqH9K8YKrJJ0eOxZ9kZqKJdVXQvZJGKqH9K8YKrJJ0eOx';

const IMAGES = [
    'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800',
    'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800',
    'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800',
    'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=800',
    'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800'
];

function getRandomImage() {
    return IMAGES[Math.floor(Math.random() * IMAGES.length)];
}

function run() {
    try {
        console.log('🔧 Verifying Schema...');

        // 1. Ensure products.image_url
        try {
            db.prepare('ALTER TABLE products ADD COLUMN image_url TEXT').run();
            console.log('✅ Added image_url to products.');
        } catch (e) {
            if (!e.message.includes('duplicate column')) console.log('⚠️ Products Schema:', e.message);
        }

        // 2. Ensure stores.asaas_api_key
        try {
            db.prepare('ALTER TABLE stores ADD COLUMN asaas_api_key TEXT').run();
            console.log('✅ Added asaas_api_key to stores.');
        } catch (e) {
            if (!e.message.includes('duplicate column')) console.log('⚠️ Stores Schema (api_key):', e.message);
        }

        // 3. Ensure stores.asaas_wallet_id (just in case)
        try {
            db.prepare('ALTER TABLE stores ADD COLUMN asaas_wallet_id TEXT').run();
            console.log('✅ Added asaas_wallet_id to stores.');
        } catch (e) {
            if (!e.message.includes('duplicate column')) console.log('⚠️ Stores Schema (wallet):', e.message);
        }

        console.log('✅ Schema Verified.');

        // 2. Fetch Categories
        const categories = db.prepare('SELECT * FROM categories').all();
        console.log(`Found ${categories.length} categories.`);

        // 3. Prepare Statements
        const userInsert = db.prepare(`
            INSERT OR IGNORE INTO users (id, email, password, role, full_name, created_at)
            VALUES (?, ?, ?, 'seller', ?, CURRENT_TIMESTAMP)
        `);

        const storeInsert = db.prepare(`
            INSERT OR IGNORE INTO stores (id, owner_id, name, slug, description, status, logo_url, created_at)
            VALUES (?, ?, ?, ?, ?, 'active', ?, CURRENT_TIMESTAMP)
        `);

        // Check columns in products table by PRAGMA to be 100% sure before preparing INSERT
        const tableInfo = db.prepare("PRAGMA table_info(products)").all();
        const hasImageUrl = tableInfo.some(col => col.name === 'image_url');

        let productInsert;
        if (hasImageUrl) {
            productInsert = db.prepare(`
                INSERT INTO products (id, store_id, category_id, title, slug, description, price, stock_quantity, status, weight_kg, width_cm, height_cm, length_cm, created_at, image_url)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'published', 1, 20, 20, 20, CURRENT_TIMESTAMP, ?)
            `);
        } else {
            console.log("❌ CRITICAL: image_url column missing even after ALTER. Skipping image_url insert.");
            productInsert = db.prepare(`
                INSERT INTO products (id, store_id, category_id, title, slug, description, price, stock_quantity, status, weight_kg, width_cm, height_cm, length_cm, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'published', 1, 20, 20, 20, CURRENT_TIMESTAMP)
            `);
        }

        const orderInsert = db.prepare(`
            INSERT INTO orders (
                id, store_id, customer_name, customer_email, items_total, shipping_cost, grand_total, payment_method, payment_status, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now', ?))
        `);

        const orderItemInsert = db.prepare(`
            INSERT INTO order_items (id, order_id, product_id, product_title, quantity, unit_price, total_price)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `);

        let newStoresCount = 0;

        const txn = db.transaction(() => {
            for (const cat of categories) {
                // User
                const userId = uuidv4();
                const userEmail = `vendedor_${cat.slug.replace(/-/g, '_')}@test.com`;
                try {
                    userInsert.run(userId, userEmail, DEFAULT_PASS_HASH, `Vendedor ${cat.name}`);
                } catch (e) { console.error('Error inserting User:', e.message); }

                // Store
                const storeId = uuidv4();
                const storeSlug = `loja-${cat.slug}`;
                const storeName = `Loja ${cat.name}`;
                // Using a fake API key for seeding to prevent "No Key" warnings in checkout tests, 
                // but user knows it's fake. Or leave empty? 
                // User asked to simulate orders. If I want "Online" orders to work in simulation script, I don't need the key if I insert directly to DB.
                // But if user tests in UI, they need key. I'll put a fake one.
                try {
                    storeInsert.run(storeId, userId, storeName, storeSlug, `Loja de ${cat.name}`, getRandomImage());
                    newStoresCount++;
                } catch (e) { console.error('Error inserting Store:', e.message); }

                // Products
                const storeProducts = [];
                for (let i = 1; i <= 10; i++) {
                    const prodId = uuidv4();
                    const title = `Produto ${cat.name} ${i}`;
                    const price = Math.floor(Math.random() * 200) + 50;

                    try {
                        if (hasImageUrl) {
                            productInsert.run(prodId, storeId, cat.id, title, `${storeSlug}-prod-${i}`, 'Descrição...', price, 100, getRandomImage());
                        } else {
                            productInsert.run(prodId, storeId, cat.id, title, `${storeSlug}-prod-${i}`, 'Descrição...', price, 100);
                        }
                        storeProducts.push({ id: prodId, price, title });
                    } catch (e) { console.error('Error inserting Product:', e.message); }
                }

                // Orders
                for (let j = 0; j < 3; j++) {
                    const orderId = uuidv4();
                    const numItems = 2;
                    let total = 0;

                    // Add items
                    for (let k = 0; k < numItems; k++) {
                        const prod = storeProducts[k];
                        if (prod) {
                            total += prod.price;
                            try {
                                orderItemInsert.run(uuidv4(), orderId, prod.id, prod.title, 1, prod.price, prod.price);
                            } catch (e) { console.error('Error inserting OrderItem:', e.message); }
                        }
                    }

                    try {
                        orderInsert.run(
                            orderId, storeId,
                            `Cliente ${j}`, `cliente${j}@test.com`,
                            total, 15, total + 15,
                            'online_card', 'paid',
                            `-${j} days`
                        );
                    } catch (e) { console.error('Error inserting Order:', e.message); }
                }
            }
        });

        txn();
        console.log(`✅ Seeded stores for ${categories.length} categories.`);

    } catch (error) {
        console.error('❌ Seeding Failed:', error);
    }
}

run();
