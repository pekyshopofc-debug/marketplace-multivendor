const db = require('better-sqlite3')('database.db');

console.log('Adding Asaas Wallet ID to Stores...');

try {
    // Add column if not exists
    try {
        db.prepare('ALTER TABLE stores ADD COLUMN asaas_wallet_id TEXT').run();
        console.log('Column asaas_wallet_id added to stores table.');
    } catch (e) {
        if (e.message.includes('duplicate column name')) {
            console.log('Column asaas_wallet_id already exists.');
        } else {
            throw e;
        }
    }

    console.log('Migration completed successfully.');
} catch (error) {
    console.error('Migration failed:', error);
}
