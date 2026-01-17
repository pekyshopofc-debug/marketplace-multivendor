import { Pool } from 'pg';

let pool: Pool;

export function getDb() {
  if (!pool) {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: {
        rejectUnauthorized: false
      }
    });

    // Error handling to prevent crashing on idle timeout
    pool.on('error', (err, client) => {
      console.error('Unexpected error on idle client', err);
    });
  }
  return pool;
}

// Helper para consultas simples (facilita migração)
export async function query(text: string, params?: any[]) {
  const pool = getDb();
  return pool.query(text, params);
}

export default getDb;
