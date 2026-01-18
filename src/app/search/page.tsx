import { supabase } from '@/lib/db'
import Link from 'next/link'
import { ProductCard } from '@/components/marketplace/ProductCard'
import { Search, ChevronLeft, SlidersHorizontal } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface SearchPageProps {
    searchParams: Promise<{ q?: string; category?: string; minPrice?: string; maxPrice?: string }>
}

async function searchProducts(query?: string, categoryId?: string, minPrice?: number, maxPrice?: number) {
    let queryBuilder = supabase
        .from('products')
        .select(`*, categories(name), stores(name)`)
        .eq('status', 'published')
        .order('created_at', { ascending: false })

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

    const [products, categories] = await Promise.all([
        searchProducts(query, categoryId, minPrice, maxPrice),
        getCategories()
    ])

    const selectedCategory = categories.find((c: any) => c.id === categoryId)

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <header className="sticky top-0 z-40 bg-white border-b shadow-sm">
                <div className="container mx-auto px-4 h-14 flex items-center gap-4">
                    <Link href="/">
                        <Button variant="ghost" size="icon" className="shrink-0">
                            <ChevronLeft className="w-5 h-5" />
                        </Button>
                    </Link>

                    <form action="/search" method="GET" className="flex-1 relative">
                        <input
                            type="text"
                            name="q"
                            defaultValue={query}
                            placeholder="Buscar produtos..."
                            className="w-full pl-10 pr-4 py-2 rounded-full bg-gray-100 border-transparent focus:bg-white focus:border-blue-200 transition-all outline-none text-sm"
                        />
                        <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        {categoryId && <input type="hidden" name="category" value={categoryId} />}
                    </form>

                    <Button variant="ghost" size="icon" className="shrink-0">
                        <SlidersHorizontal className="w-5 h-5" />
                    </Button>
                </div>
            </header>

            <main className="container mx-auto px-4 py-6">
                {/* Category Chips */}
                <div className="flex gap-2 overflow-x-auto pb-4 scrollbar-hide mb-6">
                    <Link href="/search">
                        <span className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${!categoryId
                                ? 'bg-blue-600 text-white'
                                : 'bg-white text-gray-700 border border-gray-200 hover:border-blue-300'
                            }`}>
                            Todos
                        </span>
                    </Link>
                    {categories.map((cat: any) => (
                        <Link key={cat.id} href={`/search?category=${cat.id}${query ? `&q=${query}` : ''}`}>
                            <span className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${categoryId === cat.id
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-white text-gray-700 border border-gray-200 hover:border-blue-300'
                                }`}>
                                {cat.name}
                            </span>
                        </Link>
                    ))}
                </div>

                {/* Search Results Header */}
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h1 className="text-xl font-bold text-gray-900">
                            {query ? `Resultados para "${query}"` : selectedCategory?.name || 'Todos os Produtos'}
                        </h1>
                        <p className="text-sm text-gray-500">{products.length} produtos encontrados</p>
                    </div>
                </div>

                {/* Products Grid */}
                {products.length > 0 ? (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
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
                            <Button>Ver todos os produtos</Button>
                        </Link>
                    </div>
                )}
            </main>
        </div>
    )
}
