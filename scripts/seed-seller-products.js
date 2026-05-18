const Database = require('better-sqlite3');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const dbPath = path.join(__dirname, '..', 'database', 'marketplace.db');
const db = new Database(dbPath);

const store = db.prepare('SELECT id FROM stores LIMIT 1').get();

if (!store) {
    console.error('No store found');
    process.exit(1);
}

const products = [
    { title: 'Microfone de Capacete B08', price: 75.90, sku: 'PROD-001' },
    { title: 'Garrafa BeerPint 600ml', price: 80.00, sku: 'PROD-002' },
    { title: 'Copo 1200ml Tampa Branca', price: 90.00, sku: 'PROD-003' },
    { title: 'Caixa de Ferramentas EL-1709', price: 130.00, sku: 'PROD-004' },
    { title: 'Parafusadeira sem Fio 21V', price: 150.00, sku: 'PROD-005' },
    { title: 'Lanterna LED Ferramenta', price: 59.90, sku: 'PROD-006' },
    { title: 'Cabo V8 5A OR-C024/M', price: 7.00, sku: 'PROD-007' },
    { title: 'Cabo 60W USB-C/C', price: 15.00, sku: 'PROD-008' },
    { title: 'Carregador Tipo C 5.1A', price: 15.00, sku: 'PROD-009' },
    { title: 'Carregador Turbo 36W', price: 35.00, sku: 'PROD-010' },
];

for (const p of products) {
    const id = uuidv4();
    db.prepare(`
        INSERT INTO products (id, store_id, title, slug, price, sku, status, stock_quantity, track_inventory)
        VALUES (?, ?, ?, ?, ?, ?, 'published', 100, 1)
    `).run(id, store.id, p.title, p.title.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, '-'), p.price, p.sku);
}

console.log('Seeded products for store:', store.id);
