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
        <div className="min-h-screen bg-[#F5F0E6]">
            {/* Header - Cores da Marca */}
            {/* Header - DesktopNavbar Pattern */}
            <div className="hidden md:block">
                <DesktopNavbar categories={categories} />
            </div>

            {/* Mobile Header - Keep simple back button or specific mobile nav if needed, but per request implies uniformity */}
            <header className="md:hidden sticky top-0 z-40 bg-white shadow-sm border-b border-gray-100">
                <div className="container mx-auto px-4 h-16 flex items-center gap-4">
                    <Link href="/">
                        <Button variant="ghost" size="icon" className="shrink-0 -ml-2">
                            <ChevronLeft className="w-6 h-6 text-gray-700" />
                        </Button>
                    </Link>
                    <form action="/search" method="GET" className="flex-1 relative">
                        <input
                            type="text"
                            name="q"
                            defaultValue={query}
                            placeholder="Buscar..."
                            className="w-full pl-4 pr-10 py-2 rounded-full bg-gray-100 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        />
                        <button type="submit" className="absolute right-2 top-1.5 text-gray-400">
                            <Search className="w-4 h-4" />
                        </button>
                    </form>
                </div>
            </header>


            <div className="container mx-auto px-4 py-6">
                <div className="flex gap-6">
                    {/* Sidebar Filters - Desktop */}
                    <aside className="hidden lg:block w-64 shrink-0">
                        <div className="bg-white rounded-xl p-4 shadow-sm sticky top-20 space-y-6">
                            <h3 className="font-bold text-gray-900 flex items-center gap-2">
                                <SlidersHorizontal className="w-4 h-4" />
                                Filtros
                            </h3>

                            {/* Price Range */}
                            <div>
                                <h4 className="font-semibold text-gray-700 text-sm mb-3">Preço</h4>
                                <form action="/search" method="GET" className="space-y-2">
                                    {query && <input type="hidden" name="q" value={query} />}
                                    {categoryId && <input type="hidden" name="category" value={categoryId} />}
                                    <div className="flex gap-2">
                                        <input
                                            type="number"
                                            name="minPrice"
                                            placeholder="Mín"
                                            defaultValue={minPrice}
                                            className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                                        />
                                        <input
                                            type="number"
                                            name="maxPrice"
                                            placeholder="Máx"
                                            defaultValue={maxPrice}
                                            className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                                        />
                                    </div>
                                    <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-sm">
                                        Aplicar
                                    </Button>
                                </form>
                            </div>

                            {/* Rating Filter */}
                            <div>
                                <h4 className="font-semibold text-gray-700 text-sm mb-3">Avaliação</h4>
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
                                            className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-1 rounded group"
                                        >
                                            <div className={`w-4 h-4 border rounded flex items-center justify-center ${params.rating === stars.toString() ? 'bg-emerald-600 border-emerald-600' : 'border-gray-300'}`}>
                                                {params.rating === stars.toString() && <div className="w-2 h-2 bg-white rounded-sm" />}
                                            </div>
                                            <div className="flex items-center gap-0.5">
                                                {[...Array(5)].map((_, i) => (
                                                    <Star
                                                        key={i}
                                                        className={`w-3.5 h-3.5 ${i < stars ? 'fill-amber-400 text-amber-400' : 'fill-gray-200 text-gray-200'}`}
                                                    />
                                                ))}
                                            </div>
                                            <span className="text-xs text-gray-500 group-hover:text-emerald-600">ou mais</span>
                                        </Link>
                                    ))}
                                </div>
                            </div>

                            {/* Fast Delivery */}
                            <div>
                                <label className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-2 rounded-lg border border-emerald-200 bg-emerald-50">
                                    <input type="checkbox" className="rounded border-gray-300 text-emerald-600 focus:ring-emerald-500" />
                                    <Zap className="w-4 h-4 text-emerald-600" />
                                    <span className="text-sm font-medium text-emerald-700">Entrega Rápida</span>
                                </label>
                            </div>
                        </div>
                    </aside>

                    {/* Main Content */}
                    <div className="flex-1">
                        {/* Category Chips */}
                        <div className="flex gap-2 overflow-x-auto pb-4 scrollbar-hide mb-4">
                            <Link href={`/search${query ? `?q=${query}` : ''}`}>
                                <span className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${!categoryId
                                    ? 'bg-emerald-600 text-white shadow-md'
                                    : 'bg-white text-gray-700 border border-gray-200 hover:border-emerald-300 hover:bg-emerald-50'
                                    }`}>
                                    Todos
                                </span>
                            </Link>
                            {categories.map((cat: any) => (
                                <Link key={cat.id} href={`/search?category=${cat.id}${query ? `&q=${query}` : ''}`}>
                                    <span className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${categoryId === cat.id
                                        ? 'bg-emerald-600 text-white shadow-md'
                                        : 'bg-white text-gray-700 border border-gray-200 hover:border-emerald-300 hover:bg-emerald-50'
                                        }`}>
                                        {cat.name}
                                    </span>
                                </Link>
                            ))}
                        </div>

                        {/* Results Header with Sorting */}
                        <div className="bg-white rounded-xl p-4 mb-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-sm">
                            <div>
                                <h1 className="text-lg font-bold text-gray-900">
                                    {query ? `Resultados para "${query}"` : selectedCategory?.name || 'Todos os Produtos'}
                                </h1>
                                <p className="text-sm text-gray-500">{products.length} produtos encontrados</p>
                            </div>
                            <SortSelect />
                        </div>

                        {/* Products Grid */}
                        {products.length > 0 ? (
                            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 md:gap-4">
                                {products.map((product: any) => (
                                    <ProductCard key={product.id} product={product} />
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-20 bg-white rounded-xl border border-dashed">
                                <div className="text-6xl mb-4">🔍</div>
                                <h3 className="text-lg font-semibold text-gray-900 mb-2">Nenhum produto encontrado</h3>
                                <p className="text-gray-500 mb-6">
                                    {query
                                        ? `Não encontramos produtos para "${query}"`
                                        : 'Não há produtos nesta categoria ainda'
                                    }
                                </p>
                                <Link href="/search">
                                    <Button className="bg-emerald-600 hover:bg-emerald-700">Ver todos os produtos</Button>
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}
