
import { supabase } from '@/lib/db'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import { Clock, MessageCircle, ChevronLeft, Heart, Package } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { StoreMobileNav } from '@/components/store/StoreMobileNav'
import { StoreProductList } from '@/components/store/StoreProductList'
import { CartDrawer } from '@/components/CartDrawer'
import { StoreBannerCarousel } from '@/components/store/StoreBannerCarousel'

export const dynamic = 'force-dynamic'
export const revalidate = 0

// Fetch store data
async function getStore(slug: string) {
    const { data: store } = await supabase
        .from('stores')
        .select('*')
        .eq('slug', slug)
        .eq('status', 'active')
        .single()
    return store
}

// Fetch live status
async function getLiveStatus(storeId: string) {
    const { data: settings } = await supabase
        .from('live_shop_settings')
        .select('is_active')
        .eq('store_id', storeId)
        .single()

    return !!settings?.is_active
}

// Fetch store products
async function getStoreProducts(storeId: string) {
    const { data: products } = await supabase
        .from('products')
        .select(`
            *,
            category:categories(name, slug)
        `)
        .eq('store_id', storeId)
        .eq('status', 'published')
        .order('created_at', { ascending: false })
    return products || []
}

export default async function StorePage({ params }: { params: { slug: string } }) {
    const store = await getStore(params.slug)

    if (!store) {
        notFound()
    }

    const products = await getStoreProducts(store.id)
    const isLive = await getLiveStatus(store.id)

    return (
        <div className="min-h-screen bg-[#F8F9FA] pb-24 md:pb-0">
            {/* Header Section - Minimalist */}
            {/* Header Section - Slim & Minimalist */}
            {/* Header Section - Action Rich */}
            <div className="bg-white/90 backdrop-blur-md sticky top-0 z-30 border-b border-gray-100 shadow-sm transition-all">
                <div className="container mx-auto px-4 h-20 flex items-center justify-between">
                    {/* Left: Big PekyShop Logo (Back to Home) */}
                    <Link href="/" className="group flex items-center gap-2 hover:opacity-80 transition-opacity">
                        <div className="relative w-12 h-12">
                            <Image src="/logo-pekyshop.png" alt="PekyShop" fill className="object-contain" />
                        </div>
                        <span className="font-heading font-bold text-xl text-[#1B3326] tracking-tight hidden sm:block">
                            PekyShop
                        </span>
                    </Link>

                    {/* Right: Actions (Favorites, Orders, Cart) */}
                    <div className="flex items-center gap-1 sm:gap-3">
                        <Button variant="ghost" size="icon" className="rounded-full text-gray-500 hover:text-red-500 hover:bg-red-50" asChild>
                            <Link href="/favorites">
                                <Heart className="w-6 h-6" />
                            </Link>
                        </Button>

                        <Button variant="ghost" size="icon" className="rounded-full text-gray-500 hover:text-emerald-600 hover:bg-emerald-50" asChild>
                            <Link href="/orders">
                                <Package className="w-6 h-6" />
                            </Link>
                        </Button>

                        <div className="w-px h-6 bg-gray-200 mx-1" />

                        {/* Cart Drawer Trigger */}
                        <div className="relative">
                            <CartDrawer />
                        </div>
                    </div>
                </div>
            </div>

            {/* Banner Carousel Section */}
            <div className="container mx-auto px-4 mt-6 mb-8">
                <StoreBannerCarousel storeId={store.id} />
            </div>

            {/* Products Section */}
            <div className="container mx-auto px-4 py-8">
                <StoreProductList products={products} />
            </div>

            {/* Simple Footer */}
            <div className="border-t py-8 mt-12 bg-white">
                <div className="container mx-auto px-4 text-center text-sm text-gray-400">
                    <p>&copy; {new Date().getFullYear()} {store.name}. Todos os direitos reservados.</p>
                </div>
            </div>
            {/* Mobile Navigation */}
            <StoreMobileNav storeSlug={store.slug} isLive={isLive} />
        </div>
    )
}
