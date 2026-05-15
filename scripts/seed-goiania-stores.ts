import 'dotenv/config'
import { createClient } from '@supabase/supabase-js'
import bcrypt from 'bcryptjs'
import { v4 as uuidv4 } from 'uuid'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!
const supabase = createClient(supabaseUrl, supabaseKey)

const SELLER_PASSWORD = 'Seller@2024!'
const MODA_CATEGORY = 'Moda'

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

const stores = [
  {
    sellerEmail: 'paraelas@loja.pekyshop.store',
    sellerName: 'Para Elas Closet',
    storeName: 'Para Elas Closet',
    storeSlug: 'para-elas-closet',
    description: 'Moda cristã e evangélica feminina com amor e propósito. +173k seguidoras. Goiânia-GO.',
    banner_url: '/lojas/para-elas-closet/banner.jpg',
    phone: '',
    address: { street: 'Goiânia', city: 'Goiânia', state: 'GO', country: 'Brasil' },
    products: [
      {
        title: 'Vestido Floral Midi Preto e Rosa',
        short_description: 'Vestido midi estampado floral preto e rosa, moda evangélica.',
        description: 'Vestido midi com estampa floral em tons de preto e rosa. Peça elegante e versátil da coleção de lançamento da Para Elas Closet. Ideal para diversas ocasiões, do dia a dia a eventos especiais. Tecido de alta qualidade com caimento impecável.',
        price: 179.9,
        compare_at_price: 219.9,
        stock_quantity: 25,
        image_url: '/lojas/para-elas-closet/vestido-floral-preto.jpg',
      },
      {
        title: 'Vestido Floral Midi Branco e Rosa',
        short_description: 'Vestido midi floral branco com detalhes em rosa, moda cristã feminina.',
        description: 'Vestido midi delicado em estampa floral branco e rosa. Parte do lançamento duo da Para Elas Closet, perfeito para quem busca elegância com propósito. Tecido leve e confortável para o uso diário.',
        price: 179.9,
        compare_at_price: 219.9,
        stock_quantity: 20,
        image_url: '/lojas/para-elas-closet/vestido-floral-branco.jpg',
      },
      {
        title: 'Vestido Azul Floral Creme Longo Plus Size',
        short_description: 'Vestido longo floral azul e creme, plus size, moda evangélica.',
        description: 'Vestido longo em estampa floral azul e creme, modelagem plus size. Peça exclusiva da Para Elas Closet que valoriza todos os corpos com elegância e feminilidade. Tecido fluido com caimento perfeito.',
        price: 219.9,
        compare_at_price: 269.9,
        stock_quantity: 15,
        image_url: '/lojas/para-elas-closet/vestido-floral-azul.jpg',
      },
    ],
  },
  {
    sellerEmail: 'veridico@loja.pekyshop.store',
    sellerName: 'Verídico Moda Evangélica',
    storeName: 'Verídico',
    storeSlug: 'veridico',
    description: 'Fábrica de moda evangélica feminina no atacado. Distribuição para revendedoras em todo Brasil. Goiânia-GO.',
    banner_url: '/lojas/veridico/conjunto-floral.jpg',
    phone: '',
    address: { street: 'Goiânia', city: 'Goiânia', state: 'GO', country: 'Brasil' },
    products: [
      {
        title: 'Vestido Duo Lançamento Rosa e Azul Royal',
        short_description: 'Dupla de vestidos lançamento nas cores rosa e azul royal, moda evangélica.',
        description: 'Lançamento Verídico: dupla de vestidos em rosa e azul royal. Peças produzidas na própria fábrica com tecido de qualidade premium. Ideais para revendedoras que buscam produtos de alto giro. Disponível no atacado.',
        price: 149.9,
        compare_at_price: 189.9,
        stock_quantity: 40,
        image_url: '/lojas/veridico/conjunto-floral.jpg',
      },
      {
        title: 'Vestido Jéssica Azul Royal Tecido Lese',
        short_description: 'Vestido Jéssica azul royal em tecido Lese, moda evangélica feminina.',
        description: 'Vestido Jéssica da Verídico em azul royal com o sofisticado tecido Lese. Modelagem exclusiva com caimento elegante, perfeito para a mulher evangélica moderna. Produção própria com acabamento impecável.',
        price: 149.9,
        stock_quantity: 30,
        image_url: '/lojas/veridico/vestido-jessica-azul.jpg',
      },
      {
        title: 'Vestido Preto com Bordado Floral Lançamento Live',
        short_description: 'Vestido preto com bordado floral, lançamento exclusivo de live.',
        description: 'Vestido preto elegante com bordado floral em destaque, lançado em live exclusiva da Verídico. Produção própria de fábrica. Disponível para revendedoras no atacado. Peça de alto impacto visual.',
        price: 139.9,
        compare_at_price: 179.9,
        stock_quantity: 35,
        image_url: '/lojas/veridico/vestido-preto.png',
      },
    ],
  },
  {
    sellerEmail: 'larissa@loja.pekyshop.store',
    sellerName: 'Larissa Jeans Wear',
    storeName: 'Larissa',
    storeSlug: 'larissa',
    description: 'Há mais de 20 anos vestindo com propósito. Atacado e varejo. Av. Bernardo Sayão, 949 — Goiânia-GO.',
    banner_url: '/lojas/larissa/conjunto-branco.jpg',
    phone: '',
    address: {
      street: 'Avenida Bernardo Sayão',
      number: '949',
      neighborhood: 'Centro Oeste',
      city: 'Goiânia',
      state: 'GO',
      zipcode: '74550-020',
      country: 'Brasil',
    },
    products: [
      {
        title: 'Conjunto Linhas de Afeto — T-Shirt e Saia Midi Linho',
        short_description: 'T-shirt branca + saia midi linho off-white com laço, Coleção Linhas de Afeto.',
        description: 'Conjunto especial Coleção Linhas de Afeto da Larissa. T-shirt branca clássica combinada com saia midi em linho off-white com cintura marcada e laço delicado. Perfeito para o Dia das Mães e ocasiões especiais. Tecido de alta qualidade.',
        price: 199.9,
        compare_at_price: 249.9,
        stock_quantity: 20,
        image_url: '/lojas/larissa/conjunto-branco.jpg',
      },
      {
        title: 'Saia Midi Floral Escuro com Estampa Floral Rosa',
        short_description: 'Saia midi preta com estampa floral rosa, moda cristã feminina.',
        description: 'Saia midi com fundo preto e estampa floral em tons de rosa e terroso. Linda estampa exclusiva da Larissa, combinada com blusa bege para um look completo e elegante. Tecido fluido com caimento impecável.',
        price: 159.9,
        stock_quantity: 22,
        image_url: '/lojas/larissa/look-saia-floral.png',
      },
      {
        title: 'Vestido Maxi Mídi Jeans Coleção Renovo',
        short_description: 'Vestido maxi mídi jeans azul escuro, manga bufante, Coleção Renovo.',
        description: 'Da Coleção Renovo da Larissa: vestido maxi mídi em jeans azul escuro com manga bufante e decote V. Tecido leve e fluido com caimento lindo no corpo. Cada detalhe torna essa peça ainda mais elegante e feminina. Disponível em atacado e varejo.',
        price: 249.9,
        compare_at_price: 299.9,
        stock_quantity: 18,
        image_url: '/lojas/larissa/vestido-jeans.jpg',
      },
    ],
  },
  {
    sellerEmail: 'agapman@loja.pekyshop.store',
    sellerName: 'Agapman Moda Masculina',
    storeName: 'Agapman',
    storeSlug: 'agapman',
    description: 'Moda masculina com estilo há 25 anos. Calças com caimento perfeito, blazers e ternos. R. 44, 578 — Goiânia-GO.',
    banner_url: '/lojas/agapman/blazer-casual.jpg',
    phone: '556298631996',
    address: {
      street: 'Rua 44',
      number: '578',
      neighborhood: 'Setor Norte Ferroviário',
      city: 'Goiânia',
      state: 'GO',
      zipcode: '74063-300',
      country: 'Brasil',
    },
    products: [
      {
        title: 'Look Blazer Sport Fino + Calça Social',
        short_description: 'Blazer sport fino preto + calça social bege, do trabalho ao happy hour.',
        description: 'Look completo Agapman: blazer sport fino preto com camisa branca e calça social bege de caimento perfeito. Para quem gosta de chegar chegando, sem exagero, só com estilo. Do trabalho ao happy hour, o visual certo faz toda a diferença.',
        price: 399.9,
        compare_at_price: 499.9,
        stock_quantity: 12,
        image_url: '/lojas/agapman/blazer-casual.jpg',
      },
      {
        title: 'Terno Premium 3 Peças com Colete Lilás',
        short_description: 'Terno 3 peças lilás em poly viscose super premium com colete.',
        description: 'Terno Agapman 3 peças em poly viscose linha super premium na cor lilás. Com colete incluso, perfeito para quem busca elegância, conforto e estilo em cada detalhe. Tecido de alta performance com acabamento de alfaiataria fina.',
        price: 899.9,
        compare_at_price: 1099.9,
        stock_quantity: 8,
        image_url: '/lojas/agapman/terno-lilas.jpg',
      },
      {
        title: 'Terno Príncipe de Gales Slim Fit',
        short_description: 'Terno quadriculado Príncipe de Gales em poly viscose premium, modelagem slim.',
        description: 'Terno Agapman no clássico padrão Príncipe de Gales em poly viscose premium. Modelagem slim fit que entrega sofisticação, conforto e presença. Para o homem moderno que sabe exatamente o que quer vestir.',
        price: 799.9,
        compare_at_price: 999.9,
        stock_quantity: 10,
        image_url: '/lojas/agapman/terno-xadrez.jpg',
      },
    ],
  },
  {
    sellerEmail: 'marcadafe@loja.pekyshop.store',
    sellerName: 'Marca da Fé',
    storeName: 'Marca da Fé',
    storeSlug: 'marca-da-fe',
    description: 'Especialista em blusas femininas há mais de 12 anos. Atacado para revendedoras. Rua 44, Setor Norte Ferroviário — Goiânia-GO.',
    banner_url: '/lojas/marca-da-fe/blusa-branca.jpg',
    phone: '5562935003664',
    address: {
      street: 'Rua 44',
      neighborhood: 'Setor Norte Ferroviário',
      city: 'Goiânia',
      state: 'GO',
      country: 'Brasil',
    },
    products: [
      {
        title: 'Blusa Branca Viscolycra Tamanho G',
        short_description: 'Blusa branca em viscolycra, leve, macia e com caimento impecável, tamanho G.',
        description: 'Elegância atemporal que conquista clientes! Blusa branca tamanho G confeccionada em viscolycra que une conforto, versatilidade e estilo em uma única peça. Tecido leve, macio e com caimento impecável. Ideal para atacado e revenda.',
        price: 69.9,
        cost_price: 35.0,
        stock_quantity: 60,
        image_url: '/lojas/marca-da-fe/blusa-branca.jpg',
      },
      {
        title: 'Blusa de Brilho com Manga — 5 Cores',
        short_description: 'Blusa de brilho metálica com manga, disponível em 5 cores, P ao GG.',
        description: 'A blusa que vai bombar suas vendas! Disponível em 5 cores incríveis com acabamento metálico deslumbrante. Modelagem impecável do P ao GG. Brilho e glamour para suas clientes arrasarem. Disponível no atacado a partir de 10 peças.',
        price: 89.9,
        cost_price: 45.0,
        stock_quantity: 50,
        image_url: '/lojas/marca-da-fe/blusa-brilho-dourada.jpg',
      },
      {
        title: 'Blusa Guipir Borboleta Azul Marinho Plus Size',
        short_description: 'Blusa azul marinho com bordado borboleta em guipir com brilho, plus size.',
        description: 'Prepare-se para se apaixonar pela nossa coleção de blusas em guipir com brilho! Blusa azul marinho com bordado delicado de borboleta em guipir sofisticado. Modelagem plus size confortável.',
        price: 99.9,
        cost_price: 50.0,
        stock_quantity: 45,
        image_url: '/lojas/marca-da-fe/blusa-bordada.png',
      },
    ],
  },
]

async function getOrCreateCategory(): Promise<string> {
  const { data: existing } = await supabase
    .from('categories')
    .select('id')
    .eq('name', MODA_CATEGORY)
    .single()

  if (existing) return existing.id

  const id = uuidv4()
  await supabase.from('categories').insert({
    id,
    name: MODA_CATEGORY,
    slug: 'moda',
    description: 'Roupas, calçados e acessórios',
    is_active: true,
    display_order: 2,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  })
  console.log('  ✅ Categoria Moda criada')
  return id
}

async function seedGoianiaStores() {
  console.log('\n🌱 SEED — LOJAS GOIÂNIA\n' + '='.repeat(60))

  const passwordHash = bcrypt.hashSync(SELLER_PASSWORD, 10)
  const categoryId = await getOrCreateCategory()

  for (const store of stores) {
    console.log(`\n🏪 ${store.storeName}`)

    // Seller
    const { data: existingSeller } = await supabase
      .from('users')
      .select('id')
      .eq('email', store.sellerEmail)
      .single()

    let sellerId: string
    if (existingSeller) {
      sellerId = existingSeller.id
      console.log(`  ⏭  Seller existe: ${store.sellerEmail}`)
    } else {
      sellerId = uuidv4()
      const { error } = await supabase.from('users').insert({
        id: sellerId,
        email: store.sellerEmail,
        password: passwordHash,
        role: 'seller',
        full_name: store.sellerName,
        phone: store.phone || null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      if (error) { console.error('  ❌ Erro seller:', error.message); continue }
      console.log(`  ✅ Seller criado: ${store.sellerEmail}`)
    }

    // Store
    const { data: existingStore } = await supabase
      .from('stores')
      .select('id, banner_url')
      .eq('slug', store.storeSlug)
      .single()

    let storeId: string
    if (existingStore) {
      storeId = existingStore.id
      // Sempre atualiza banner para garantir imagem correta
      await supabase
        .from('stores')
        .update({ banner_url: (store as any).banner_url, updated_at: new Date().toISOString() })
        .eq('id', storeId)
      console.log(`  🖼  Banner atualizado: ${store.storeName}`)
    } else {
      storeId = uuidv4()
      const { error } = await supabase.from('stores').insert({
        id: storeId,
        owner_id: sellerId,
        name: store.storeName,
        slug: store.storeSlug,
        description: store.description,
        email: store.sellerEmail,
        phone: store.phone || null,
        address_street: store.address.street || null,
        address_number: (store.address as any).number || null,
        address_neighborhood: (store.address as any).neighborhood || null,
        address_city: store.address.city,
        address_state: store.address.state,
        address_zipcode: (store.address as any).zipcode || null,
        address_country: store.address.country,
        banner_url: (store as any).banner_url || null,
        status: 'active',
        rating: 0,
        total_reviews: 0,
        total_sales: 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      if (error) { console.error('  ❌ Erro loja:', error.message); continue }
      console.log(`  ✅ Loja criada: ${store.storeName}`)
    }

    // Products — upsert: cria se não existe, atualiza image_url se já existe
    for (const product of store.products) {
      const { data: existing } = await supabase
        .from('products')
        .select('id, image_url')
        .eq('store_id', storeId)
        .eq('title', product.title)
        .single()

      if (existing) {
        // Sempre atualiza image_url para garantir imagem correta
        await supabase
          .from('products')
          .update({ image_url: product.image_url, updated_at: new Date().toISOString() })
          .eq('id', existing.id)
        console.log(`  🖼  Imagem atualizada: ${product.title}`)
        continue
      }

      const { error } = await supabase.from('products').insert({
        id: uuidv4(),
        store_id: storeId,
        category_id: categoryId,
        title: product.title,
        slug: slugify(product.title),
        description: product.description,
        short_description: product.short_description,
        price: product.price,
        compare_at_price: (product as any).compare_at_price || null,
        cost_price: (product as any).cost_price || null,
        stock_quantity: product.stock_quantity,
        image_url: product.image_url,
        track_inventory: 1,
        allow_backorder: 0,
        status: 'published',
        is_featured: 0,
        views: 0,
        sales: 0,
        rating: 0,
        total_reviews: 0,
        published_at: new Date().toISOString(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })

      if (error) {
        console.error(`  ❌ Erro produto "${product.title}":`, error.message)
      } else {
        console.log(`  ✅ Produto: ${product.title}`)
      }
    }
  }

  console.log('\n' + '='.repeat(60))
  console.log('\n🎉 SEED CONCLUÍDO!\n')
  console.log('📋 CREDENCIAIS DAS LOJAS:')
  console.log(`Senha padrão: ${SELLER_PASSWORD}`)
  for (const s of stores) {
    console.log(`  🏪 ${s.storeName} → ${s.sellerEmail} → ${s.storeSlug}.pekyshop.store`)
  }
  console.log('='.repeat(60))
}

seedGoianiaStores().catch(console.error)
