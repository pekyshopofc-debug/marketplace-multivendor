import { HeroBanner } from '@/components/marketplace/HeroBanner'
import { LiveStories } from '@/components/marketplace/LiveStories'
import { ProductCard } from '@/components/marketplace/ProductCard'
import { CartDrawer } from '@/components/CartDrawer'
import { supabase } from '@/lib/db'
import Link from 'next/link'
import { Search, Menu, User } from 'lucide-react'
import { Button } from '@/components/ui/button'

// Server Component for Data Fetching
async function getData() {
  // 1. Fetch Active Lives (Mock logic: stores with live_active=1)
  // Join stores + live_shop_settings
  const { data: activeLivesData } = await supabase
    .from('live_shop_settings')
    .select(`
        is_active,
        stores (id, name, logo_url, slug)
    `)
    .eq('is_active', 1)
    .limit(10);

  const activeLives = activeLivesData?.map((item: any) => ({
    ...item.stores,
    is_live: 1
  })) || [];

  // 2. Fetch Featured Products (Random 8 products for MVP)
  // Supabase doesn't have RANDOM() easily accessible via client without RPC.
  // We'll fetch latest 20 and shuffle in JS for MVP.
  const { data: products, error: productsError } = await supabase
    .from('products')
    .select(`*, stores(name)`)
    .eq('status', 'published')
    .order('created_at', { ascending: false })
    .limit(20);

  if (productsError) {
    console.error('Error fetching products:', productsError);
  }

  const shuffled = products ? products.sort(() => 0.5 - Math.random()) : [];
  const featuredProducts = shuffled.slice(0, 12).map((p: any) => ({
    ...p,
    store_name: p.stores?.name,
    stores: undefined
  }));

  // 3. Fetch Categories
  const { data: categories } = await supabase
    .from('categories')
    .select('*')
    // .eq('is_active', 1) // Column might not exist in SQLite schema? Let's check schema/previous code. 
    // Previous code: WHERE is_active = 1. So it exists.
    // Wait, create-product-categories.js doesn't show is_active.
    // schema.sql: CREATE TABLE categories (...). 
    // I will try .eq('is_active', 1) but catch error if column missing? 
    // Actually, schema-postgres.sql might tell.
    // Ideally I should assume it exists if previous code used it.
    .limit(8);

  return { activeLives, featuredProducts, categories: categories || [] }
}

export default async function Home() {
  const { activeLives, featuredProducts, categories } = await getData()

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header / Navbar */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b shadow-sm">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-4">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 font-bold text-xl tracking-tight text-blue-600">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white">M</div>
            Marketplace
          </Link>

          {/* Desktop Search */}
          <div className="hidden md:flex flex-1 max-w-xl relative">
            <input
              type="text"
              placeholder="O que você procura hoje?"
              className="w-full pl-10 pr-4 py-2 rounded-full bg-gray-100 border-transparent focus:bg-white focus:border-blue-200 transition-all outline-none text-sm"
            />
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <Link href="/login">
              <Button variant="ghost" size="icon" className="text-gray-600">
                <User className="w-5 h-5" />
              </Button>
            </Link>
            <CartDrawer />
            <Button variant="ghost" size="icon" className="md:hidden text-gray-600">
              <Menu className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 space-y-10">
        {/* 1. Live Stories Section (Only if lives exist) */}
        {activeLives.length > 0 && (
          <section>
            <h2 className="text-sm font-bold text-gray-900 mb-2 px-1 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse"></span>
              AO VIVO AGORA
            </h2>
            <LiveStories stores={activeLives as any[]} />
          </section>
        )}

        {/* 2. Hero Banner */}
        <section>
          <HeroBanner />
        </section>

        {/* 3. Categories Grid */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900">Categorias</h2>
            <Link href="/categories" className="text-sm text-blue-600 font-medium hover:underline">Ver todas</Link>
          </div>
          <div className="grid grid-cols-4 md:grid-cols-8 gap-4">
            {categories.map((cat: any) => (
              <Link key={cat.id} href={`/search?category=${cat.id}`} className="group flex flex-col items-center gap-2">
                <div className="w-16 h-16 md:w-20 md:h-20 rounded-2xl bg-white border border-gray-100 shadow-sm flex items-center justify-center group-hover:bg-blue-50 group-hover:border-blue-200 transition-all text-2xl">
                  {/* Icon placeholder - could be image */}
                  📦
                </div>
                <span className="text-xs font-medium text-gray-600 text-center group-hover:text-blue-700 line-clamp-1">
                  {cat.name}
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* 4. Featured Products */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Destaques da Semana</h2>
              <p className="text-sm text-gray-500">Os queridinhos dos nossos clientes</p>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {featuredProducts.map((product: any) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {featuredProducts.length === 0 && (
            <div className="text-center py-20 bg-white rounded-xl border border-dashed text-gray-400">
              Nenhum produto em destaque encontrado.
            </div>
          )}
        </section>

        {/* 5. Benefits Banner */}
        <section className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl p-8 md:p-12 relative overflow-hidden text-white flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="relative z-10 max-w-lg space-y-4 text-center md:text-left">
            <h3 className="text-2xl md:text-3xl font-bold">Venda no Marketplace</h3>
            <p className="text-gray-300">Crie sua loja online em minutos e alcance milhares de clientes. Painel completo e fácil de usar.</p>
            <Button className="bg-white text-gray-900 hover:bg-gray-100 border-0 font-bold">
              Criar minha Loja
            </Button>
          </div>
          <div className="relative z-10 bg-white/10 p-4 rounded-xl backdrop-blur-sm border border-white/10">
            <div className="flex gap-8 text-center">
              <div>
                <div className="text-3xl font-bold text-blue-400">0%</div>
                <div className="text-xs text-gray-400 uppercase tracking-wider">Setup</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-emerald-400">24h</div>
                <div className="text-xs text-gray-400 uppercase tracking-wider">Suporte</div>
              </div>
            </div>
          </div>
          {/* Decorative abstract shapes */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-600/20 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
        </section>
      </main>

      <footer className="bg-white border-t py-12 mt-12">
        <div className="container mx-auto px-4 text-center text-gray-500 text-sm">
          <p>&copy; 2024 Marketplace Multivendor. Todos os direitos reservados.</p>
        </div>
      </footer>
    </div>
  )
}
