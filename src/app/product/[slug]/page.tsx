import { supabase } from '@/lib/db'
import { DesktopNavbar } from '@/components/marketplace/DesktopNavbar'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Star, ShoppingCart, Heart, Share2, ShieldCheck, Truck, ChevronLeft, ArrowRight, CreditCard } from 'lucide-react'
import Link from 'next/link'
import { ProductActions } from '@/components/marketplace/ProductActions'
import { ReviewList } from '@/components/reviews/ReviewList'
import { ReviewForm } from '@/components/reviews/ReviewForm'
import { getSession } from '@/lib/auth'

// Force dynamic rendering
export const dynamic = 'force-dynamic'

interface ProductPageProps {
    params: Promise<{ slug: string }>
}

async function getProduct(slug: string) {
    // Try finding by slug first
    let { data: product, error } = await supabase
        .from('products')
        .select(`*, stores!inner(name, logo_url, slug, status, shipping_settings(free_shipping_threshold), phone)`)
        .eq('slug', slug)
        .eq('stores.status', 'active')
        .single()

    // If no slug match (maybe it's an ID passed as slug, or slug mismatch), try ID
    if (!product) {
        const { data: productById } = await supabase
            .from('products')
            .select(`*, stores!inner(name, logo_url, slug, status, shipping_settings(free_shipping_threshold), phone)`)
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

    // Calculate installment simulation (simple 12x)
    const installmentValue = product.price / 12

    return (
        <div className="min-h-screen bg-[#F8F9FA] pb-20">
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

            <main className="container max-w-[1280px] mx-auto px-4 md:px-6 py-4 md:py-8">
                {/* Breadcrumb */}
                <div className="hidden md:flex items-center gap-2 text-sm text-gray-500 mb-6">
                    <Link href="/" className="hover:text-[#2E7D32] transition-colors">Home</Link>
                    <ArrowRight className="w-3 h-3" />
                    <Link href="/lojas" className="hover:text-[#2E7D32] transition-colors">Lojas</Link>
                    <ArrowRight className="w-3 h-3" />
                    <Link href={`/loja/${product.stores?.slug}`} className="hover:text-[#2E7D32] transition-colors text-gray-800 font-medium">
                        {product.stores?.name || 'Loja Parceira'}
                    </Link>
                </div>

                <div className="bg-white rounded-[2rem] shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-gray-100/50 overflow-hidden">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 lg:gap-8">

                        {/* Image Section (Left - 7 cols) */}
                        <div className="lg:col-span-7 bg-gray-50/50 relative p-8 lg:p-12 flex items-center justify-center min-h-[400px] lg:min-h-[600px]">
                            <div className="relative w-full h-full max-w-[600px] aspect-square lg:aspect-auto flex items-center justify-center">
                                {product.image_url ? (
                                    <Image
                                        src={product.image_url}
                                        alt={product.title}
                                        width={800}
                                        height={800}
                                        className="object-contain w-full h-full hover:scale-105 transition-transform duration-700 mix-blend-multiply drop-shadow-xl"
                                        priority
                                    />
                                ) : (
                                    <div className="text-gray-300 flex flex-col items-center">
                                        <ShoppingCart className="w-32 h-32 mb-4 opacity-20" />
                                        <span className="text-gray-400">Sem imagem</span>
                                    </div>
                                )}
                            </div>

                            {/* Floating Badges */}
                            <button className="absolute top-6 right-6 w-12 h-12 rounded-full bg-white shadow-lg flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all md:hover:scale-110 z-10">
                                <Heart className="w-6 h-6" />
                            </button>
                            <button className="absolute top-20 right-6 w-12 h-12 rounded-full bg-white shadow-lg flex items-center justify-center text-gray-400 hover:text-[#2E7D32] hover:bg-green-50 transition-all md:hover:scale-110 z-10">
                                <Share2 className="w-6 h-6" />
                            </button>
                        </div>

                        {/* Info Section (Right - 5 cols) */}
                        <div className="lg:col-span-5 p-6 lg:p-10 lg:pl-0 flex flex-col justify-center">

                            <div className="mb-6">
                                <Link href={`/loja/${product.stores?.slug}`} className="inline-flex items-center gap-2 px-3 py-1 bg-gray-100 hover:bg-gray-200 rounded-full text-xs font-bold text-gray-700 tracking-wide uppercase mb-4 transition-colors">
                                    {product.stores?.name}
                                </Link>

                                <h1 className="text-3xl md:text-4xl lg:text-[2.75rem] font-bold text-[#1a1a1a] leading-[1.1] mb-4 tracking-tight">
                                    {product.title}
                                </h1>

                                <div className="flex items-center gap-4">
                                    <div className="flex items-center gap-0.5">
                                        {[...Array(5)].map((_, i) => (
                                            <Star key={i} className="w-5 h-5 fill-amber-400 text-amber-400" />
                                        ))}
                                    </div>
                                    <span className="text-sm font-medium text-gray-600">(128 avaliações)</span>
                                </div>
                            </div>

                            <div className="w-full h-px bg-gray-100 mb-6"></div>

                            <div className="mb-8">
                                <div className="flex items-baseline gap-2">
                                    <span className="text-xs text-gray-400 font-medium">POR APENAS</span>
                                </div>
                                <div className="text-5xl font-black text-[#2E7D32] tracking-tight mb-2">
                                    {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(product.price)}
                                </div>
                                <div className="flex items-center gap-2 text-gray-500 font-medium">
                                    <CreditCard className="w-4 h-4" />
                                    <span>até 12x de {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(installmentValue)}</span>
                                </div>
                            </div>

                            {/* Client Side Actions Component */}
                            <ProductActions product={product} />

                            <div className="mt-8 space-y-4">
                                {/* Shipping Warning */}
                                {product.stores?.shipping_settings?.[0]?.free_shipping_threshold && (
                                    <div className="flex items-start gap-3 p-4 bg-[#F0FDF4] border border-green-100 rounded-2xl">
                                        <div className="p-2 bg-white rounded-xl shadow-sm">
                                            <Truck className="w-5 h-5 text-[#2E7D32]" />
                                        </div>
                                        <div>
                                            <span className="block font-bold text-[#1a1a1a]">Frete Grátis</span>
                                            <span className="text-sm text-green-700">
                                                Nas compras acima de {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(product.stores.shipping_settings[0].free_shipping_threshold)}
                                            </span>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="mt-8 pt-8 border-t border-gray-100">
                                <h3 className="font-bold text-gray-900 mb-3">Sobre o Produto</h3>
                                <div className="prose prose-sm text-gray-600 max-w-none leading-relaxed">
                                    <p>{product.description || 'Sem descrição disponível para este produto.'}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Reviews Section */}
                <div className="mt-12 md:mt-16 grid lg:grid-cols-12 gap-8">
                    <div className="lg:col-span-8">
                        <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 p-8 md:p-10">
                            <h2 className="text-2xl font-bold text-gray-900 mb-8 flex items-center gap-3">
                                <Star className="w-6 h-6 fill-amber-400 text-amber-400" />
                                Avaliações dos Clientes
                            </h2>
                            <ReviewListWrapper productId={product.id} />
                        </div>
                    </div>
                    <div className="lg:col-span-4">
                        <div className="sticky top-24">
                            <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 p-8">
                                <h3 className="text-lg font-bold text-gray-900 mb-4">Avalie este produto</h3>
                                <p className="text-gray-500 text-sm mb-6">Compartilhe sua experiência com outros compradores.</p>
                                <ReviewFormWrapper productId={product.id} />
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    )
}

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
