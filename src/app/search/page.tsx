import { supabase } from '@/lib/db'
import Link from 'next/link'
import Image from 'next/image'
import { ProductCard } from '@/components/marketplace/ProductCard'
import { SortSelect } from '@/components/marketplace/SortSelect'
import { Search, ChevronLeft, SlidersHorizontal, Star, Zap } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface SearchPageProps {
    searchParams: Promise<{ q?: string; category?: string; minPrice?: string; maxPrice?: string; sort?: string }>
}

async function searchProducts(query?: string, categoryId?: string, minPrice?: number, maxPrice?: number, sort?: string) {
    let queryBuilder = supabase
        .from('products')
        .select(`*, categories(name), stores(name)`)
        .eq('status', 'published')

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

    const [products, categories] = await Promise.all([
        searchProducts(query, categoryId, minPrice, maxPrice, sort),
        getCategories()
    ])

    const selectedCategory = categories.find((c: any) => c.id === categoryId)

    return (
        <div className="min-h-screen bg-[#F5F0E6]">
            {/* Header - Cores da Marca */}
            <header className="sticky top-0 z-40 bg-[#6DBBA0] shadow-lg">
                <div className="container mx-auto px-3 md:px-4 h-16 md:h-18 flex items-center gap-3 md:gap-4">
                    <Link href="/">
                        <Button variant="ghost" size="icon" className="shrink-0 text-white hover:bg-white/20">
                            <ChevronLeft className="w-5 h-5" />
                        </Button>
                    </Link>

                    <Link href="/" className="shrink-0">
                        <Image
                            src="/logo-pekyshop.png"
                            alt="PekyShop"
                            width={48}
                            height={48}
                            className="w-12 h-12 md:w-14 md:h-14"
                            priority
                        />
                    </Link>

                    <form action="/search" method="GET" className="flex-1 relative">
                        <input
                            type="text"
                            name="q"
                            defaultValue={query}
                            placeholder="Buscar no PekyShop"
                            className="w-full pl-4 pr-12 py-2.5 rounded-full bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-amber-400 text-sm shadow-md"
                        />
                        <button type="submit" className="absolute right-1 top-1 bottom-1 px-3 bg-[#3D7A5C] hover:bg-[#2D6A4C] rounded-full transition-colors">
                            <Search className="w-4 h-4 text-white" />
                        </button>
                        {categoryId && <input type="hidden" name="category" value={categoryId} />}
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
                                        <label key={stars} className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-1 rounded">
                                            <input type="checkbox" className="rounded border-gray-300 text-emerald-600 focus:ring-emerald-500" />
                                            <div className="flex items-center gap-0.5">
                                                {[...Array(5)].map((_, i) => (
                                                    <Star
                                                        key={i}
                                                        className={`w-3.5 h-3.5 ${i < stars ? 'fill-amber-400 text-amber-400' : 'fill-gray-200 text-gray-200'}`}
                                                    />
                                                ))}
                                            </div>
                                            <span className="text-xs text-gray-500">ou mais</span>
                                        </label>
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
