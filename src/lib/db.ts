import Database from 'better-sqlite3';
import path from 'path';

let db: Database.Database | null = null;

export function getDb() {
  if (!db) {
    const dbPath = path.join(process.cwd(), 'database', 'marketplace.db');
    db = new Database(dbPath);
    db.pragma('journal_mode = WAL');

    try {
      // Ensure schema migrations for optional fields/tables used by the app
      const info = db.prepare("PRAGMA table_info(products)").all();
      const hasImageUrl = info.some((c: any) => c.name === 'image_url');
      if (!hasImageUrl) {
        db.prepare("ALTER TABLE products ADD COLUMN image_url TEXT").run();
      }

      // Ensure store_employees table exists for seller employees management
      db.prepare(`
        CREATE TABLE IF NOT EXISTS store_employees (
          id TEXT PRIMARY KEY,
          store_id TEXT NOT NULL,
          name TEXT NOT NULL,
          email TEXT,
          role TEXT DEFAULT 'staff',
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (store_id) REFERENCES stores(id)
        )
      `).run();
    } catch (e) {
      console.error('DB migration check error:', e);
    }
  }
  return db;
}

export default getDb;
