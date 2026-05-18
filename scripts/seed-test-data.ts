import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabase = createClient(supabaseUrl, supabaseKey);

// Senha padrão para todos os sellers
const SELLER_PASSWORD = 'Seller@2024!';

// Categorias e suas lojas
const storesData = [
    {
        category: 'Eletrônicos',
        storeName: 'TechStore Brasil',
        storeSlug: 'techstore-brasil',
        sellerEmail: 'vendedor.tech@teste.com',
        sellerName: 'João Tech',
        products: [
            { name: 'iPhone 15 Pro Max', price: 8999.00, description: 'Smartphone Apple tela 6.7" 256GB' },
            { name: 'Samsung Galaxy S24', price: 5499.00, description: 'Smartphone Samsung 5G 128GB' },
            { name: 'MacBook Air M3', price: 12999.00, description: 'Notebook Apple 13.6" 8GB 256GB SSD' },
            { name: 'AirPods Pro 2', price: 1899.00, description: 'Fone Bluetooth com cancelamento de ruído' },
            { name: 'Apple Watch Series 9', price: 4299.00, description: 'Smartwatch GPS + Cellular 45mm' },
        ]
    },
    {
        category: 'Moda',
        storeName: 'Fashion Store',
        storeSlug: 'fashion-store',
        sellerEmail: 'vendedor.moda@teste.com',
        sellerName: 'Maria Fashion',
        products: [
            { name: 'Vestido Floral Verão', price: 189.90, description: 'Vestido midi estampado 100% algodão' },
            { name: 'Tênis Nike Air Max', price: 599.90, description: 'Tênis esportivo masculino' },
            { name: 'Bolsa Couro Premium', price: 349.90, description: 'Bolsa feminina couro legítimo' },
            { name: 'Jaqueta Jeans Oversized', price: 279.90, description: 'Jaqueta jeans unissex' },
            { name: 'Relógio Casio Vintage', price: 199.90, description: 'Relógio digital clássico' },
        ]
    },
    {
        category: 'Casa e Decoração',
        storeName: 'Casa & Lar',
        storeSlug: 'casa-e-lar',
        sellerEmail: 'vendedor.casa@teste.com',
        sellerName: 'Ana Decor',
        products: [
            { name: 'Sofá 3 Lugares Linho', price: 1899.00, description: 'Sofá retrátil e reclinável' },
            { name: 'Luminária Pendente LED', price: 289.00, description: 'Luminária moderna para sala' },
            { name: 'Jogo de Cama Queen', price: 199.00, description: 'Jogo 4 peças 200 fios' },
            { name: 'Espelho Decorativo', price: 349.00, description: 'Espelho redondo moldura dourada' },
            { name: 'Kit 4 Almofadas', price: 159.00, description: 'Almofadas decorativas 45x45cm' },
        ]
    },
    {
        category: 'Esportes',
        storeName: 'Sport Center',
        storeSlug: 'sport-center',
        sellerEmail: 'vendedor.esporte@teste.com',
        sellerName: 'Carlos Sport',
        products: [
            { name: 'Bicicleta MTB Aro 29', price: 1899.00, description: 'Bicicleta mountain bike 21 marchas' },
            { name: 'Esteira Elétrica', price: 2499.00, description: 'Esteira dobrável até 12km/h' },
            { name: 'Kit Halteres 20kg', price: 399.00, description: 'Par de halteres emborrachados' },
            { name: 'Bola Futebol Oficial', price: 179.00, description: 'Bola campo profissional' },
            { name: 'Suplemento Whey 900g', price: 149.00, description: 'Proteína whey sabor chocolate' },
        ]
    },
    {
        category: 'Alimentação',
        storeName: 'Gourmet Express',
        storeSlug: 'gourmet-express',
        sellerEmail: 'vendedor.food@teste.com',
        sellerName: 'Pedro Chef',
        products: [
            { name: 'Kit Café Especial', price: 89.90, description: '3 pacotes café gourmet 250g' },
            { name: 'Azeite Extra Virgem', price: 69.90, description: 'Azeite português 500ml' },
            { name: 'Cesta de Chocolates', price: 129.00, description: 'Kit 12 chocolates artesanais' },
            { name: 'Vinho Tinto Reserva', price: 149.00, description: 'Vinho chileno safra 2020' },
            { name: 'Kit Chá Premium', price: 79.00, description: 'Caixa 6 sabores de chá' },
        ]
    }
];

async function seedDatabase() {
    console.log('\n🌱 CRIANDO DADOS DE TESTE\n');
    console.log('='.repeat(60));

    // Primeiro, verificar/criar categorias
    console.log('\n📁 Verificando categorias...');

    for (const store of storesData) {
        // Verificar se a categoria existe
        const { data: existingCat } = await supabase
            .from('categories')
            .select('id')
            .eq('name', store.category)
            .single();

        if (!existingCat) {
            const catId = uuidv4();
            await supabase.from('categories').insert({
                id: catId,
                name: store.category,
                slug: store.category.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-'),
                created_at: new Date().toISOString()
            });
            console.log(`   ✅ Categoria criada: ${store.category}`);
        } else {
            console.log(`   ⏭️  Categoria existe: ${store.category}`);
        }
    }

    // Criar sellers e lojas
    console.log('\n👥 Criando vendedores e lojas...');
    const passwordHash = bcrypt.hashSync(SELLER_PASSWORD, 10);

    for (const store of storesData) {
        // Verificar se seller já existe
        const { data: existingSeller } = await supabase
            .from('users')
            .select('id')
            .eq('email', store.sellerEmail)
            .single();

        let sellerId: string;

        if (existingSeller) {
            sellerId = existingSeller.id;
            console.log(`   ⏭️  Seller existe: ${store.sellerEmail}`);
        } else {
            sellerId = uuidv4();
            await supabase.from('users').insert({
                id: sellerId,
                email: store.sellerEmail,
                password: passwordHash,
                role: 'seller',
                full_name: store.sellerName,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            });
            console.log(`   ✅ Seller criado: ${store.sellerEmail}`);
        }

        // Verificar se loja já existe
        const { data: existingStore } = await supabase
            .from('stores')
            .select('id')
            .eq('slug', store.storeSlug)
            .single();

        let storeId: string;

        if (existingStore) {
            storeId = existingStore.id;
            console.log(`   ⏭️  Loja existe: ${store.storeName}`);
        } else {
            storeId = uuidv4();
            await supabase.from('stores').insert({
                id: storeId,
                owner_id: sellerId,
                name: store.storeName,
                slug: store.storeSlug,
                email: store.sellerEmail,
                status: 'active',
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            });
            console.log(`   ✅ Loja criada: ${store.storeName}`);
        }

        // Buscar categoria
        const { data: category } = await supabase
            .from('categories')
            .select('id')
            .eq('name', store.category)
            .single();

        // Criar produtos
        console.log(`   📦 Adicionando produtos para ${store.storeName}...`);

        for (const product of store.products) {
            const { data: existingProduct } = await supabase
                .from('products')
                .select('id')
                .eq('name', product.name)
                .eq('store_id', storeId)
                .single();

            if (!existingProduct) {
                await supabase.from('products').insert({
                    id: uuidv4(),
                    store_id: storeId,
                    category_id: category?.id || null,
                    name: product.name,
                    slug: product.name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-'),
                    description: product.description,
                    price: product.price,
                    stock: Math.floor(Math.random() * 50) + 10, // 10-60 unidades
                    status: 'active',
                    created_at: new Date().toISOString(),
                    updated_at: new Date().toISOString()
                });
            }
        }
        console.log(`      ✅ ${store.products.length} produtos adicionados`);
    }

    // Resumo final
    console.log('\n' + '='.repeat(60));
    console.log('\n🎉 DADOS DE TESTE CRIADOS COM SUCESSO!\n');
    console.log('📋 CREDENCIAIS DOS VENDEDORES:');
    console.log('-'.repeat(60));
    console.log(`Senha padrão para TODOS: ${SELLER_PASSWORD}`);
    console.log('-'.repeat(60));

    for (const store of storesData) {
        console.log(`\n🏪 ${store.storeName}`);
        console.log(`   📧 Email: ${store.sellerEmail}`);
        console.log(`   🔗 Slug: /${store.storeSlug}`);
        console.log(`   📦 Produtos: ${store.products.length}`);
    }

    console.log('\n' + '='.repeat(60));
}

seedDatabase().catch(console.error);
