const db = require('better-sqlite3')('database.db');
const { v4: uuidv4 } = require('uuid');

console.log('🌱 Starting Full Data Seeding...');

// Default password hash for '123456' (using a known hash to avoid bcrypt dependency issues in script)
// Actually schema used 'admin123', let's use a known hash for '123456' or just reuse the admin one for simplicity.
// Let's reuse the admin hash ($2a$10$rqQVvJZGKqH9K8YKrJJ0eOxZ9kZqKJdVXQvZJGKqH9K8YKrJJ0eOx -> admin123)
const DEFAULT_PASS_HASH = '$2a$10$rqQVvJZGKqH9K8YKrJJ0eOxZ9kZqKJdVXQvZJGKqH9K8YKrJJ0eOx';

const IMAGES_BY_CATEGORY = {
    'eletronicos': [
        'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800', // Phone
        'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=800', // Laptop
        'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=800', // Watch
        'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=800', // Smartwatch
        'https://images.unsplash.com/photo-1588872657578-a3d2dd1ad6e8?w=800'  // Tablet
    ],
    'moda': [
        'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=800', // Shirt
        'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800', // Shoe
        'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=800', // T-shirt
        'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=800', // Jacket
        'https://images.unsplash.com/photo-1589310243389-96a5483213a8?w=800'  // Dress
    ],
    'casa-decoracao': [
        'https://images.unsplash.com/photo-1583847661885-d0e14016f73b?w=800', // Chair
        'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=800', // Decor
        'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800', // Chair 2
        'https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=800', // Sofa
        'https://images.unsplash.com/photo-1505693416388-c03768abd38e?w=800'  // Bed
    ],
    'default': [
        'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800' // Generic Product
    ]
};

function getRandomImage(categorySlug) {
    const images = IMAGES_BY_CATEGORY[categorySlug] || IMAGES_BY_CATEGORY['default'];
    return images[Math.floor(Math.random() * images.length)];
}

function run() {
    try {
        // 0. Ensure Schema Updates First
        try {
            db.prepare('ALTER TABLE products ADD COLUMN image_url TEXT').run();
            console.log('Added image_url column to products.');
        } catch (e) {
            console.log('ALTER TABLE failed (might be expected):', e.message);
        }

        // 1. Fetch Categories
        const categories = db.prepare('SELECT * FROM categories').all();
        console.log(`Found ${categories.length} categories.`);

        const userInsert = db.prepare(`
            INSERT OR IGNORE INTO users (id, email, password, role, full_name, created_at)
            VALUES (?, ?, ?, 'seller', ?, CURRENT_TIMESTAMP)
        `);

        const storeInsert = db.prepare(`
            INSERT OR IGNORE INTO stores (id, owner_id, name, slug, description, status, logo_url, created_at)
            VALUES (?, ?, ?, ?, ?, 'active', ?, CURRENT_TIMESTAMP)
        `);

        const productInsert = db.prepare(`
            INSERT INTO products (id, store_id, category_id, title, slug, description, price, stock_quantity, status, weight_kg, width_cm, height_cm, length_cm, created_at, image_url)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'published', 1, 20, 20, 20, CURRENT_TIMESTAMP, ?)
        `);




        const orderInsert = db.prepare(`
            INSERT INTO orders (
                id, store_id, customer_name, customer_email, items_total, shipping_cost, grand_total, payment_method, payment_status, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now', ?))
        `);

        const orderItemInsert = db.prepare(`
            INSERT INTO order_items (id, order_id, product_id, product_title, quantity, unit_price, total_price)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `);

        db.transaction(() => {
            for (const cat of categories) {
                console.log(`Processing Category: ${cat.name}`);

                // 2. Create User & Store
                const userId = uuidv4();
                const userEmail = `vendedor_${cat.slug.replace(/-/g, '_')}@test.com`;
                const userName = `Vendedor ${cat.name}`;

                userInsert.run(userId, userEmail, DEFAULT_PASS_HASH, userName);

                const storeId = uuidv4();
                const storeName = `Loja ${cat.name} Oficial`;
                const storeSlug = `loja-${cat.slug}`;
                const storeLogo = getRandomImage(cat.slug); // Use product image as logo for simplicity

                storeInsert.run(storeId, userId, storeName, storeSlug, `A melhor loja de ${cat.name}`, storeLogo);

                // 3. Create 10 Products
                const storeProducts = [];
                for (let i = 1; i <= 10; i++) {
                    const prodId = uuidv4();
                    const title = `Produto ${cat.name} ${i}`; // Simple title
                    const price = Math.floor(Math.random() * 200) + 50; // 50 - 250
                    const image = getRandomImage(cat.slug);

                    productInsert.run(
                        prodId,
                        storeId,
                        cat.id,
                        title,
                        `${storeSlug}-prod-${i}`,
                        `Descrição incrível do produto ${i}`,
                        price,
                        100,
                        image
                    );

                    storeProducts.push({ id: prodId, title, price });
                }

                // 4. Create Demo Orders (3-5 random orders)
                const numOrders = Math.floor(Math.random() * 3) + 3;
                for (let j = 0; j < numOrders; j++) {
                    const orderId = uuidv4();
                    const numItems = Math.floor(Math.random() * 3) + 1;
                    let total = 0;
                    const itemsToOrder = [];

                    // Pick random items
                    for (let k = 0; k < numItems; k++) {
                        const prod = storeProducts[Math.floor(Math.random() * storeProducts.length)];
                        itemsToOrder.push(prod);
                        total += prod.price;
                    }

                    const shipping = 15.00;
                    const grandTotal = total + shipping;
                    const timeOffset = `-${Math.floor(Math.random() * 10)} days`; // Past 10 days
                    const status = Math.random() > 0.5 ? 'paid' : 'pending_payment';

                    orderInsert.run(
                        orderId,
                        storeId,
                        `Cliente Teste ${j}`,
                        `cliente${j}@email.com`,
                        total,
                        shipping,
                        grandTotal,
                        'online_card',
                        status,
                        timeOffset
                    );

                    for (const item of itemsToOrder) {
                        orderItemInsert.run(
                            uuidv4(),
                            orderId,
                            item.id,
                            item.title,
                            1,
                            item.price,
                            item.price
                        );
                    }
                }
            }
        })();

        console.log('✅ Seeding Complete!');
        console.log('Test Users created (Password: admin123):');
        categories.forEach(cat => {
            console.log(`- vendedor_${cat.slug.replace(/-/g, '_')}@test.com (Loja ${cat.name})`);
        });

    } catch (error) {
        console.error('Seeding failed:', error);
    }
}

run();
