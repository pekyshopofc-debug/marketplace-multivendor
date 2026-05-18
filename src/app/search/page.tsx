import { supabase } from '@/lib/db'
import Link from 'next/link'
import Image from 'next/image'
import { ProductCard } from '@/components/marketplace/ProductCard'
import { SortSelect } from '@/components/marketplace/SortSelect'
import { DesktopNavbar } from '@/components/marketplace/DesktopNavbar'
import { Search, ChevronLeft, SlidersHorizontal, Star, Zap } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface SearchPageProps {
    searchParams: Promise<{ q?: string; category?: string; minPrice?: string; maxPrice?: string; sort?: string; rating?: string }>
}

async function searchProducts(query?: string, categoryId?: string, minPrice?: number, maxPrice?: number, sort?: string, minRating?: number) {
    let queryBuilder = supabase
        .from('products')
        .select(`*, categories(name), stores!inner(name, status)`)
        .eq('status', 'published')
        .eq('stores.status', 'active')

    if (query) {
        queryBuilder = queryBuilder.ilike('title', `%${query}%`)
    }

    if (categoryId) {
        queryBuilder = queryBuilder.eq('category_id', categoryId)
    }

    if (minPrice) {
        queryBuilder = queryBuilder.gte('price', minPrice)
    }

    if (maxPrice) {
        queryBuilder = queryBuilder.lte('price', maxPrice)
    }

    if (sort === 'price_asc') {
        queryBuilder = queryBuilder.order('price', { ascending: true })
    } else if (sort === 'price_desc') {
        queryBuilder = queryBuilder.order('price', { ascending: false })
    } else {
        queryBuilder = queryBuilder.order('created_at', { ascending: false })
    }

    // Rating Filter
    // Note: This requires the 'average_rating' column to be created in DB via the provided SQL script
    if (minRating) {
        queryBuilder = queryBuilder.gte('average_rating', minRating)
    }

    const { data: products, error } = await queryBuilder.limit(50)

    if (error) {
        console.error('Search error:', error)
        return []
    }

    return products?.map((p: any) => ({
        ...p,
        category_name: p.categories?.name,
        store_name: p.stores?.name,
        categories: undefined,
        stores: undefined
    })) || []
}

async function getCategories() {
    const { data: categories } = await supabase
        .from('categories')
        .select('*')
        .order('display_order', { ascending: true })

    return categories || []
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
    const params = await searchParams
    const query = params.q || ''
    const categoryId = params.category || ''
    const minPrice = params.minPrice ? parseFloat(params.minPrice) : undefined
    const maxPrice = params.maxPrice ? parseFloat(params.maxPrice) : undefined
    const sort = params.sort || ''

    const minRating = params.rating ? parseInt(params.rating) : undefined

    const [products, categories] = await Promise.all([
        searchProducts(query, categoryId, minPrice, maxPrice, sort, minRating),
        getCategories()
    ])

    const selectedCategory = categories.find((c: any) => c.id === categoryId)

    return (
        <div className="min-h-screen bg-[#F8F9FA]">
            {/* Header - Cores da Marca */}
            {/* Header - DesktopNavbar Pattern */}
            <div className="hidden md:block">
                <DesktopNavbar categories={categories} />
            </div>

            {/* Mobile Header */}
            <header className="md:hidden sticky top-0 z-40 bg-white/80 backdrop-blur-md shadow-sm border-b border-gray-100/50">
                <div className="container mx-auto px-4 h-16 flex items-center gap-4">
                    <Link href="/">
                        <Button variant="ghost" size="icon" className="shrink-0 -ml-2 hover:bg-slate-100 rounded-full">
                            <ChevronLeft className="w-6 h-6 text-slate-700" />
                        </Button>
                    </Link>
                    <form action="/search" method="GET" className="flex-1 relative">
                        <input
                            type="text"
                            name="q"
                            defaultValue={query}
                            placeholder="Buscar..."
                            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-100/50 border-0 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:bg-white transition-all text-slate-700 placeholder-slate-400"
                        />
                        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                            <Search className="w-4 h-4" />
                        </div>
                    </form>
                </div>
            </header>


            <div className="container mx-auto px-4 py-8">
                <div className="flex gap-8">
                    {/* Sidebar Filters - Desktop */}
                    <aside className="hidden lg:block w-72 shrink-0">
                        <div className="bg-white rounded-2xl p-6 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.07)] sticky top-24 space-y-8 border border-slate-100">
                            <h3 className="font-bold text-slate-900 flex items-center gap-2 text-lg">
                                <SlidersHorizontal className="w-5 h-5 text-emerald-600" />
                                Filtros
                            </h3>

                            {/* Price Range */}
                            <div>
                                <h4 className="font-semibold text-slate-700 text-sm mb-4">Faixa de Preço</h4>
                                <form action="/search" method="GET" className="space-y-3">
                                    {query && <input type="hidden" name="q" value={query} />}
                                    {categoryId && <input type="hidden" name="category" value={categoryId} />}
                                    <div className="flex gap-3">
                                        <div className="relative flex-1">
                                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">R$</span>
                                            <input
                                                type="number"
                                                name="minPrice"
                                                placeholder="Mín"
                                                defaultValue={minPrice}
                                                className="w-full pl-8 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
                                            />
                                        </div>
                                        <div className="relative flex-1">
                                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">R$</span>
                                            <input
                                                type="number"
                                                name="maxPrice"
                                                placeholder="Máx"
                                                defaultValue={maxPrice}
                                                className="w-full pl-8 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
                                            />
                                        </div>
                                    </div>
                                    <Button type="submit" className="w-full h-10 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-lg shadow-emerald-600/20 transition-all hover:scale-[1.02]">
                                        Aplicar Filtro
                                    </Button>
                                </form>
                            </div>

                            {/* Rating Filter */}
                            <div>
                                <h4 className="font-semibold text-slate-700 text-sm mb-4">Avaliação</h4>
                                <div className="space-y-2">
                                    {[4, 3, 2, 1].map((stars) => (
                                        <Link
                                            key={stars}
                                            href={`/search?${new URLSearchParams({
                                                ...(query ? { q: query } : {}),
                                                ...(categoryId ? { category: categoryId } : {}),
                                                ...(minPrice ? { minPrice: minPrice.toString() } : {}),
                                                ...(maxPrice ? { maxPrice: maxPrice.toString() } : {}),
                                                rating: stars.toString()
                                            }).toString()}`}
                                            className="flex items-center gap-3 cursor-pointer hover:bg-emerald-50/50 p-2 rounded-xl transition-colors group"
                                        >
                                            <div className={`w-5 h-5 border-2 rounded-md flex items-center justify-center transition-all ${params.rating === stars.toString() ? 'bg-emerald-600 border-emerald-600' : 'border-slate-300 group-hover:border-emerald-400'}`}>
                                                {params.rating === stars.toString() && <div className="w-2.5 h-2.5 bg-white rounded-[2px]" />}
                                            </div>
                                            <div className="flex items-center gap-1">
                                                {[...Array(5)].map((_, i) => (
                                                    <Star
                                                        key={i}
                                                        className={`w-4 h-4 ${i < stars ? 'fill-amber-400 text-amber-400' : 'fill-slate-200 text-slate-200'}`}
                                                    />
                                                ))}
                                            </div>
                                            <span className="text-xs text-slate-500 group-hover:text-emerald-700 font-medium">ou mais</span>
                                        </Link>
                                    ))}
                                </div>
                            </div>

                            {/* Fast Delivery */}
                            <div>
                                <label className="flex items-center gap-3 cursor-pointer p-4 rounded-xl border border-emerald-100 bg-gradient-to-br from-emerald-50 to-teal-50 hover:shadow-sm transition-all">
                                    <div className="relative flex items-center">
                                        <input type="checkbox" className="peer w-5 h-5 rounded-md border-emerald-300 text-emerald-600 focus:ring-emerald-500/30" />
                                    </div>
                                    <div className="flex flex-col">
                                        <div className="flex items-center gap-1.5 font-bold text-emerald-800 text-sm">
                                            <Zap className="w-3.5 h-3.5 fill-emerald-600" />
                                            Entrega Rápida
                                        </div>
                                        <span className="text-[10px] text-emerald-600/80">Chega amanhã</span>
                                    </div>
                                </label>
                            </div>
                        </div>
                    </aside>

                    {/* Main Content */}
                    <div className="flex-1">
                        {/* Category Chips */}
                        <div className="flex gap-2 overflow-x-auto pb-6 scrollbar-hide mb-2 -mx-4 px-4 md:mx-0 md:px-0">
                            <Link href={`/search${query ? `?q=${query}` : ''}`}>
                                <span className={`px-5 py-2.5 rounded-full text-sm font-semibold whitespace-nowrap transition-all shadow-sm ${!categoryId
                                    ? 'bg-slate-900 text-white shadow-slate-900/10'
                                    : 'bg-white text-slate-600 border border-slate-200 hover:border-emerald-200 hover:text-emerald-700 hover:shadow-md'
                                    }`}>
                                    Todos
                                </span>
                            </Link>
                            {categories.map((cat: any) => (
                                <Link key={cat.id} href={`/search?category=${cat.id}${query ? `&q=${query}` : ''}`}>
                                    <span className={`px-5 py-2.5 rounded-full text-sm font-semibold whitespace-nowrap transition-all shadow-sm ${categoryId === cat.id
                                        ? 'bg-emerald-600 text-white shadow-emerald-600/20'
                                        : 'bg-white text-slate-600 border border-slate-200 hover:border-emerald-200 hover:text-emerald-700 hover:shadow-md'
                                        }`}>
                                        {cat.name}
                                    </span>
                                </Link>
                            ))}
                        </div>

                        {/* Results Header with Sorting */}
                        <div className="bg-white rounded-2xl p-6 mb-6 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm border border-slate-100">
                            <div className="text-center sm:text-left">
                                <h1 className="text-xl md:text-2xl font-bold text-slate-900 tracking-tight">
                                    {query ? `Busca: "${query}"` : selectedCategory?.name || 'Explorar Produtos'}
                                </h1>
                                <p className="text-sm text-slate-500 mt-1">{products.length} resultados encontrados</p>
                            </div>
                            <SortSelect />
                        </div>

                        {/* Products Grid */}
                        {products.length > 0 ? (
                            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
                                {products.map((product: any) => (
                                    <ProductCard key={product.id} product={product} />
                                ))}
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl border border-dashed border-slate-200 text-center">
                                <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mb-6 animate-bounce">
                                    <Search className="w-10 h-10 text-emerald-500/50" />
                                </div>
                                <h3 className="text-xl font-bold text-slate-900 mb-2">Nenhum resultado encontrado</h3>
                                <p className="text-slate-500 max-w-sm mx-auto mb-8">
                                    {query
                                        ? `Não encontramos nada para "${query}". Tente termos mais genéricos ou verifique a ortografia.`
                                        : 'Ainda não há produtos nesta categoria. Volte em breve!'
                                    }
                                </p>
                                <Link href="/search">
                                    <Button className="h-12 px-8 rounded-full bg-slate-900 hover:bg-slate-800 text-white font-semibold shadow-lg shadow-slate-900/10 transition-all hover:-translate-y-1">
                                        Ver todos os produtos
                                    </Button>
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}
