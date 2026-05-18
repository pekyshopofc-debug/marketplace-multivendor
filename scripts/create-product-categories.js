const Database = require('better-sqlite3');
const { v4: uuidv4 } = require('uuid');
const path = require('path');

const dbPath = path.join(__dirname, '..', 'database', 'marketplace.db');
const db = new Database(dbPath);

// Criar tabela de categorias de produtos
db.prepare(`
  CREATE TABLE IF NOT EXISTS product_categories (
    id TEXT PRIMARY KEY,
    store_id TEXT,
    name TEXT NOT NULL,
    slug TEXT NOT NULL,
    description TEXT,
    icon TEXT,
    image_url TEXT,
    parent_id TEXT,
    is_active INTEGER DEFAULT 1,
    display_order INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (store_id) REFERENCES stores(id),
    FOREIGN KEY (parent_id) REFERENCES product_categories(id)
  )
`).run();

console.log('✅ Tabela product_categories criada!');

// Verificar se já existem categorias globais
const existingGlobal = db.prepare('SELECT COUNT(*) as count FROM product_categories WHERE store_id IS NULL').get();

if (existingGlobal.count === 0) {
    // Inserir categorias globais padrão (disponíveis para todas as lojas)
    const globalCategories = [
        { name: 'Eletrônicos', slug: 'eletronicos', description: 'Smartphones, notebooks, tablets, TVs e acessórios', icon: '📱' },
        { name: 'Moda Feminina', slug: 'moda-feminina', description: 'Roupas, calçados e acessórios femininos', icon: '👗' },
        { name: 'Moda Masculina', slug: 'moda-masculina', description: 'Roupas, calçados e acessórios masculinos', icon: '👔' },
        { name: 'Cama, Mesa e Banho', slug: 'cama-mesa-banho', description: 'Lençóis, toalhas, cortinas e mais', icon: '🛏️' },
        { name: 'Casa e Decoração', slug: 'casa-decoracao', description: 'Móveis, decoração e utilidades domésticas', icon: '🏠' },
        { name: 'Esportes e Lazer', slug: 'esportes-lazer', description: 'Artigos esportivos, fitness e camping', icon: '⚽' },
        { name: 'Beleza e Saúde', slug: 'beleza-saude', description: 'Cosméticos, perfumes e cuidados pessoais', icon: '💄' },
        { name: 'Brinquedos', slug: 'brinquedos', description: 'Brinquedos e jogos para todas as idades', icon: '🧸' },
        { name: 'Alimentos e Bebidas', slug: 'alimentos-bebidas', description: 'Alimentos, bebidas e produtos gourmet', icon: '🍕' },
        { name: 'Livros e Papelaria', slug: 'livros-papelaria', description: 'Livros, revistas e material de escritório', icon: '📚' },
        { name: 'Automotivo', slug: 'automotivo', description: 'Peças, acessórios e produtos automotivos', icon: '🚗' },
        { name: 'Pet Shop', slug: 'pet-shop', description: 'Produtos e acessórios para animais de estimação', icon: '🐕' },
        { name: 'Ferramentas', slug: 'ferramentas', description: 'Ferramentas e materiais de construção', icon: '🔧' },
        { name: 'Informática', slug: 'informatica', description: 'Computadores, periféricos e acessórios', icon: '💻' },
        { name: 'Games', slug: 'games', description: 'Consoles, jogos e acessórios gamer', icon: '🎮' },
    ];

    const insertStmt = db.prepare(`
    INSERT INTO product_categories (id, store_id, name, slug, description, icon, display_order)
    VALUES (?, NULL, ?, ?, ?, ?, ?)
  `);

    globalCategories.forEach((cat, index) => {
        insertStmt.run(uuidv4(), cat.name, cat.slug, cat.description, cat.icon, index + 1);
    });

    console.log(`✅ ${globalCategories.length} categorias globais inseridas!`);
} else {
    console.log('ℹ️  Categorias globais já existem');
}

// Listar categorias
const categories = db.prepare('SELECT id, name, icon, description FROM product_categories WHERE store_id IS NULL ORDER BY display_order').all();
console.log('');
console.log('📦 Categorias de Produtos:');
categories.forEach(c => {
    console.log(`   ${c.icon} ${c.name}`);
});

db.close();
