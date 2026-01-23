
import { supabase } from '@/lib/db'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import { Clock, MessageCircle, ChevronLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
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
            <div className="bg-white shadow-sm pb-8 pt-6 relative">
                {/* Back Button */}
                <div className="absolute top-4 left-4 md:left-8">
                    <Button variant="ghost" size="sm" asChild className="gap-2 text-gray-500 hover:text-[#2E7D32]">
                        <a href="/">
                            <ChevronLeft className="w-4 h-4" />
                            <span className="hidden md:inline">Voltar para Marketplace</span>
                            <span className="md:hidden">Voltar</span>
                        </a>
                    </Button>
                </div>

                <div className="container mx-auto px-4 flex flex-col items-center text-center">

                    {/* Logo - Centered & Rounded */}
                    <div className="relative w-24 h-24 md:w-32 md:h-32 mb-4">
                        {store.logo_url ? (
                            <Image
                                src={store.logo_url}
                                alt={store.name}
                                fill
                                className="object-cover rounded-full border-4 border-white shadow-md"
                            />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center bg-gray-100 text-gray-400 font-bold text-3xl rounded-full border-4 border-white shadow-md">
                                {store.name.charAt(0)}
                            </div>
                        )}
                        {/* Status Dot */}
                        <div className="absolute bottom-2 right-2 w-4 h-4 bg-green-500 rounded-full border-2 border-white"></div>
                    </div>

                    {/* Store Info */}
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">{store.name}</h1>

                    {/* Delivery Badge */}
                    <div className="inline-flex items-center gap-2 bg-green-50 text-green-700 px-4 py-1.5 rounded-full text-sm font-medium mb-6">
                        <Clock className="w-4 h-4" />
                        Entrega Rápida - {store.delivery_estimate || '30-45 min'}
                    </div>

                    {/* Description - Subtle */}
                    <p className="text-gray-500 max-w-lg text-center mb-6 text-sm leading-relaxed">
                        {store.description || 'Bem-vindo à nossa loja! Confira nossos produtos selecionados.'}
                    </p>

                    {/* Social / Contact */}
                    {store.whatsapp && (
                        <Button
                            className="bg-[#1e293b] hover:bg-[#0f172a] text-white rounded-full px-8"
                            asChild
                        >
                            <a
                                href={`https://wa.me/55${store.whatsapp.replace(/\D/g, '')}`}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                <MessageCircle className="w-4 h-4 mr-2" />
                                Falar com a Loja
                            </a>
                        </Button>
                    )}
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
