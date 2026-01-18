import { HeroBanner } from '@/components/marketplace/HeroBanner'
import { LiveStories } from '@/components/marketplace/LiveStories'
import { ProductCard } from '@/components/marketplace/ProductCard'
import { CartDrawer } from '@/components/CartDrawer'
import { supabase } from '@/lib/db'
import Link from 'next/link'
import Image from 'next/image'
import { Search, User, MapPin, ShoppingBag, Smartphone, Sofa, Dumbbell, BookOpen, Sparkles, Baby, Utensils } from 'lucide-react'
import { Button } from '@/components/ui/button'

// Category icons mapping
const categoryIcons: Record<string, React.ReactNode> = {
  'cat-1': <Smartphone className="w-6 h-6" />,
  'cat-2': <ShoppingBag className="w-6 h-6" />,
  'cat-3': <Sofa className="w-6 h-6" />,
  'cat-4': <Dumbbell className="w-6 h-6" />,
  'cat-5': <BookOpen className="w-6 h-6" />,
  'cat-6': <Sparkles className="w-6 h-6" />,
  'cat-7': <Baby className="w-6 h-6" />,
  'cat-8': <Utensils className="w-6 h-6" />,
}

// Server Component for Data Fetching
async function getData() {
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

  const { data: categories } = await supabase
    .from('categories')
    .select('*')
    .limit(8);

  return { activeLives, featuredProducts, categories: categories || [] }
}

export default async function Home() {
  const { activeLives, featuredProducts, categories } = await getData()

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header PekyShop - Cores da Marca (Menta) */}
      <header className="sticky top-0 z-50 shadow-lg">
        {/* Top Bar - Verde Menta da Marca */}
        <div className="bg-[#6DBBA0]">
          <div className="container mx-auto px-3 md:px-4">
            {/* Mobile Layout */}
            <div className="flex md:hidden items-center justify-between h-16 gap-3">
              {/* Logo Grande Mobile */}
              <Link href="/" className="shrink-0">
                <Image
                  src="/logo-pekyshop.png"
                  alt="PekyShop"
                  width={56}
                  height={56}
                  className="w-14 h-14"
                  priority
                />
              </Link>

              {/* Search Mobile */}
              <form action="/search" method="GET" className="flex-1">
                <div className="relative">
                  <input
                    type="text"
                    name="q"
                    placeholder="Buscar produtos..."
                    className="w-full pl-4 pr-10 py-2.5 rounded-full bg-white/95 text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-amber-400 text-sm shadow-md"
                  />
                  <button type="submit" className="absolute right-1 top-1 bottom-1 px-2.5 bg-[#3D7A5C] hover:bg-[#2D6A4C] rounded-full transition-colors">
                    <Search className="w-4 h-4 text-white" />
                  </button>
                </div>
              </form>

              {/* Actions Mobile */}
              <div className="flex items-center gap-0.5">
                <Link href="/login" className="p-2 text-white hover:bg-white/20 rounded-full transition-colors">
                  <User className="w-5 h-5" />
                </Link>
                <CartDrawer />
              </div>
            </div>

            {/* Desktop Layout */}
            <div className="hidden md:flex items-center justify-between h-20 gap-6">
              {/* Logo Grande Desktop */}
              <Link href="/" className="flex items-center gap-3 shrink-0">
                <Image
                  src="/logo-pekyshop.png"
                  alt="PekyShop"
                  width={72}
                  height={72}
                  className="w-[72px] h-[72px] drop-shadow-lg"
                  priority
                />
              </Link>

              {/* Location - Desktop */}
              <div className="hidden lg:flex items-center gap-1.5 text-white text-sm cursor-pointer hover:text-white/80 bg-white/10 px-3 py-2 rounded-lg">
                <MapPin className="w-4 h-4" />
                <span className="font-medium">Informe seu CEP</span>
              </div>

              {/* Search Bar - Central and Prominent */}
              <form action="/search" method="GET" className="flex-1 max-w-2xl">
                <div className="relative">
                  <input
                    type="text"
                    name="q"
                    placeholder="Buscar no PekyShop"
                    className="w-full pl-5 pr-14 py-3 rounded-full bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-amber-400 text-sm shadow-md"
                  />
                  <button type="submit" className="absolute right-1.5 top-1.5 bottom-1.5 px-4 bg-[#3D7A5C] hover:bg-[#2D6A4C] rounded-full transition-colors">
                    <Search className="w-5 h-5 text-white" />
                  </button>
                </div>
              </form>

              {/* Actions */}
              <div className="flex items-center gap-2">
                <Link href="/login" className="flex items-center gap-2 text-white hover:text-white/80 px-4 py-2.5 rounded-lg hover:bg-white/10 transition-colors">
                  <User className="w-5 h-5" />
                  <span className="text-sm font-medium">Entre ou<br />Cadastre-se</span>
                </Link>
                <CartDrawer />
              </div>
            </div>
          </div>
        </div>

        {/* Categories Menu Bar - Verde Escuro */}
        <div className="bg-[#3D7A5C]">
          <div className="container mx-auto px-3 md:px-4">
            <nav className="flex items-center gap-1 overflow-x-auto py-2.5 scrollbar-hide">
              <Link href="/categories" className="flex items-center gap-1.5 text-amber-300 font-semibold text-sm px-3 py-1.5 rounded-lg hover:bg-white/10 whitespace-nowrap transition-colors">
                <ShoppingBag className="w-4 h-4" />
                <span className="hidden sm:inline">Tem no PekyShop</span>
                <span className="sm:hidden">Categorias</span>
              </Link>
              {categories.slice(0, 7).map((cat: any) => (
                <Link
                  key={cat.id}
                  href={`/search?category=${cat.id}`}
                  className="text-white/90 text-sm px-3 py-1.5 rounded-lg hover:bg-white/10 hover:text-white whitespace-nowrap transition-colors"
                >
                  {cat.name}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 space-y-8">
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

        {/* 3. Categories - Estilo Magalu "Tem no Magalu" */}
        <section className="bg-white rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900">Tem no PekyShop</h2>
            <Link href="/categories" className="text-sm text-emerald-600 font-medium hover:underline">Ver todas</Link>
          </div>
          <div className="grid grid-cols-4 md:grid-cols-8 gap-3">
            {categories.map((cat: any) => (
              <Link key={cat.id} href={`/search?category=${cat.id}`} className="group flex flex-col items-center gap-2">
                <div className="w-14 h-14 md:w-16 md:h-16 rounded-full bg-gradient-to-br from-emerald-50 to-amber-50 border-2 border-transparent group-hover:border-emerald-400 shadow-sm flex items-center justify-center group-hover:shadow-md transition-all text-emerald-600 group-hover:text-emerald-700 group-hover:scale-105">
                  {categoryIcons[cat.id] || <ShoppingBag className="w-6 h-6" />}
                </div>
                <span className="text-xs font-medium text-gray-600 text-center group-hover:text-emerald-700 line-clamp-1">
                  {cat.name}
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* 4. Featured Products */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Ofertas do PekyShop</h2>
              <p className="text-sm text-gray-500">Os queridinhos do Centro-Oeste</p>
            </div>
            <Link href="/search" className="text-sm text-emerald-600 font-medium hover:underline">Ver todos</Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4">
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
        <section className="bg-gradient-to-br from-emerald-800 to-emerald-900 rounded-2xl p-8 md:p-12 relative overflow-hidden text-white flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="relative z-10 max-w-lg space-y-4 text-center md:text-left">
            <h3 className="text-2xl md:text-3xl font-bold">Venda no PekyShop</h3>
            <p className="text-emerald-100">Crie sua loja online em minutos e alcance milhares de clientes no Centro-Oeste. Painel completo e fácil de usar.</p>
            <Button className="bg-amber-400 text-emerald-900 hover:bg-amber-300 border-0 font-bold">
              Criar minha Loja
            </Button>
          </div>
          <div className="relative z-10 bg-white/10 p-4 rounded-xl backdrop-blur-sm border border-white/10">
            <div className="flex gap-8 text-center">
              <div>
                <div className="text-3xl font-bold text-amber-400">0%</div>
                <div className="text-xs text-emerald-200 uppercase tracking-wider">Setup</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-amber-400">24h</div>
                <div className="text-xs text-emerald-200 uppercase tracking-wider">Suporte</div>
              </div>
            </div>
          </div>
          <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-emerald-500/20 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
        </section>
      </main>

      <footer className="bg-emerald-900 py-12 mt-8">
        <div className="container mx-auto px-4 text-center">
          <Image
            src="/logo-pekyshop.png"
            alt="PekyShop"
            width={60}
            height={60}
            className="mx-auto mb-4"
          />
          <p className="text-amber-400 font-medium text-lg italic mb-2">"Conectando Histórias, Mudando Destinos"</p>
          <p className="text-emerald-300 text-sm">O Marketplace do Centro-Oeste</p>
          <p className="text-emerald-400 text-xs mt-4">&copy; 2024 PekyShop. Todos os direitos reservados.</p>
        </div>
      </footer>
    </div>
  )
}
