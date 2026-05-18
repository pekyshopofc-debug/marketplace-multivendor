import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';
import { v4 as uuidv4 } from 'uuid';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabase = createClient(supabaseUrl, supabaseKey);

// Produtos por categoria com imagens da internet
const productsData = {
    'techstore-brasil': [
        { name: 'iPhone 15 Pro Max 256GB', price: 8999.00, description: 'Smartphone Apple com chip A17 Pro, tela Super Retina XDR 6.7"', image: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=500' },
        { name: 'Samsung Galaxy S24 Ultra', price: 7499.00, description: 'Smartphone Samsung 5G com S Pen, 256GB', image: 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=500' },
        { name: 'MacBook Air M3 13"', price: 12999.00, description: 'Notebook Apple M3, 8GB RAM, 256GB SSD', image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500' },
        { name: 'AirPods Pro 2ª Geração', price: 1899.00, description: 'Fone Bluetooth Apple com cancelamento de ruído ativo', image: 'https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?w=500' },
        { name: 'Apple Watch Series 9', price: 4299.00, description: 'Smartwatch Apple GPS + Cellular 45mm', image: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=500' },
        { name: 'iPad Pro 11" M4', price: 9999.00, description: 'Tablet Apple com chip M4, 256GB, Wi-Fi', image: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=500' },
        { name: 'Sony WH-1000XM5', price: 2299.00, description: 'Fone over-ear premium com noise cancelling', image: 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=500' },
        { name: 'Nintendo Switch OLED', price: 2499.00, description: 'Console Nintendo com tela OLED 7"', image: 'https://images.unsplash.com/photo-1578303512597-81e6cc155b3e?w=500' },
        { name: 'Câmera Sony Alpha A7 IV', price: 15999.00, description: 'Câmera mirrorless full-frame 33MP', image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=500' },
        { name: 'Monitor LG UltraWide 34"', price: 3299.00, description: 'Monitor curvo 34" QHD 144Hz', image: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=500' },
    ],
    'fashion-store': [
        { name: 'Vestido Midi Floral', price: 189.90, description: 'Vestido midi estampado 100% viscose', image: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=500' },
        { name: 'Tênis Nike Air Max 90', price: 699.90, description: 'Tênis casual masculino/feminino', image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500' },
        { name: 'Bolsa Tote Couro', price: 449.90, description: 'Bolsa grande couro legítimo', image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=500' },
        { name: 'Jaqueta Couro Perfecto', price: 599.90, description: 'Jaqueta biker couro sintético', image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=500' },
        { name: 'Óculos Ray-Ban Aviador', price: 599.00, description: 'Óculos de sol clássico aviador', image: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=500' },
        { name: 'Relógio Fossil Automático', price: 1299.00, description: 'Relógio masculino automático', image: 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=500' },
        { name: 'Camisa Linho Premium', price: 229.90, description: 'Camisa social 100% linho', image: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=500' },
        { name: 'Calça Jeans Skinny', price: 179.90, description: 'Calça jeans feminina alta', image: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=500' },
        { name: 'Mochila Couro Vintage', price: 349.90, description: 'Mochila couro estilo retrô', image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500' },
        { name: 'Cinto Couro Artesanal', price: 159.90, description: 'Cinto couro legítimo feito à mão', image: 'https://images.unsplash.com/photo-1624222247344-550fb60583dc?w=500' },
    ],
    'casa-e-lar': [
        { name: 'Sofá 3 Lugares Retrátil', price: 2499.00, description: 'Sofá retrátil e reclinável tecido suede', image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=500' },
        { name: 'Mesa de Jantar 6 Lugares', price: 1899.00, description: 'Mesa madeira maciça com 6 cadeiras', image: 'https://images.unsplash.com/photo-1617806118233-18e1de247200?w=500' },
        { name: 'Luminária Pendente Industrial', price: 289.00, description: 'Luminária pendente estilo industrial', image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=500' },
        { name: 'Tapete Shaggy 2x3m', price: 699.00, description: 'Tapete felpudo alto padrão', image: 'https://images.unsplash.com/photo-1600166898405-da9535204843?w=500' },
        { name: 'Espelho Decorativo Grande', price: 449.00, description: 'Espelho retangular moldura dourada', image: 'https://images.unsplash.com/photo-1618220179428-22790b461013?w=500' },
        { name: 'Jogo de Cama King 400 Fios', price: 399.00, description: 'Jogo completo algodão egípcio', image: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=500' },
        { name: 'Poltrona Charles Eames', price: 1299.00, description: 'Poltrona design clássico com ottoman', image: 'https://images.unsplash.com/photo-1506439773649-6e0eb8cfb237?w=500' },
        { name: 'Quadro Decorativo Abstrato', price: 199.00, description: 'Quadro 100x70cm moldura preta', image: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=500' },
        { name: 'Cortina Blackout', price: 249.00, description: 'Cortina blackout 3x2.8m', image: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?w=500' },
        { name: 'Vaso Decorativo Cerâmica', price: 179.00, description: 'Vaso grande cerâmica artesanal', image: 'https://images.unsplash.com/photo-1612196808214-b8e1d6145a8c?w=500' },
    ],
    'sport-center': [
        { name: 'Bicicleta MTB Shimano 21v', price: 2299.00, description: 'Mountain bike aro 29 alumínio', image: 'https://images.unsplash.com/photo-1576435728678-68d0fbf94e91?w=500' },
        { name: 'Esteira Elétrica Premium', price: 3999.00, description: 'Esteira dobrável até 16km/h', image: 'https://images.unsplash.com/photo-1576678927484-cc907957088c?w=500' },
        { name: 'Kit Halteres 40kg', price: 599.00, description: 'Par de halteres ajustáveis', image: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=500' },
        { name: 'Tênis de Corrida Asics', price: 799.00, description: 'Tênis running gel-nimbus', image: 'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=500' },
        { name: 'Bola de Futebol Adidas', price: 299.00, description: 'Bola oficial campo FIFA', image: 'https://images.unsplash.com/photo-1614632537190-23e4146777db?w=500' },
        { name: 'Raquete de Tênis Wilson', price: 899.00, description: 'Raquete profissional grafite', image: 'https://images.unsplash.com/photo-1617083934551-6c2ad3666e75?w=500' },
        { name: 'Kit Yoga Completo', price: 349.00, description: 'Tapete, blocos e faixa elástica', image: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=500' },
        { name: 'Saco de Pancada Everlast', price: 799.00, description: 'Saco boxe profissional 1.2m', image: 'https://images.unsplash.com/photo-1549719386-74dfcbf7dbed?w=500' },
        { name: 'Patins Inline Profissional', price: 699.00, description: 'Patins inline rodas 80mm', image: 'https://images.unsplash.com/photo-1567013127542-490d757e6349?w=500' },
        { name: 'Whey Protein 2kg', price: 299.00, description: 'Proteína whey concentrada', image: 'https://images.unsplash.com/photo-1593095948071-474c5cc2989d?w=500' },
    ],
    'gourmet-express': [
        { name: 'Kit Café Especial 3x250g', price: 119.90, description: 'Cafés especiais de origem', image: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=500' },
        { name: 'Azeite Extra Virgem 500ml', price: 89.90, description: 'Azeite português premium', image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=500' },
        { name: 'Cesta Chocolates Belgas', price: 249.00, description: 'Box 24 chocolates artesanais', image: 'https://images.unsplash.com/photo-1549007994-cb92caebd54b?w=500' },
        { name: 'Vinho Tinto Reserva', price: 189.00, description: 'Vinho argentino Malbec 2019', image: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=500' },
        { name: 'Kit Chá Premium 48un', price: 129.00, description: 'Caixa 8 sabores importados', image: 'https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?w=500' },
        { name: 'Queijo Parmesão 1kg', price: 159.00, description: 'Parmigiano Reggiano 24 meses', image: 'https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?w=500' },
        { name: 'Presunto Parma Fatiado', price: 199.00, description: 'Prosciutto di Parma 200g', image: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=500' },
        { name: 'Kit Massas Artesanais', price: 89.00, description: 'Pack 6 tipos massa italiana', image: 'https://images.unsplash.com/photo-1551462147-37885acc36f1?w=500' },
        { name: 'Mel Orgânico 500g', price: 69.90, description: 'Mel puro de abelhas silvestres', image: 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=500' },
        { name: 'Kit Temperos Gourmet', price: 149.00, description: 'Box 12 especiarias premium', image: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=500' },
    ]
};

async function addMoreProducts() {
    console.log('\n📦 ADICIONANDO MAIS PRODUTOS COM IMAGENS\n');
    console.log('='.repeat(60));

    let totalAdded = 0;

    for (const [storeSlug, products] of Object.entries(productsData)) {
        // Buscar a loja
        const { data: store } = await supabase
            .from('stores')
            .select('id, name')
            .eq('slug', storeSlug)
            .single();

        if (!store) {
            console.log(`❌ Loja não encontrada: ${storeSlug}`);
            continue;
        }

        console.log(`\n🏪 ${store.name}`);
        let addedCount = 0;

        for (const product of products) {
            // Verificar se produto já existe
            const { data: existing } = await supabase
                .from('products')
                .select('id')
                .eq('name', product.name)
                .eq('store_id', store.id)
                .single();

            if (existing) {
                // Atualizar imagem se produto existe
                await supabase
                    .from('products')
                    .update({ image: product.image })
                    .eq('id', existing.id);
                console.log(`   🔄 Atualizado: ${product.name}`);
            } else {
                // Criar novo produto
                const slug = product.name.toLowerCase()
                    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
                    .replace(/[^a-z0-9]+/g, '-')
                    .replace(/^-|-$/g, '');

                await supabase.from('products').insert({
                    id: uuidv4(),
                    store_id: store.id,
                    name: product.name,
                    slug: slug,
                    description: product.description,
                    price: product.price,
                    image: product.image,
                    stock: Math.floor(Math.random() * 50) + 10,
                    status: 'active',
                    created_at: new Date().toISOString(),
                    updated_at: new Date().toISOString()
                });
                addedCount++;
                console.log(`   ✅ Adicionado: ${product.name}`);
            }
        }

        totalAdded += addedCount;
        console.log(`   📊 ${addedCount} novos produtos adicionados`);
    }

    console.log('\n' + '='.repeat(60));
    console.log(`\n🎉 Total: ${totalAdded} novos produtos adicionados!`);
    console.log('   Todos os produtos agora têm imagens da internet.\n');
}

addMoreProducts().catch(console.error);
