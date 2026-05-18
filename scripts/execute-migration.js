const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

if (!process.env.DATABASE_URL) {
    console.error('❌ Erro: DATABASE_URL não configurada no arquivo .env');
    process.exit(1);
}

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
});

async function runMigration() {
    const args = process.argv.slice(2);
    if (args.length === 0) {
        console.error('❌ Usage: node scripts/execute-migration.js <path-to-sql-file>');
        process.exit(1);
    }

    const sqlFilePath = args[0];
    const absolutePath = path.isAbsolute(sqlFilePath)
        ? sqlFilePath
        : path.join(process.cwd(), sqlFilePath);

    if (!fs.existsSync(absolutePath)) {
        console.error(`❌ File not found: ${absolutePath}`);
        process.exit(1);
    }

    console.log(`🚀 Executing migration from: ${path.basename(absolutePath)}...`);

    try {
        const sqlContent = fs.readFileSync(absolutePath, 'utf8');
        const client = await pool.connect();

        console.log('✅ Connected to database!');

        // Execute the SQL content
        // Note: The SQL file itself handles transaction (BEGIN/COMMIT)
        await client.query(sqlContent);

        console.log('✅ Migration executed successfully!');
        client.release();
        process.exit(0);

    } catch (err) {
        console.error('❌ Migration failed:', err);
        process.exit(1);
    }
}

runMigration();
