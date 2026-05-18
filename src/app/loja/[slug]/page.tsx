
import { supabase } from '@/lib/db'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import type { Metadata } from 'next'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { StoreMobileNav } from '@/components/store/StoreMobileNav'
import { StoreProductList } from '@/components/store/StoreProductList'
import { StoreBannerCarousel } from '@/components/store/StoreBannerCarousel'
import { storeCanonicalUrl, ROOT_DOMAIN } from '@/lib/tenant'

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

// ── Metadata SEO dinâmica ──────────────────────────────────────────────────
export async function generateMetadata(
    { params }: { params: { slug: string } }
): Promise<Metadata> {
    const store = await getStore(params.slug)
    if (!store) return {}

    const canonical = storeCanonicalUrl(store.slug)
    const title = `${store.name} | PekyShop`
    const description =
        store.description ||
        `Confira os produtos de ${store.name} no PekyShop — marketplace regional do Brasil.`

    return {
        title,
        description,
        metadataBase: new URL(`https://${store.slug}.${ROOT_DOMAIN}`),
        alternates: { canonical },
        openGraph: {
            title,
            description,
            url: canonical,
            siteName: store.name,
            images: store.logo_url ? [{ url: store.logo_url }] : [],
            locale: 'pt_BR',
            type: 'website',
        },
        robots: { index: true, follow: true },
    }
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

    const primaryColor = store.primary_color || '#10B981' // Default to Emerald-500

    return (
        <div
            className="min-h-screen bg-[#F8F9FA] pb-24 md:pb-0"
            style={{
                '--store-primary': primaryColor,
            } as React.CSSProperties}
        >
            {/* Header Section - Minimalist */}
            <div className="bg-white/90 backdrop-blur-md sticky top-0 z-30 border-b border-gray-100 shadow-sm transition-all">
                <div className="container mx-auto px-4 h-20 flex items-center justify-between">
                    {/* Left: Big PekyShop Logo (Back to Home) */}
                    <Link href="/" className="group flex items-center gap-2 hover:opacity-80 transition-opacity">
                        <div className="relative w-12 h-12">
                            <Image src="/logo-pekyshop.png" alt="PekyShop" fill className="object-contain" />
                        </div>
                    </Link>

                    {/* Right: Store Logo */}
                    <div className="flex items-center gap-3">
                        <div className="text-right hidden sm:block">
                            <h3 className="text-sm font-semibold text-gray-900">{store.name}</h3>
                            <p className="text-xs text-gray-500">Loja Oficial</p>
                        </div>
                        <Avatar className="w-10 h-10 sm:w-12 sm:h-12 border-2 border-white shadow-sm">
                            <AvatarImage src={store.logo_url} alt={store.name} />
                            <AvatarFallback className="bg-emerald-100 text-emerald-700 font-bold">
                                {store.name.substring(0, 2).toUpperCase()}
                            </AvatarFallback>
                        </Avatar>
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
