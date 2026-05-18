const db = require('better-sqlite3')('database/marketplace.db');

try {
    console.log('Open DB success');

    // Count rows
    const userCount = db.prepare('SELECT count(*) as c FROM users').get().c;
    const storeCount = db.prepare('SELECT count(*) as c FROM stores').get().c;
    const prodCount = db.prepare('SELECT count(*) as c FROM products').get().c;
    const orderCount = db.prepare('SELECT count(*) as c FROM orders').get().c;

    console.log(`Users: ${userCount}`);
    console.log(`Stores: ${storeCount}`);
    console.log(`Products: ${prodCount}`);
    console.log(`Orders: ${orderCount}`);

} catch (e) {
    console.error('Error:', e);
}
