const { Client } = require('pg');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables from .env.local
dotenv.config({ path: path.resolve(__dirname, '../.env.local') });

if (!process.env.DATABASE_URL) {
    console.error('DATABASE_URL is not defined in .env.local');
    process.exit(1);
}

const client = new Client({
    connectionString: process.env.DATABASE_URL,
});

async function run() {
    try {
        console.log('Connecting to database...');
        await client.connect();
        console.log('Connected.');

        console.log('Adding complement column to users table...');
        await client.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS complement TEXT;`);

        console.log('✅ Column added successfully or already exists.');
    } catch (e) {
        console.error('❌ Error executing migration:', e);
    } finally {
        await client.end();
    }
}

run();
