const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, '..', 'database', 'marketplace.db');
const db = new Database(dbPath);

const users = db.prepare('SELECT id, email, role, full_name FROM users').all();
console.log('Users:', JSON.stringify(users, null, 2));

const stores = db.prepare('SELECT id, owner_id, name FROM stores').all();
console.log('Stores:', JSON.stringify(stores, null, 2));

const products = db.prepare('SELECT * FROM products').all();
console.log('Products:', JSON.stringify(products, null, 2));
