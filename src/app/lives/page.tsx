import { supabase } from '@/lib/db'
import { DesktopNavbar } from '@/components/marketplace/DesktopNavbar'
import Link from 'next/link'

// Force dynamic
export const dynamic = 'force-dynamic'

async function getLives() {
    const { data: activeLivesData } = await supabase
        .from('live_shop_settings')
        .select(`
        is_active,
        stores!inner (id, name, logo_url, slug, status)
    `)
        .eq('is_active', 1)
        .eq('stores.status', 'active')

    const activeLives = activeLivesData?.map((item: any) => ({
        ...item.stores,
        is_live: 1
    })) || []

    const { data: categories } = await supabase
        .from('categories')
        .select('*')
        .limit(8)

    return { activeLives, categories: categories || [] }
}

export default async function LivesPage() {
    const { activeLives, categories } = await getLives()

    return (
        <div className="min-h-screen bg-[#FDFDFD]">
            {/* DESKTOP NAV */}
            <DesktopNavbar categories={categories} />



            <main className="container mx-auto px-4 py-8">
                <div className="hidden md:flex items-center gap-3 mb-8">
                    <div className="w-3 h-3 rounded-full bg-red-600 animate-pulse"></div>
                    <h1 className="text-3xl font-bold text-gray-900">Agora Ao Vivo</h1>
                </div>

                {activeLives.length > 0 ? (
                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                        {/* Reusing LiveStories logic but adapted for grid manually or using the component if adaptable. 
                        The LiveStories component seems to be a horizontal scroll. We might want to just list them here.
                        For now, let's reuse the component but if it's scroll-only, it might look odd. 
                        Let's check LiveStories implementation if needed, but for now I'll implement a direct grid here.
                    */}
                        {activeLives.map((store: any) => (
                            <Link
                                key={store.id}
                                href={`/loja/${store.slug}/live`}
                                className="group relative aspect-[9/16] rounded-2xl overflow-hidden shadow-lg border-2 border-transparent hover:border-red-500 transition-all"
                            >
                                {/* Placeholder generic live bg if no thumb */}
                                <div className="absolute inset-0 bg-gray-900 flex items-center justify-center">
                                    <span className="text-white text-xs">Live Preview</span>
                                </div>
                                {store.logo_url && (
                                    <img src={store.logo_url} alt={store.name} className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:opacity-40 transition-opacity" />
                                )}

                                <div className="absolute top-2 left-2 bg-red-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full animate-pulse">
                                    AO VIVO
                                </div>

                                <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/80 to-transparent">
                                    <p className="text-white font-bold text-sm truncate">{store.name}</p>
                                    <p className="text-white/80 text-xs">Assistir agora</p>
                                </div>
                            </Link>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-20">
                        <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <span className="text-4xl grayscale">📡</span>
                        </div>
                        <h2 className="text-xl font-bold text-gray-600">Nenhuma live no momento</h2>
                        <p className="text-gray-400">Volte mais tarde para conferir as ofertas ao vivo!</p>
                    </div>
                )}
            </main>


        </div>
    )
}
