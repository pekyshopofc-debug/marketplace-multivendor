
import { createClient } from '@supabase/supabase-js'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { MapPin, Clock, Star, Search, MessageCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { StoreMobileNav } from '@/components/store/StoreMobileNav'

// Initialize Supabase Client for Server Component
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
const supabase = createClient(supabaseUrl, supabaseKey)

// Fetch store data
async function getStore(slug: string) {
    const { data: store } = await supabase
        .from('stores')
        .select('*')
        .eq('slug', slug)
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

    // Format currency
    const formatPrice = (price: number) => {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        }).format(price)
    }

    return (
        <div className="min-h-screen bg-[#F8F9FA] pb-24 md:pb-0">
            {/* Header Section - Minimalist */}
            <div className="bg-white shadow-sm pb-8 pt-6">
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

            {/* Products Grid */}
            <div className="container mx-auto px-4 py-12">
                <div className="flex items-center justify-between mb-8">
                    <h2 className="text-xl font-bold text-gray-900">
                        Produtos
                    </h2>
                    <span className="text-sm text-gray-500">{products.length} itens disponíveis</span>
                </div>

                {products.length === 0 ? (
                    <div className="py-20 text-center">
                        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Search className="w-8 h-8 text-gray-400" />
                        </div>
                        <h3 className="text-lg font-medium text-gray-900">Nenhum produto encontrado</h3>
                        <p className="text-gray-500 mt-1">Volte mais tarde para conferir as novidades.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                        {products.map((product: any) => (
                            <Link href={`/produtos/${product.slug}`} key={product.id} className="group h-full">
                                <Card className="border-none shadow-sm hover:shadow-md transition-shadow duration-300 bg-white overflow-hidden h-full flex flex-col rounded-xl">
                                    {/* Image Container - Square & Padded */}
                                    <div className="aspect-square m-3 rounded-lg overflow-hidden bg-gray-50 relative">
                                        {(product.images && product.images[0]) || product.image_url ? (
                                            <Image
                                                src={product.images?.[0] || product.image_url}
                                                alt={product.title}
                                                fill
                                                className="object-cover group-hover:scale-105 transition-transform duration-500"
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-gray-300">
                                                <div className="text-3xl">📦</div>
                                            </div>
                                        )}
                                        {product.promotional_price && (
                                            <div className="absolute top-2 left-2 bg-red-500 text-white text-[10px] font-bold px-2 py-1 rounded-full">
                                                OFERTA
                                            </div>
                                        )}
                                    </div>

                                    {/* Content */}
                                    <div className="px-4 pb-4 flex-1 flex flex-col">
                                        <div className="text-xs text-gray-400 mb-1 font-medium bg-gray-50 inline-block self-start px-2 py-0.5 rounded">
                                            {product.category?.name || 'Geral'}
                                        </div>
                                        <h3 className="text-sm font-medium text-gray-900 line-clamp-2 mb-3 h-10">
                                            {product.title}
                                        </h3>

                                        <div className="mt-auto">
                                            <div className="mb-3">
                                                {product.promotional_price ? (
                                                    <div className="flex flex-col">
                                                        <span className="text-xs text-gray-400 line-through">
                                                            {formatPrice(product.price)}
                                                        </span>
                                                        <span className="text-lg font-bold text-[#1e293b]">
                                                            {formatPrice(product.promotional_price)}
                                                        </span>
                                                    </div>
                                                ) : (
                                                    <span className="text-lg font-bold text-[#1e293b]">
                                                        {formatPrice(product.price)}
                                                    </span>
                                                )}
                                            </div>

                                            {/* Minimalist Button */}
                                            <Button className="w-full bg-[#1e293b] hover:bg-[#0f172a] text-white rounded-lg h-10 text-xs font-semibold tracking-wide uppercase">
                                                Ver Detalhes
                                            </Button>
                                        </div>
                                    </div>
                                </Card>
                            </Link>
                        ))}
                    </div>
                )}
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
