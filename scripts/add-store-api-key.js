const db = require('better-sqlite3')('database.db');

console.log('Adding Asaas API Key to Stores...');

try {
    try {
        db.prepare('ALTER TABLE stores ADD COLUMN asaas_api_key TEXT').run();
        console.log('Column asaas_api_key added to stores table.');
    } catch (e) {
        if (e.message.includes('duplicate column name')) {
            console.log('Column asaas_api_key already exists.');
        } else {
            throw e;
        }
    }

    console.log('Migration completed successfully.');
} catch (error) {
    console.error('Migration failed:', error);
}
