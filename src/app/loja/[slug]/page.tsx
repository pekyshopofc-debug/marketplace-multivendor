
import { supabase } from '@/lib/db'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import { Clock, MessageCircle, ChevronLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { StoreMobileNav } from '@/components/store/StoreMobileNav'
import { StoreProductList } from '@/components/store/StoreProductList'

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
            <div className="bg-white/80 backdrop-blur-md sticky top-0 z-30 border-b border-gray-100 shadow-sm transition-all">
                <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                    {/* Back to PekyShop (Pulsing Logo) */}
                    <Link href="/" className="group flex items-center gap-2 px-3 py-1.5 rounded-full hover:bg-gray-50 transition-colors">
                        <div className="relative w-8 h-8">
                            <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-20 animate-ping duration-[3000ms]"></span>
                            <div className="relative w-8 h-8 rounded-full bg-white shadow-sm border border-gray-100 flex items-center justify-center overflow-hidden">
                                <Image src="/logo-pekyshop.png" alt="PekyShop" fill className="object-contain p-1" />
                            </div>
                        </div>
                        <span className="font-medium text-sm text-gray-500 group-hover:text-emerald-700 transition-colors hidden sm:block">
                            Voltar para PekyShop
                        </span>
                    </Link>

                    {/* Store Name (Center/Left) */}
                    <div className="flex items-center gap-3">
                        <div className="relative w-10 h-10 rounded-full border border-gray-100 overflow-hidden shadow-sm">
                            {store.logo_url ? (
                                <Image src={store.logo_url} alt={store.name} fill className="object-cover" />
                            ) : (
                                <div className="w-full h-full bg-gray-100 flex items-center justify-center text-gray-400 font-bold">
                                    {store.name.charAt(0)}
                                </div>
                            )}
                        </div>
                        <div className="flex flex-col">
                            <h1 className="text-sm font-bold text-gray-900 leading-tight">{store.name}</h1>
                            <div className="flex items-center gap-1 text-[10px] text-green-600 font-medium bg-green-50 px-1.5 py-0.5 rounded-full w-fit">
                                <Clock className="w-3 h-3" />
                                <span>{store.delivery_estimate || '30-45 min'}</span>
                            </div>
                        </div>
                    </div>

                    {/* Social/Actions */}
                    <div className="flex items-center gap-2">
                        {store.whatsapp && (
                            <a
                                href={`https://wa.me/55${store.whatsapp.replace(/\D/g, '')}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="w-9 h-9 flex items-center justify-center bg-emerald-50 text-emerald-600 rounded-full hover:bg-emerald-100 transition-colors"
                            >
                                <MessageCircle className="w-5 h-5" />
                            </a>
                        )}
                    </div>
                </div>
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
