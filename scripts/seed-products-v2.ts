import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';
import { v4 as uuidv4 } from 'uuid';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabase = createClient(supabaseUrl, supabaseKey);

// Produtos simplificados
const allProducts = [
    // TechStore
    { store: 'techstore-brasil', title: 'iPhone 15 Pro Max', price: 8999, description: 'Smartphone Apple 6.7" 256GB', image_url: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=500' },
    { store: 'techstore-brasil', title: 'Samsung Galaxy S24', price: 5499, description: 'Smartphone Samsung 5G 128GB', image_url: 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=500' },
    { store: 'techstore-brasil', title: 'MacBook Air M3', price: 12999, description: 'Notebook Apple 8GB 256GB SSD', image_url: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500' },
    { store: 'techstore-brasil', title: 'AirPods Pro 2', price: 1899, description: 'Fone Bluetooth Apple', image_url: 'https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?w=500' },
    { store: 'techstore-brasil', title: 'Apple Watch Series 9', price: 4299, description: 'Smartwatch GPS 45mm', image_url: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=500' },
    { store: 'techstore-brasil', title: 'iPad Pro 11"', price: 9999, description: 'Tablet Apple M4 256GB', image_url: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=500' },
    { store: 'techstore-brasil', title: 'Sony WH-1000XM5', price: 2299, description: 'Fone over-ear noise cancelling', image_url: 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=500' },
    { store: 'techstore-brasil', title: 'Nintendo Switch OLED', price: 2499, description: 'Console Nintendo tela 7"', image_url: 'https://images.unsplash.com/photo-1578303512597-81e6cc155b3e?w=500' },
    { store: 'techstore-brasil', title: 'Câmera Sony A7 IV', price: 15999, description: 'Mirrorless full-frame 33MP', image_url: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=500' },
    { store: 'techstore-brasil', title: 'Monitor LG 34"', price: 3299, description: 'UltraWide curvo QHD 144Hz', image_url: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=500' },
    // Fashion Store
    { store: 'fashion-store', title: 'Vestido Midi Floral', price: 189.90, description: 'Vestido estampado viscose', image_url: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=500' },
    { store: 'fashion-store', title: 'Tênis Nike Air Max', price: 699.90, description: 'Tênis casual masculino', image_url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500' },
    { store: 'fashion-store', title: 'Bolsa Tote Couro', price: 449.90, description: 'Bolsa grande couro legítimo', image_url: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=500' },
    { store: 'fashion-store', title: 'Jaqueta Couro', price: 599.90, description: 'Jaqueta biker couro', image_url: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=500' },
    { store: 'fashion-store', title: 'Óculos Ray-Ban', price: 599.00, description: 'Óculos sol aviador', image_url: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=500' },
    { store: 'fashion-store', title: 'Relógio Fossil', price: 1299.00, description: 'Relógio masculino automático', image_url: 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=500' },
    { store: 'fashion-store', title: 'Camisa Linho', price: 229.90, description: 'Camisa social 100% linho', image_url: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=500' },
    { store: 'fashion-store', title: 'Calça Jeans Skinny', price: 179.90, description: 'Calça jeans feminina', image_url: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=500' },
    { store: 'fashion-store', title: 'Mochila Couro', price: 349.90, description: 'Mochila vintage couro', image_url: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500' },
    { store: 'fashion-store', title: 'Cinto Artesanal', price: 159.90, description: 'Cinto couro feito à mão', image_url: 'https://images.unsplash.com/photo-1624222247344-550fb60583dc?w=500' },
    // Casa e Lar
    { store: 'casa-e-lar', title: 'Sofá 3 Lugares', price: 2499, description: 'Sofá retrátil reclinável', image_url: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=500' },
    { store: 'casa-e-lar', title: 'Mesa de Jantar', price: 1899, description: 'Mesa madeira 6 lugares', image_url: 'https://images.unsplash.com/photo-1617806118233-18e1de247200?w=500' },
    { store: 'casa-e-lar', title: 'Luminária Pendente', price: 289, description: 'Luminária industrial', image_url: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=500' },
    { store: 'casa-e-lar', title: 'Tapete Shaggy 2x3m', price: 699, description: 'Tapete felpudo alto', image_url: 'https://images.unsplash.com/photo-1600166898405-da9535204843?w=500' },
    { store: 'casa-e-lar', title: 'Espelho Decorativo', price: 449, description: 'Espelho moldura dourada', image_url: 'https://images.unsplash.com/photo-1618220179428-22790b461013?w=500' },
    { store: 'casa-e-lar', title: 'Jogo de Cama King', price: 399, description: 'Algodão egípcio 400 fios', image_url: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=500' },
    { store: 'casa-e-lar', title: 'Poltrona Eames', price: 1299, description: 'Poltrona design clássico', image_url: 'https://images.unsplash.com/photo-1506439773649-6e0eb8cfb237?w=500' },
    { store: 'casa-e-lar', title: 'Quadro Abstrato', price: 199, description: 'Quadro 100x70cm', image_url: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=500' },
    { store: 'casa-e-lar', title: 'Cortina Blackout', price: 249, description: 'Cortina 3x2.8m', image_url: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?w=500' },
    { store: 'casa-e-lar', title: 'Vaso Cerâmica', price: 179, description: 'Vaso artesanal grande', image_url: 'https://images.unsplash.com/photo-1612196808214-b8e1d6145a8c?w=500' },
    // Sport Center
    { store: 'sport-center', title: 'Bicicleta MTB Aro 29', price: 2299, description: 'Mountain bike 21v', image_url: 'https://images.unsplash.com/photo-1576435728678-68d0fbf94e91?w=500' },
    { store: 'sport-center', title: 'Esteira Elétrica', price: 3999, description: 'Esteira dobrável 16km/h', image_url: 'https://images.unsplash.com/photo-1576678927484-cc907957088c?w=500' },
    { store: 'sport-center', title: 'Kit Halteres 40kg', price: 599, description: 'Halteres ajustáveis', image_url: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=500' },
    { store: 'sport-center', title: 'Tênis Corrida Asics', price: 799, description: 'Tênis running gel', image_url: 'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=500' },
    { store: 'sport-center', title: 'Bola Futebol Adidas', price: 299, description: 'Bola campo oficial', image_url: 'https://images.unsplash.com/photo-1614632537190-23e4146777db?w=500' },
    { store: 'sport-center', title: 'Raquete Tênis Wilson', price: 899, description: 'Raquete profissional', image_url: 'https://images.unsplash.com/photo-1617083934551-6c2ad3666e75?w=500' },
    { store: 'sport-center', title: 'Kit Yoga Completo', price: 349, description: 'Tapete, blocos, faixa', image_url: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=500' },
    { store: 'sport-center', title: 'Saco de Pancada', price: 799, description: 'Saco boxe 1.2m', image_url: 'https://images.unsplash.com/photo-1549719386-74dfcbf7dbed?w=500' },
    { store: 'sport-center', title: 'Patins Inline', price: 699, description: 'Patins profissional 80mm', image_url: 'https://images.unsplash.com/photo-1567013127542-490d757e6349?w=500' },
    { store: 'sport-center', title: 'Whey Protein 2kg', price: 299, description: 'Proteína concentrada', image_url: 'https://images.unsplash.com/photo-1593095948071-474c5cc2989d?w=500' },
    // Gourmet Express
    { store: 'gourmet-express', title: 'Kit Café Especial', price: 119.90, description: 'Cafés origem 3x250g', image_url: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=500' },
    { store: 'gourmet-express', title: 'Azeite Extra Virgem', price: 89.90, description: 'Azeite português 500ml', image_url: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=500' },
    { store: 'gourmet-express', title: 'Cesta Chocolates', price: 249, description: 'Box 24 chocolates belgas', image_url: 'https://images.unsplash.com/photo-1549007994-cb92caebd54b?w=500' },
    { store: 'gourmet-express', title: 'Vinho Malbec Reserva', price: 189, description: 'Vinho argentino 2019', image_url: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=500' },
    { store: 'gourmet-express', title: 'Kit Chá Premium', price: 129, description: 'Caixa 8 sabores', image_url: 'https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?w=500' },
    { store: 'gourmet-express', title: 'Queijo Parmesão 1kg', price: 159, description: 'Parmigiano 24 meses', image_url: 'https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?w=500' },
    { store: 'gourmet-express', title: 'Presunto Parma', price: 199, description: 'Prosciutto fatiado 200g', image_url: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=500' },
    { store: 'gourmet-express', title: 'Kit Massas', price: 89, description: 'Pack 6 massas italianas', image_url: 'https://images.unsplash.com/photo-1551462147-37885acc36f1?w=500' },
    { store: 'gourmet-express', title: 'Mel Orgânico 500g', price: 69.90, description: 'Mel puro silvestre', image_url: 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=500' },
    { store: 'gourmet-express', title: 'Kit Temperos', price: 149, description: 'Box 12 especiarias', image_url: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=500' },
];

async function seedProducts() {
    console.log('\n🌱 INSERINDO PRODUTOS (COM COLUNAS CORRETAS)\n');

    // Buscar lojas
    const { data: stores } = await supabase.from('stores').select('id, slug');
    const storeMap = new Map(stores?.map(s => [s.slug, s.id]) || []);

    let inserted = 0;
    let errors = 0;

    for (const p of allProducts) {
        const storeId = storeMap.get(p.store);
        if (!storeId) {
            console.log(`❌ Loja não encontrada: ${p.store}`);
            errors++;
            continue;
        }

        const productSlug = p.title.toLowerCase()
            .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
            .replace(/[^a-z0-9]+/g, '-');

        const { error } = await supabase.from('products').insert({
            id: uuidv4(),
            store_id: storeId,
            title: p.title,
            slug: productSlug,
            description: p.description,
            price: p.price,
            compare_at_price: Math.round(p.price * 1.2),
            cost_price: Math.round(p.price * 0.6),
            sku: `SKU-${Date.now().toString(36).toUpperCase()}`,
            barcode: null,
            stock_quantity: Math.floor(Math.random() * 50) + 10,
            weight_kg: 0.5,
            status: 'published',
            image_url: p.image_url,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
        });

        if (error) {
            console.log(`❌ Erro ${p.title}:`, error.message);
            errors++;
        } else {
            inserted++;
        }
    }

    console.log(`\n✅ Inseridos: ${inserted} produtos`);
    console.log(`❌ Erros: ${errors}`);

    // Verificar
    const { count } = await supabase.from('products').select('*', { count: 'exact', head: true });
    console.log(`\n📊 Total de produtos no banco: ${count}`);
}

seedProducts().catch(console.error);
