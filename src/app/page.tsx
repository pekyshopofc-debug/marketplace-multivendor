import { DesktopNavbar } from '@/components/marketplace/DesktopNavbar'
import { Hero } from '@/components/marketplace/Hero'
import { DynamicHomeSections } from '@/components/marketplace/DynamicHomeSections'
import { FlashOffersSection } from '@/components/marketplace/FlashOffersSection'
import { supabase } from '@/lib/db'
import Link from 'next/link'

// Force dynamic rendering to avoid static build errors with Supabase
export const dynamic = 'force-dynamic'

// Server Component for Data Fetching
async function getData() {
  const { data: activeLivesData } = await supabase
    .from('live_shop_settings')
    .select(`
        is_active,
        stores!inner (id, name, logo_url, slug, status)
    `)
    .eq('is_active', 1)
    .eq('stores.status', 'active')
    .limit(10);

  const activeLives = activeLivesData?.map((item: any) => ({
    ...item.stores,
    is_live: 1
  })) || [];

  const { data: products, error: productsError } = await supabase
    .from('products')
    .select(`*, stores!inner(name, status)`)
    .eq('status', 'published')
    .eq('stores.status', 'active')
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

  // Fetch trending products (fallback if no sections)
  const { data: trendingProducts } = await supabase
    .from('products')
    .select('*, stores!inner(id, status)')
    .eq('stores.status', 'active')
    .order('views', { ascending: false })
    .limit(8);

  const { data: categories } = await supabase
    .from('categories')
    .select('*')
    .limit(8);

  // Fetch Flash Offers
  const { data: flashOffers } = await supabase
    .from('products')
    .select(`*, stores!inner(name, id, status)`) // Include store info and status
    .eq('is_flash_sale_active', true)
    .eq('stores.status', 'active')
    .gt('flash_sale_end_at', new Date().toISOString())
    .limit(10);

  return { activeLives, featuredProducts, categories: categories || [], trendingProducts: trendingProducts || [], flashOffers: flashOffers || [] }
}

export default async function Home() {
  const { activeLives, featuredProducts, categories, trendingProducts, flashOffers } = await getData()

  return (
    <div className="min-h-screen bg-[#FDFDFD] pb-24">

      {/* UNIFIED NAV (Floating Pill - Works on Mobile & Desktop) */}
      <DesktopNavbar categories={categories} />

      <main className="container mx-auto px-4 md:px-6 pt-4 space-y-8 md:space-y-16">
        {/* Unified Hero Section */}
        <Hero />

        {/* Sales & Offers */}
        <FlashOffersSection products={flashOffers} />

        {/* Dynamic Admin-Controlled Sections */}
        <DynamicHomeSections />
      </main>

      {/* Footer Info */}
      <footer className="container mx-auto px-6 py-10 border-t border-gray-200 mt-20 hidden md:block text-gray-500 text-sm text-center">
        <div className="flex justify-center gap-8 mb-4 font-medium">
          <Link href="/about" className="hover:text-[#2E7D32] transition-colors">Sobre Nós</Link>
          <Link href="/contact" className="hover:text-[#2E7D32] transition-colors">Contato</Link>
          <Link href="/faqs" className="hover:text-[#2E7D32] transition-colors">Dúvidas Frequentes</Link>
        </div>
        <p>&copy; 2024 PekyShop. Todos os direitos reservados.</p>
      </footer>

    </div>
  )
}
