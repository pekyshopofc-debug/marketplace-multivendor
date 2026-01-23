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
        <aside className="w-64 bg-[#1B3326] border-r border-[#2E4F3E] h-screen fixed left-0 top-0 overflow-y-auto flex flex-col z-50 shadow-xl">
            <div className="p-6">
                <div className="flex items-center gap-3 mb-8">
                    <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-emerald-700 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-900/50">
                        <Store className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h1 className="font-bold text-lg text-white font-heading leading-none tracking-tight">PekyShop</h1>
                        <p className="text-xs text-emerald-200/80 mt-1 font-medium tracking-wide">Painel Lojista</p>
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
                                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-sm font-medium relative overflow-hidden group ${isActive
                                    ? 'bg-gradient-to-r from-emerald-600/20 to-emerald-600/5 text-white shadow-inner border border-emerald-500/20'
                                    : 'text-emerald-100/70 hover:bg-white/5 hover:text-white'
                                    }`}
                            >
                                {isActive && (
                                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-amber-400 rounded-r-full shadow-[0_0_10px_rgba(251,191,36,0.5)]" />
                                )}
                                <Icon className={`w-5 h-5 transition-colors ${isActive ? 'text-amber-400' : 'text-emerald-500/80 group-hover:text-amber-400'}`} />
                                <span className={isActive ? 'translate-x-1' : 'group-hover:translate-x-1 transition-transform'}>{item.label}</span>
                            </Link>
                        )
                    })}
                </nav>
            </div>

            <div className="mt-auto p-6 border-t border-[#2E4F3E]/50 space-y-2 bg-[#15291E]">
                <Link
                    href="/"
                    className="flex items-center gap-3 px-4 py-3 text-emerald-200/70 hover:text-white hover:bg-white/5 w-full rounded-xl transition-colors text-sm font-medium"
                >
                    <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
                    Voltar à Vitrine
                </Link>

                <button
                    onClick={async () => {
                        await fetch('/api/auth/logout', { method: 'POST' })
                        window.location.href = '/login'
                    }}
                    className="flex items-center gap-3 px-4 py-3 text-red-300/70 hover:text-red-200 hover:bg-red-500/10 w-full rounded-xl transition-colors text-sm font-medium"
                >
                    <LogOut className="w-5 h-5" />
                    Sair
                </button>
            </div>
        </aside>
    )
}
