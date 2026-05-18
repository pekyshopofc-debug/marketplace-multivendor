import { DesktopNavbar } from '@/components/marketplace/DesktopNavbar'
import { Hero } from '@/components/marketplace/Hero'
import { DynamicHomeSections } from '@/components/marketplace/DynamicHomeSections'
import { FlashOffersSection } from '@/components/marketplace/FlashOffersSection'
import { CategoriesRow } from '@/components/marketplace/CategoriesRow'
import { FeaturedStores } from '@/components/marketplace/FeaturedStores'
import { PromoBanner } from '@/components/marketplace/PromoBanner'
import { SectionProductRow } from '@/components/marketplace/SectionProductRow'
import { supabase } from '@/lib/db'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

async function getData() {
  const [
    { data: activeLivesData },
    { data: products },
    { data: categories },
    { data: flashOffers },
    { data: stores },
  ] = await Promise.all([
    supabase
      .from('live_shop_settings')
      .select('is_active, stores!inner(id, name, logo_url, slug, status)')
      .eq('is_active', 1)
      .eq('stores.status', 'active')
      .limit(10),

    supabase
      .from('products')
      .select('*, stores!inner(name, status)')
      .eq('status', 'published')
      .eq('stores.status', 'active')
      .order('created_at', { ascending: false })
      .limit(24),

    supabase
      .from('categories')
      .select('*')
      .eq('is_active', true)
      .order('display_order', { ascending: true })
      .limit(8),

    supabase
      .from('products')
      .select('*, stores!inner(name, id, status)')
      .eq('is_flash_sale_active', true)
      .eq('stores.status', 'active')
      .gt('flash_sale_end_at', new Date().toISOString())
      .limit(10),

    supabase
      .from('stores')
      .select('id, name, slug, description, logo_url, banner_url, address_city, address_state, total_sales')
      .eq('status', 'active')
      .order('total_sales', { ascending: false })
      .limit(10),
  ])

  const activeLives =
    activeLivesData?.map((item: any) => ({ ...item.stores, is_live: 1 })) ?? []

  const shuffled = products ? [...products].sort(() => 0.5 - Math.random()) : []
  const featuredProducts = shuffled.slice(0, 12).map((p: any) => ({
    ...p,
    store_name: p.stores?.name,
    stores: undefined,
  }))

  return {
    activeLives,
    featuredProducts,
    categories: categories ?? [],
    flashOffers: flashOffers ?? [],
    stores: stores ?? [],
  }
}

export default async function Home() {
  const { featuredProducts, categories, flashOffers, stores } = await getData()

  return (
    <div className="min-h-screen bg-[#F3F4F6] pb-24">

      {/* Promo strip */}
      <PromoBanner />

      {/* Navbar */}
      <DesktopNavbar categories={categories} />

      {/* Hero full-bleed — own background */}
      <div className="bg-white pb-2">
        <div className="container mx-auto px-3 md:px-6 pt-3">
          <Hero />
        </div>
      </div>

      <main className="container mx-auto px-3 md:px-6 space-y-4 mt-4">

        {/* Categories — card style */}
        <CategoriesRow categories={categories} />

        {/* Flash Offers */}
        {flashOffers.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <FlashOffersSection products={flashOffers} />
          </div>
        )}

        {/* Produtos em Destaque */}
        {featuredProducts.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 px-2 py-4 md:px-4">
            <SectionProductRow title="Produtos em Destaque" products={featuredProducts} />
          </div>
        )}

        {/* Lojas em Destaque */}
        <FeaturedStores stores={stores} />

        {/* Seções admin */}
        <DynamicHomeSections />

      </main>

      <footer className="container mx-auto px-6 py-10 border-t border-gray-200 mt-16 hidden md:block text-gray-500 text-sm text-center">
        <div className="flex justify-center gap-8 mb-4 font-medium">
          <Link href="/about" className="hover:text-[#2E7D32] transition-colors">Sobre Nós</Link>
          <Link href="/contact" className="hover:text-[#2E7D32] transition-colors">Contato</Link>
          <Link href="/faqs" className="hover:text-[#2E7D32] transition-colors">Dúvidas Frequentes</Link>
        </div>
        <p className="text-gray-400">&copy; 2025 PekyShop · Conectando histórias, criando oportunidades</p>
      </footer>
    </div>
  )
}
