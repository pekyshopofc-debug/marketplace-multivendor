const db = require('better-sqlite3')('database.db');

console.log('Adding Payment Columns to Orders...');

try {
    const columns = [
        'transaction_id TEXT',
        'payment_link TEXT'
    ];

    columns.forEach(col => {
        try {
            db.prepare(`ALTER TABLE orders ADD COLUMN ${col}`).run();
            console.log(`Column ${col} added.`);
        } catch (e) {
            if (!e.message.includes('duplicate column')) {
                console.error(`Error adding ${col}:`, e);
            }
        }
    });

    console.log('Migration completed.');
} catch (error) {
    console.error('Migration failed:', error);
}
