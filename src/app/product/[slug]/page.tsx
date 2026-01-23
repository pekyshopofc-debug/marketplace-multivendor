import { supabase } from '@/lib/db'
import { DesktopNavbar } from '@/components/marketplace/DesktopNavbar'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Star, ShoppingCart, Heart, Share2, ShieldCheck, Truck, ChevronLeft } from 'lucide-react'
import Link from 'next/link'

// Force dynamic rendering
export const dynamic = 'force-dynamic'

interface ProductPageProps {
    params: Promise<{ slug: string }>
}

async function getProduct(slug: string) {
    // Try finding by slug first
    let { data: product, error } = await supabase
        .from('products')
        .select(`*, stores!inner(name, logo_url, slug, status, shipping_settings(free_shipping_threshold))`)
        .eq('slug', slug)
        .eq('stores.status', 'active')
        .single()

    // If no slug match (maybe it's an ID passed as slug, or slug mismatch), try ID
    if (!product) {
        const { data: productById } = await supabase
            .from('products')
            .select(`*, stores!inner(name, logo_url, slug, status, shipping_settings(free_shipping_threshold))`)
            .eq('id', slug) // Try treating slug as ID
            .eq('stores.status', 'active')
            .single()
        product = productById
    }

    return product
}

export default async function ProductPage({ params }: ProductPageProps) {
    const { slug } = await params
    const product = await getProduct(slug)

    // Mock categories for Navbar
    const { data: categories } = await supabase.from('categories').select('*').limit(8)

    if (!product) {
        return (
            <div className="min-h-screen bg-[#FDFDFD]">
                <DesktopNavbar categories={categories || []} />
                <div className="container mx-auto px-6 py-20 text-center">
                    <h1 className="text-2xl font-bold text-gray-900">Produto não encontrado</h1>
                    <p className="text-gray-500 mt-2">O produto que você procura não está disponível.</p>
                    <Link href="/">
                        <Button className="mt-6 bg-[#2E7D32]">Voltar para Home</Button>
                    </Link>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-[#FDFDFD] pb-20">
            {/* Standard Header */}
            <DesktopNavbar categories={categories || []} />

            {/* Mobile Header (Back Button) */}
            <div className="md:hidden sticky top-0 bg-white z-50 px-4 py-3 flex items-center gap-4 shadow-sm">
                <Link href="/">
                    <Button variant="ghost" size="icon" className="-ml-2">
                        <ChevronLeft className="w-6 h-6 text-gray-700" />
                    </Button>
                </Link>
                <span className="font-semibold text-gray-900 truncate flex-1">{product.title}</span>
            </div>

            <main className="container mx-auto px-4 md:px-6 py-8">
                <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-0 md:gap-8">
                        {/* Image Section */}
                        <div className="relative aspect-square md:aspect-auto md:h-[600px] bg-gray-50 flex items-center justify-center p-8">
                            {product.image_url ? (
                                <Image
                                    src={product.image_url}
                                    alt={product.title}
                                    fill
                                    className="object-contain hover:scale-105 transition-transform duration-500 mix-blend-multiply"
                                />
                            ) : (
                                <div className="text-gray-300">
                                    <ShoppingCart className="w-24 h-24" />
                                </div>
                            )}
                            <button className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors">
                                <Heart className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Info Section */}
                        <div className="p-6 md:p-10 flex flex-col">
                            {/* Breadcrumb / Store Info */}
                            <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
                                <Link href="/lojas" className="hover:text-[#2E7D32]">Lojas</Link>
                                <span>/</span>
                                <Link href={`/loja/${product.stores?.slug}`} className="font-medium text-gray-900 hover:text-[#2E7D32]">
                                    {product.stores?.name || 'Loja Parceira'}
                                </Link>
                            </div>

                            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4 leading-tight">
                                {product.title}
                            </h1>

                            <div className="flex items-center gap-4 mb-6">
                                <div className="flex items-center gap-1">
                                    {[...Array(5)].map((_, i) => (
                                        <Star key={i} className="w-5 h-5 fill-amber-400 text-amber-400" />
                                    ))}
                                    <span className="text-sm font-medium text-gray-700 ml-2">4.9</span>
                                </div>
                                <span className="w-1 h-1 rounded-full bg-gray-300" />
                                <span className="text-sm text-gray-500">128 avaliações</span>
                            </div>

                            <div className="text-4xl font-bold text-[#2E7D32] mb-6">
                                {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(product.price)}
                            </div>

                            <div className="space-y-4 mb-8">
                                {/* Free Shipping - Only if configured by store */}
                                {product.stores?.shipping_settings?.[0]?.free_shipping_threshold && (
                                    <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-2xl">
                                        <div className="p-2 bg-white rounded-xl shadow-sm">
                                            <Truck className="w-6 h-6 text-[#2E7D32]" />
                                        </div>
                                        <div>
                                            <span className="block font-medium text-gray-900">Frete Grátis</span>
                                            <span className="text-sm text-gray-500">
                                                Para compras acima de {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(product.stores.shipping_settings[0].free_shipping_threshold)}
                                            </span>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Description */}
                            <div className="prose prose-sm text-gray-600 mb-8 max-w-none">
                                <p>{product.description || 'Sem descrição disponível para este produto.'}</p>
                            </div>

                            <div className="flex gap-3 mt-auto">
                                <Button className="flex-1 py-7 text-lg rounded-2xl bg-[#2E7D32] hover:bg-green-700 shadow-lg shadow-green-900/10">
                                    Adicionar ao Carrinho
                                </Button>

                                {/* WhatsApp Contact Button */}
                                {product.stores?.phone && (
                                    <Link
                                        href={`https://wa.me/55${product.stores.phone.replace(/\D/g, '')}?text=Olá, vi o produto "${product.title}" no Marketplace e gostaria de tirar uma dúvida.`}
                                        target="_blank"
                                        className="py-7 px-4 rounded-2xl border-2 border-green-500 text-green-600 hover:bg-green-50 flex items-center justify-center transition-colors"
                                        title="Falar com o vendedor"
                                    >
                                        <MessageCircle className="w-6 h-6" />
                                    </Link>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Reviews Section */}
                <div className="mt-8 grid md:grid-cols-3 gap-8">
                    <div className="md:col-span-2">
                        <h2 className="text-2xl font-bold text-gray-900 mb-6">Avaliações dos Clientes</h2>
                        <ReviewListWrapper productId={product.id} />
                    </div>
                    <div>
                        <ReviewFormWrapper productId={product.id} />
                    </div>
                </div>
            </main>
        </div>
    )
}

import { MessageCircle } from 'lucide-react'
import { ReviewList } from '@/components/reviews/ReviewList'
import { ReviewForm } from '@/components/reviews/ReviewForm'
import { getSession } from '@/lib/auth'
import { headers } from 'next/headers'

async function ReviewListWrapper({ productId }: { productId: string }) {
    // Fetch reviews server-side or client-side? Server-side is better for SEO but we need API or direct DB.
    // Let's us direct DB query since we are server component.
    const { data: reviews } = await supabase
        .from('product_reviews')
        .select(`
            id,
            rating,
            comment,
            created_at,
            user_id,
            users (full_name)
        `)
        .eq('product_id', productId)
        .order('created_at', { ascending: false })

    // Fallback if table doesn't exist or empty
    const safeReviews = reviews?.map((r: any) => ({
        ...r,
        user: r.users
    })) || []

    return <ReviewList reviews={safeReviews} />
}

async function ReviewFormWrapper({ productId }: { productId: string }) {
    const session = await getSession()

    if (!session) {
        return (
            <div className="bg-gray-50 rounded-xl p-6 text-center">
                <p className="text-gray-600 mb-4">Faça login para avaliar este produto.</p>
                <Link href="/login">
                    <Button variant="outline">Entrar</Button>
                </Link>
            </div>
        )
    }

    return <ReviewForm productId={productId} />
}
