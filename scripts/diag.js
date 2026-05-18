const db = require('better-sqlite3')('database.db');

try {
    console.log('Open DB success');
    const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all();
    console.log('Tables:', tables.map(t => t.name));

    // Check products columns
    const pCols = db.prepare("PRAGMA table_info(products)").all();
    console.log('Products Columns:', pCols.map(c => c.name));

} catch (e) {
    console.error('Error:', e);
}
