import { MobileHero } from '@/components/marketplace/MobileHero'
import { DesktopNavbar } from '@/components/marketplace/DesktopNavbar'
import { DesktopHero } from '@/components/marketplace/DesktopHero'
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

      {/* MOBILE DISPLAY (Clean Layout) */}
      <div className="md:hidden">
        <main className="container mx-auto space-y-4 relative z-10 pb-6 px-4">
          {/* 1. Mobile Hero (Matches Desktop) */}
          <MobileHero />

          {/* 1.5 Flash Offers */}
          <FlashOffersSection products={flashOffers} />

          {/* 2. Dynamic Sections (Admin Configured - Replicated from Desktop) */}
          <DynamicHomeSections />
        </main>
      </div>

      {/* DESKTOP DISPLAY (Faithful Replica) */}
      <div className="hidden md:block pb-20">
        <DesktopHero />

        <FlashOffersSection products={flashOffers} />

        {/* Dynamic Sections (Flash, Best Sellers, etc) */}
        <DynamicHomeSections />
      </div>

      {/* Footer Info */}
      <footer className="container mx-auto px-6 py-10 border-t border-gray-200 mt-10 hidden md:block text-gray-500 text-sm text-center">
        <div className="flex justify-center gap-8 mb-4 font-medium">
          <Link href="/about" className="hover:text-[#2E7D32] transition-colors">Sobre Nós</Link>
          <Link href="/contact" className="hover:text-[#2E7D32] transition-colors">Contato</Link>
          <Link href="/faqs" className="hover:text-[#2E7D32] transition-colors">Dúvidas Frequentes</Link>
        </div>
        <p>&copy; 2024 PekyShop. Todos os direitos reservados.</p>
      </footer>

      {/* Mobile Bottom Navigation Removed as requested */}
    </div>
  )
}
