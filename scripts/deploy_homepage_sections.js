require('dotenv').config({ path: '.env.local' });
const { Client } = require('pg');
const fs = require('fs');
const path = require('path');

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
    console.error('DATABASE_URL not found in .env.local');
    process.exit(1);
}

// Ensure SSL is used for Supabase
const client = new Client({
    connectionString: connectionString,
    ssl: {
        rejectUnauthorized: false
    }
});

async function runMigration() {
    try {
        await client.connect();
        console.log('🔌 Connected to database...');

        const sqlPath = path.join(__dirname, 'create_homepage_sections.sql');
        const sql = fs.readFileSync(sqlPath, 'utf8');

        console.log('🔨 Executing migration...');
        await client.query(sql);

        console.log('✅ Migration successful! Table homepage_sections created.');
    } catch (err) {
        console.error('❌ Migration failed:', err);
    } finally {
        await client.end();
    }
}

runMigration();
