import { supabase } from '@/lib/db'
import { DesktopNavbar } from '@/components/marketplace/DesktopNavbar'
import { ProductCard } from '@/components/marketplace/ProductCard'
import { Percent, TrendingDown } from 'lucide-react'

// Force dynamic rendering
export const dynamic = 'force-dynamic'

async function getOffers() {
    // In a real scenario, we would filter by `discount > 0` or similar.
    // Here we'll take random products and assume they are offers for the UI.
    const { data: products, error } = await supabase
        .from('products')
        .select(`*, stores!inner(name, status)`)
        .eq('status', 'published')
        .eq('stores.status', 'active')
        .limit(20)
        .order('price', { ascending: true }) // Cheapest first implies offers

    if (error) {
        console.error('Error fetching offers:', error)
        return []
    }

    return products || []
}

export default async function OffersPage() {
    const products = await getOffers()

    // Mock categories for Navbar
    const { data: categories } = await supabase.from('categories').select('*').limit(8)

    return (
        <div className="min-h-screen bg-[#FDFDFD] pb-20">
            {/* Header / Navbar */}
            <DesktopNavbar categories={categories || []} />

            <div className="container mx-auto px-6 pt-8">
                {/* Header Section */}
                <div className="flex flex-col md:flex-row items-center justify-between mb-10 gap-6">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                            <span className="bg-red-100 p-2 rounded-xl text-red-600">
                                <Percent className="w-8 h-8" />
                            </span>
                            Ofertas do Dia
                        </h1>
                        <p className="text-gray-500 mt-2 text-lg">Os melhores preços e descontos imperdíveis selecionados para você.</p>
                    </div>

                    {/* Filter Bubble */}
                    <div className="flex gap-2">
                        <span className="px-4 py-2 bg-red-50 text-red-600 rounded-full text-sm font-bold border border-red-100 flex items-center gap-2">
                            <TrendingDown className="w-4 h-4" />
                            Até 50% OFF
                        </span>
                    </div>
                </div>

                {/* Offers Grid */}
                {products.length > 0 ? (
                    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6">
                        {products.map((product) => (
                            <ProductCard key={product.id} product={product} />
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-20 bg-gray-50 rounded-3xl">
                        <p className="text-gray-500">Nenhuma oferta encontrada no momento.</p>
                    </div>
                )}
            </div>
        </div>
    )
}
