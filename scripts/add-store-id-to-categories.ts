
import { Client } from 'pg';
import dotenv from 'dotenv';
import path from 'path';

// Fix dotenv path
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

if (!process.env.DATABASE_URL) {
    console.error('DATABASE_URL is missing');
    process.exit(1);
}

const client = new Client({
    connectionString: process.env.DATABASE_URL,
});

async function migrate() {
    try {
        await client.connect();
        console.log('Connected to DB');

        // 1. Check if column exists
        const checkRes = await client.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'categories' AND column_name = 'store_id';
    `);

        if (checkRes.rows.length > 0) {
            console.log('Column store_id already exists in categories table.');
        } else {
            console.log('Adding store_id column to categories table...');
            await client.query(`
        ALTER TABLE categories 
        ADD COLUMN store_id UUID REFERENCES stores(id);
      `);
            console.log('Column added successfully.');
        }

        // 2. Verify parent_id reference (optional but good to check, though not blocking)

    } catch (err) {
        console.error('Migration failed:', err);
    } finally {
        await client.end();
    }
}

migrate();
