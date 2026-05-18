import { supabase } from '@/lib/db'
import Link from 'next/link'
import { ChevronLeft, Package } from 'lucide-react'
import { Button } from '@/components/ui/button'

async function getCategories() {
    const { data: categories, error } = await supabase
        .from('categories')
        .select('*')
        .order('display_order', { ascending: true })

    if (error) {
        console.error('Error fetching categories:', error)
        return []
    }

    // Get product count for each category
    const categoriesWithCount = await Promise.all(
        (categories || []).map(async (cat: any) => {
            const { count } = await supabase
                .from('products')
                .select('*, stores!inner(status)', { count: 'exact', head: true })
                .eq('category_id', cat.id)
                .eq('status', 'published')
                .eq('stores.status', 'active')

            return { ...cat, product_count: count || 0 }
        })
    )

    return categoriesWithCount
}

// Category icons mapping
const categoryIcons: Record<string, string> = {
    'cat-1': '📱', // Eletrônicos
    'cat-2': '👕', // Moda
    'cat-3': '🏠', // Casa e Decoração
    'cat-4': '⚽', // Esportes
    'cat-5': '📚', // Livros
    'cat-6': '💄', // Beleza
    'cat-7': '🧸', // Brinquedos
    'cat-8': '🍕', // Alimentos
}

export default async function CategoriesPage() {
    const categories = await getCategories()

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
                    <h1 className="text-lg font-semibold">Categorias</h1>
                </div>
            </header>

            <main className="container mx-auto px-4 py-6">
                {/* Categories Grid */}
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {categories.map((category: any) => (
                        <Link
                            key={category.id}
                            href={`/search?category=${category.id}`}
                            className="group"
                        >
                            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 flex flex-col items-center text-center transition-all hover:shadow-md hover:border-emerald-200 hover:-translate-y-1">
                                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-50 to-amber-50 flex items-center justify-center text-3xl mb-4 group-hover:scale-110 transition-transform">
                                    {categoryIcons[category.id] || '📦'}
                                </div>
                                <h3 className="font-semibold text-gray-900 mb-1 group-hover:text-emerald-600 transition-colors">
                                    {category.name}
                                </h3>
                                <p className="text-sm text-gray-500">
                                    {category.product_count} {category.product_count === 1 ? 'produto' : 'produtos'}
                                </p>
                            </div>
                        </Link>
                    ))}
                </div>

                {categories.length === 0 && (
                    <div className="text-center py-20 bg-white rounded-xl border border-dashed">
                        <Package className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">Nenhuma categoria encontrada</h3>
                        <p className="text-gray-500">As categorias aparecerão aqui quando forem adicionadas.</p>
                    </div>
                )}
            </main>
        </div>
    )
}
