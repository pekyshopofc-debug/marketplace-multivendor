/**
 * Script para adicionar produtos de exemplo ao banco de dados
 * 5 produtos para cada categoria com imagens reais
 */

const Database = require('better-sqlite3');
const { v4: uuidv4 } = require('uuid');
const path = require('path');

const dbPath = path.join(__dirname, '../database/marketplace.db');
const db = new Database(dbPath);

// Buscar categorias existentes
const categories = db.prepare('SELECT * FROM categories WHERE is_active = 1').all();
console.log(`Encontradas ${categories.length} categorias ativas`);

// Buscar uma loja ativa
let store = db.prepare("SELECT * FROM stores WHERE status = 'active' LIMIT 1").get();

if (!store) {
    console.log('Nenhuma loja ativa encontrada. Criando loja de exemplo...');

    // Buscar um vendedor
    let seller = db.prepare("SELECT * FROM users WHERE role = 'seller' LIMIT 1").get();

    if (!seller) {
        console.log('Criando usuário vendedor...');
        const sellerId = uuidv4();
        db.prepare(`
            INSERT INTO users (id, email, password, role, full_name)
            VALUES (?, 'vendedor@teste.com', '$2a$10$rqQVvJZGKqH9K8YKrJJ0eOxZ9kZqKJdVXQvZJGKqH9K8YKrJJ0eOx', 'seller', 'Vendedor Teste')
        `).run(sellerId);
        seller = { id: sellerId };
    }

    const storeId = uuidv4();
    db.prepare(`
        INSERT INTO stores (id, owner_id, name, slug, description, status)
        VALUES (?, ?, 'Loja Exemplo', 'loja-exemplo', 'Loja de exemplo com produtos variados', 'active')
    `).run(storeId, seller.id);

    store = { id: storeId };
    console.log('Loja criada com sucesso!');
}

console.log(`Usando loja: ${store.id}`);

// Produtos por categoria com imagens do Unsplash/Picsum
const productsByCategory = {
    'eletronicos': [
        { title: 'Smartphone Galaxy Pro', price: 2499.90, image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800', stock: 50 },
        { title: 'Notebook Ultra Slim 15"', price: 4299.00, image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=800', stock: 25 },
        { title: 'Tablet Premium 10"', price: 1899.00, image: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=800', stock: 40 },
        { title: 'Smart TV 55" 4K', price: 3299.00, image: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=800', stock: 15 },
        { title: 'Fone Bluetooth Premium', price: 459.90, image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800', stock: 100 },
    ],
    'moda': [
        { title: 'Camiseta Premium Algodão', price: 89.90, image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800', stock: 200 },
        { title: 'Calça Jeans Slim Fit', price: 179.90, image: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=800', stock: 150 },
        { title: 'Tênis Esportivo Running', price: 349.90, image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800', stock: 80 },
        { title: 'Vestido Casual Verão', price: 159.90, image: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800', stock: 60 },
        { title: 'Jaqueta Couro Sintético', price: 299.90, image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800', stock: 45 },
    ],
    'casa-decoracao': [
        { title: 'Sofá 3 Lugares Veludo', price: 2899.00, image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800', stock: 10 },
        { title: 'Luminária Pendente Moderna', price: 349.90, image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800', stock: 35 },
        { title: 'Tapete Decorativo 2x3m', price: 599.90, image: 'https://images.unsplash.com/photo-1600166898405-da9535204843?w=800', stock: 25 },
        { title: 'Conjunto Panelas Inox', price: 459.90, image: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800', stock: 50 },
        { title: 'Quadro Decorativo Arte', price: 199.90, image: 'https://images.unsplash.com/photo-1513519245088-0e12902e35ca?w=800', stock: 40 },
    ],
    'esportes': [
        { title: 'Bicicleta Mountain Bike', price: 1899.00, image: 'https://images.unsplash.com/photo-1485965120184-e220f721d03e?w=800', stock: 20 },
        { title: 'Esteira Elétrica Pro', price: 3499.00, image: 'https://images.unsplash.com/photo-1576678927484-cc907957088c?w=800', stock: 8 },
        { title: 'Kit Halteres 20kg', price: 299.90, image: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800', stock: 55 },
        { title: 'Bola Futebol Oficial', price: 149.90, image: 'https://images.unsplash.com/photo-1614632537190-23e4146777db?w=800', stock: 100 },
        { title: 'Raquete Tênis Pro', price: 599.90, image: 'https://images.unsplash.com/photo-1622279457486-62dcc4a431d6?w=800', stock: 30 },
    ],
    'livros': [
        { title: 'Box Harry Potter Completo', price: 299.90, image: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=800', stock: 80 },
        { title: 'O Poder do Hábito', price: 49.90, image: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=800', stock: 150 },
        { title: 'Código Limpo', price: 89.90, image: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?w=800', stock: 60 },
        { title: '1984 - George Orwell', price: 39.90, image: 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=800', stock: 120 },
        { title: 'Sapiens - Uma Breve História', price: 59.90, image: 'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=800', stock: 90 },
    ],
    'beleza': [
        { title: 'Kit Skincare Completo', price: 249.90, image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=800', stock: 70 },
        { title: 'Perfume Importado 100ml', price: 399.90, image: 'https://images.unsplash.com/photo-1541643600914-78b084683601?w=800', stock: 45 },
        { title: 'Paleta Maquiagem Pro', price: 189.90, image: 'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=800', stock: 85 },
        { title: 'Secador Profissional 2200W', price: 279.90, image: 'https://images.unsplash.com/photo-1522338140262-f46f5913618a?w=800', stock: 55 },
        { title: 'Kit Esmaltes 12 Cores', price: 79.90, image: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?w=800', stock: 120 },
    ],
    'brinquedos': [
        { title: 'LEGO City Delegacia', price: 499.90, image: 'https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=800', stock: 30 },
        { title: 'Boneca Articulada Premium', price: 199.90, image: 'https://images.unsplash.com/photo-1558060370-d644479cb6f7?w=800', stock: 50 },
        { title: 'Carrinho Controle Remoto', price: 149.90, image: 'https://images.unsplash.com/photo-1594787318286-3d835c1d207f?w=800', stock: 65 },
        { title: 'Jogo de Tabuleiro Clássico', price: 89.90, image: 'https://images.unsplash.com/photo-1611371805429-8b5c1b2c34ba?w=800', stock: 80 },
        { title: 'Pelúcia Gigante 80cm', price: 159.90, image: 'https://images.unsplash.com/photo-1559715745-e1b33a271c8f?w=800', stock: 40 },
    ],
    'alimentos': [
        { title: 'Kit Chocolates Importados', price: 129.90, image: 'https://images.unsplash.com/photo-1549007994-cb92caebd54b?w=800', stock: 100 },
        { title: 'Café Especial 1kg', price: 69.90, image: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=800', stock: 150 },
        { title: 'Azeite Extra Virgem 500ml', price: 49.90, image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=800', stock: 80 },
        { title: 'Kit Temperos Gourmet', price: 89.90, image: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=800', stock: 70 },
        { title: 'Vinho Tinto Reserva', price: 149.90, image: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=800', stock: 60 },
    ],
};

// Criar slug a partir do título
function createSlug(title) {
    return title
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
}

// Inserir produtos
const insertProduct = db.prepare(`
    INSERT INTO products (id, store_id, category_id, title, slug, description, price, stock_quantity, status, image_url, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'published', ?, CURRENT_TIMESTAMP)
`);

let totalInserted = 0;

for (const category of categories) {
    const products = productsByCategory[category.slug];

    if (!products) {
        console.log(`Nenhum produto definido para categoria: ${category.name} (${category.slug})`);
        continue;
    }

    console.log(`\nInserindo produtos para: ${category.name}`);

    for (const product of products) {
        const id = uuidv4();
        const slug = createSlug(product.title) + '-' + id.substring(0, 8);
        const description = `${product.title} - Produto de alta qualidade da categoria ${category.name}. Entrega rápida e garantia de satisfação.`;

        try {
            insertProduct.run(
                id,
                store.id,
                category.id,
                product.title,
                slug,
                description,
                product.price,
                product.stock,
                product.image
            );
            console.log(`  ✓ ${product.title}`);
            totalInserted++;
        } catch (err) {
            console.error(`  ✗ Erro ao inserir ${product.title}:`, err.message);
        }
    }
}

console.log(`\n========================================`);
console.log(`Total de produtos inseridos: ${totalInserted}`);
console.log(`========================================`);

db.close();
