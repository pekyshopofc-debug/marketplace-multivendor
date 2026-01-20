
import { createClient } from '@supabase/supabase-js'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { MapPin, Clock, Star, Search, MessageCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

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

// Fetch store products
async function getStoreProducts(storeId: string) {
    const { data: products } = await supabase
        .from('products')
        .select(`
            *,
            category:categories(name, slug)
        `)
        .eq('store_id', storeId)
        .eq('is_active', true)
        .order('created_at', { ascending: false })
    return products || []
}

export default async function StorePage({ params }: { params: { slug: string } }) {
    const store = await getStore(params.slug)

    if (!store) {
        notFound()
    }

    const products = await getStoreProducts(store.id)

    // Format currency
    const formatPrice = (price: number) => {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        }).format(price)
    }

    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            {/* Banner Section */}
            <div className="relative h-48 md:h-64 lg:h-80 bg-gray-200">
                {store.banner_url ? (
                    <Image
                        src={store.banner_url}
                        alt={store.name}
                        fill
                        className="object-cover"
                        priority
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-r from-blue-500 to-purple-600 text-white text-4xl font-bold opacity-80">
                        {store.name}
                    </div>
                )}
                <div className="absolute inset-0 bg-black/20" />
            </div>

            {/* Store Header Info */}
            <div className="container mx-auto px-4 -mt-20 relative z-10">
                <Card className="p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center gap-6 shadow-xl border-none">
                    <div className="relative w-24 h-24 md:w-32 md:h-32 rounded-2xl overflow-hidden border-4 border-white shadow-lg bg-white flex-shrink-0">
                        {store.logo_url ? (
                            <Image
                                src={store.logo_url}
                                alt={store.name}
                                fill
                                className="object-cover"
                            />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center bg-gray-100 text-gray-400 font-bold text-2xl">
                                {store.name.charAt(0)}
                            </div>
                        )}
                    </div>

                    <div className="flex-1 min-w-0 space-y-2">
                        <div className="flex flex-col md:flex-row md:items-center gap-3">
                            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 leading-tight">{store.name}</h1>
                            <div className="flex items-center gap-2">
                                <Badge variant="secondary" className="bg-green-100 text-green-800 hover:bg-green-100 gap-1">
                                    <Clock className="w-3 h-3" />
                                    {store.delivery_estimate || '30-45 min'}
                                </Badge>
                                <Badge variant="outline" className="gap-1 border-yellow-200 bg-yellow-50 text-yellow-700">
                                    <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                                    4.8
                                </Badge>
                            </div>
                        </div>

                        <p className="text-gray-600 line-clamp-2 max-w-2xl">
                            {store.description || 'Bem-vindo à nossa loja oficial no marketplace. Confira nossos produtos abaixo.'}
                        </p>

                        <div className="flex flex-wrap gap-4 pt-2">
                            {store.whatsapp && (
                                <Button
                                    className="bg-green-600 hover:bg-green-700 text-white gap-2 rounded-full h-9"
                                    asChild
                                >
                                    <a
                                        href={`https://wa.me/55${store.whatsapp.replace(/\D/g, '')}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        <MessageCircle className="w-4 h-4" />
                                        Falar no WhatsApp
                                    </a>
                                </Button>
                            )}
                            {store.address && (
                                <div className="flex items-center text-sm text-gray-500 gap-1">
                                    <MapPin className="w-4 h-4" />
                                    {store.address}
                                </div>
                            )}
                        </div>
                    </div>
                </Card>
            </div>

            {/* Products Section */}
            <div className="container mx-auto px-4 mt-8 md:mt-12">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl md:text-2xl font-bold text-gray-900">
                        Produtos <span className="text-gray-400 font-normal ml-2 text-lg">({products.length})</span>
                    </h2>

                    {/* Search Input Placeholder - Client Component Logic would be needed for real search */}
                    <div className="relative hidden md:block w-64">
                    </div>
                </div>

                {products.length === 0 ? (
                    <div className="py-20 text-center bg-white rounded-xl shadow-sm">
                        <div className="text-gray-300 mb-4">
                            <Search className="w-16 h-16 mx-auto" />
                        </div>
                        <h3 className="text-lg font-medium text-gray-900">Nenhum produto encontrado</h3>
                        <p className="text-gray-500">Esta loja ainda não cadastrou produtos.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6">
                        {products.map((product: any) => (
                            <Link href={`/produtos/${product.slug}`} key={product.id} className="group">
                                <Card className="overflow-hidden border-none shadow-sm hover:shadow-lg transition-all duration-300 h-full flex flex-col group-hover:-translate-y-1">
                                    <div className="relative aspect-square bg-gray-100 overflow-hidden">
                                        {product.images && product.images[0] ? (
                                            <Image
                                                src={product.images[0]}
                                                alt={product.name}
                                                fill
                                                className="object-cover group-hover:scale-105 transition-transform duration-500"
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-gray-300">
                                                <div className="text-4xl">📦</div>
                                            </div>
                                        )}
                                        {product.promotional_price && (
                                            <div className="absolute top-2 right-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full shadow-sm">
                                                OFERTA
                                            </div>
                                        )}
                                    </div>
                                    <div className="p-4 flex-1 flex flex-col">
                                        <div className="text-xs text-gray-500 mb-1">{product.category?.name || 'Geral'}</div>
                                        <h3 className="font-medium text-gray-900 line-clamp-2 mb-2 group-hover:text-primary transition-colors">
                                            {product.name}
                                        </h3>
                                        <div className="mt-auto pt-2">
                                            {product.promotional_price ? (
                                                <div className="flex flex-col">
                                                    <span className="text-xs text-gray-400 line-through">
                                                        {formatPrice(product.price)}
                                                    </span>
                                                    <span className="text-lg font-bold text-green-600">
                                                        {formatPrice(product.promotional_price)}
                                                    </span>
                                                </div>
                                            ) : (
                                                <span className="text-lg font-bold text-gray-900">
                                                    {formatPrice(product.price)}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </Card>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}
