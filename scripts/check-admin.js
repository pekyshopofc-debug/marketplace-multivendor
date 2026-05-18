const Database = require('better-sqlite3');
const path = require('path');
const dbPath = path.join(__dirname, '..', 'database', 'marketplace.db');
const db = new Database(dbPath);
const user = db.prepare('SELECT * FROM users WHERE email = ?').get('admin@marketplace.com');
console.log('Admin:', JSON.stringify(user, null, 2));
