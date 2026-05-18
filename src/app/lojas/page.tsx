import { supabase } from '@/lib/db'
import Link from 'next/link'
import Image from 'next/image'
import { DesktopNavbar } from '@/components/marketplace/DesktopNavbar'
import { StoreGridCard } from '@/components/marketplace/StoreGridCard'
import { Search, ChevronLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'

// Force dynamic rendering
export const dynamic = 'force-dynamic'

async function getStores() {
    const { data: stores, error } = await supabase
        .from('stores')
        .select('*')
        .eq('status', 'active')
        .order('created_at', { ascending: false })

    if (error) {
        console.error('Error fetching stores:', error)
        return []
    }

    return stores || []
}

export default async function StoresPage() {
    const stores = await getStores()

    // Mock categories for Navbar (could be fetched)
    const { data: categories } = await supabase.from('categories').select('*').limit(8)

    return (
        <div className="min-h-screen bg-[#FDFDFD] pb-20">
            {/* Header / Navbar */}
            <DesktopNavbar categories={categories || []} />

            <div className="container mx-auto px-6 pt-8">
                {/* Header Section */}
                <div className="flex flex-col md:flex-row items-center justify-between mb-10 gap-6">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Lojas Parceiras</h1>
                        <p className="text-gray-500 mt-2">Explore as melhores lojas e encontre produtos exclusivos perto de você.</p>
                    </div>

                    {/* Simple Client Side Search (Implementation could be enhanced later) */}
                    <div className="relative w-full md:w-96">
                        <input
                            type="text"
                            placeholder="Buscar loja..."
                            className="w-full bg-white border border-gray-200 rounded-full py-3 pl-5 pr-12 text-sm focus:outline-none focus:ring-2 focus:ring-[#2E7D32]/20 focus:border-[#2E7D32] transition-all shadow-sm"
                        />
                        <button className="absolute right-3 top-2.5 bg-[#2E7D32] p-1.5 rounded-full text-white hover:bg-green-700 transition-colors">
                            <Search className="w-4 h-4" />
                        </button>
                    </div>
                </div>

                {/* Stores Grid */}
                {stores.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {stores.map((store) => (
                            <StoreGridCard key={store.id} store={store} />
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-20 bg-gray-50 rounded-3xl border border-dashed border-gray-200">
                        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Search className="w-6 h-6 text-gray-400" />
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900">Nenhuma loja encontrada</h3>
                        <p className="text-gray-500 mt-1">Tente verificar novamente mais tarde.</p>
                    </div>
                )}
            </div>
        </div>
    )
}
