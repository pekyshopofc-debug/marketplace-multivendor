'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
    LayoutDashboard,
    Monitor,
    Package,
    Tags,
    Layers,
    ShoppingCart,
    Users,
    Truck,
    DollarSign,
    BarChart3,
    Store,
    Settings,
    Printer,
    Video,
    ScrollText,
    LogOut,
    Sparkles,
    ArrowLeft,
    Zap
} from 'lucide-react'

const menuItems = [
    { label: 'Dashboard', icon: LayoutDashboard, href: '/seller/dashboard' },
    { label: 'PDV', icon: Monitor, href: '/seller/pos' },
    { label: 'Produtos', icon: Package, href: '/seller/products' },
    { label: 'Categorias', icon: Tags, href: '/seller/categories' },
    { label: 'Itens Base', icon: Layers, href: '/seller/base-items' },
    { label: 'Pedidos', icon: ShoppingCart, href: '/seller/orders' },
    { label: 'Funcionários', icon: Users, href: '/seller/employees' },
    { label: 'Entregas', icon: Truck, href: '/seller/shipping' },
    { label: 'Financeiro', icon: DollarSign, href: '/seller/finance' },
    { label: 'Estatísticas', icon: BarChart3, href: '/seller/stats' },
    { label: 'Minha Loja', icon: Store, href: '/seller/settings' },
    { label: 'Configurações de Frete', icon: Settings, href: '/seller/shipping-settings' },
    { label: 'Config. Impressão', icon: Printer, href: '/seller/print-settings' },
    { label: 'Live Shop', icon: Video, href: '/seller/live-shop' },
    { label: 'Config. Legais', icon: ScrollText, href: '/seller/legal-settings' },
    { label: 'Ofertas Relâmpago', icon: Zap, href: '/seller/flash-offers' },
    { label: 'Assistente IA', icon: Sparkles, href: '/seller/ai-assistant' },
]

export default function SellerSidebar() {
    const pathname = usePathname()

    return (
        <aside className="w-64 bg-white border-r h-screen fixed left-0 top-0 overflow-y-auto flex flex-col z-50">
            <div className="p-6">
                <div className="flex items-center gap-2 mb-8">
                    <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
                        <Store className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                        <h1 className="font-bold text-lg text-gray-900 leading-none">SaaS Store</h1>
                        <p className="text-xs text-gray-500 mt-1">Painel Lojista</p>
                    </div>
                </div>

                <nav className="space-y-1">
                    {menuItems.map((item) => {
                        const isActive = pathname?.startsWith(item.href)
                        const Icon = item.icon

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-sm font-medium ${isActive
                                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-200'
                                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                                    }`}
                            >
                                <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-gray-500'}`} />
                                {item.label}
                            </Link>
                        )
                    })}
                </nav>
            </div>

            <div className="mt-auto p-6 border-t space-y-2">
                <Link
                    href="/"
                    className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:text-blue-600 hover:bg-blue-50 w-full rounded-xl transition-colors text-sm font-medium"
                >
                    <ArrowLeft className="w-5 h-5" />
                    Voltar ao Marketplace
                </Link>

                <button
                    onClick={async () => {
                        await fetch('/api/auth/logout', { method: 'POST' })
                        window.location.href = '/login'
                    }}
                    className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:text-red-600 hover:bg-red-50 w-full rounded-xl transition-colors text-sm font-medium"
                >
                    <LogOut className="w-5 h-5" />
                    Sair
                </button>
            </div>
        </aside>
    )
}
