import { supabase } from '@/lib/db'
import { DesktopNavbar } from '@/components/marketplace/DesktopNavbar'
import { CouponCard } from '@/components/marketplace/CouponCard'
import { Ticket } from 'lucide-react'

// Force dynamic rendering
export const dynamic = 'force-dynamic'

export default async function CouponsPage() {
    // Fetch categories for Navbar
    const { data: categories } = await supabase.from('categories').select('*').limit(8)

    // Mock Coupons Data (In a real app, this would come from a 'coupons' table)
    // Generating static mock data to ensure the UI works perfectly as requested
    const mockCoupons = [
        { id: '1', code: 'VERAO2024', description: 'Desconto especial em toda a linha de moda praia.', discount_value: 15, discount_type: 'percentage' as const, store_name: 'Moda & Estilo', expiry_date: '2024-03-31' },
        { id: '2', code: 'TECH10', description: '10% OFF em smartphones selecionados.', discount_value: 10, discount_type: 'percentage' as const, store_name: 'TechZone', expiry_date: '2024-02-28' },
        { id: '3', code: 'BEMVINDO', description: 'Cupom de primeira compra para novos usuários.', discount_value: 20, discount_type: 'fixed' as const, store_name: 'PekyShop Oficial', expiry_date: '2024-12-31' },
        { id: '4', code: 'CASA50', description: 'R$ 50 de desconto em compras acima de R$ 500.', discount_value: 50, discount_type: 'fixed' as const, store_name: 'Home Decor', expiry_date: '2024-04-15' },
        { id: '5', code: 'FRETEGRATIS', description: 'Frete grátis para todo o Brasil.', discount_value: 0, discount_type: 'fixed' as const, store_name: 'MultiLojas', expiry_date: '2024-02-15' },
        { id: '6', code: 'GAMER20', description: '20% OFF em periféricos gamer.', discount_value: 20, discount_type: 'percentage' as const, store_name: 'GameStation', expiry_date: '2024-03-01' },
    ]

    return (
        <div className="min-h-screen bg-[#FDFDFD] pb-20">
            {/* Header / Navbar */}
            <DesktopNavbar categories={categories || []} />

            <div className="container mx-auto px-6 pt-8">
                {/* Header Section */}
                <div className="flex flex-col md:flex-row items-center justify-between mb-10 gap-6">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                            <span className="bg-emerald-100 p-2 rounded-xl text-[#2E7D32]">
                                <Ticket className="w-8 h-8" />
                            </span>
                            Central de Cupons
                        </h1>
                        <p className="text-gray-500 mt-2 text-lg">Economize mais com os melhores cupons da plataforma.</p>
                    </div>
                </div>

                {/* Coupons Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {mockCoupons.map((coupon) => (
                        <CouponCard key={coupon.id} coupon={coupon} />
                    ))}
                </div>
            </div>
        </div>
    )
}
