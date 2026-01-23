'use client'

import Link from 'next/link'
import Image from 'next/image'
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
    { label: 'Pedidos', icon: ShoppingCart, href: '/seller/orders' },
    { label: 'Funcionários', icon: Users, href: '/seller/employees' },
    { label: 'Entregas', icon: Truck, href: '/seller/shipping' },
    { label: 'Financeiro', icon: DollarSign, href: '/seller/finance' },
    { label: 'Estatísticas', icon: BarChart3, href: '/seller/stats' },
    { label: 'Minha Loja', icon: Store, href: '/seller/settings' },
    { label: 'Config. Impressão', icon: Printer, href: '/seller/print-settings' },
    { label: 'Live Shop', icon: Video, href: '/seller/live-shop' },
    { label: 'Config. Legais', icon: ScrollText, href: '/seller/legal-settings' },
    { label: 'Ofertas Relâmpago', icon: Zap, href: '/seller/flash-offers' },
    { label: 'Assistente IA', icon: Sparkles, href: '/seller/ai-assistant' },
]

export default function SellerSidebar() {
    const pathname = usePathname()

    return (
        <aside className="w-72 bg-[#1B3326] h-screen fixed left-0 top-0 overflow-y-auto flex flex-col z-50 shadow-2xl border-r border-[#2E4F3E]/50 transition-all duration-300 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:bg-emerald-800/50 [&::-webkit-scrollbar-track]:bg-transparent hover:[&::-webkit-scrollbar-thumb]:bg-emerald-600/80">
            <div className="p-8">
                <div className="flex items-center gap-4 mb-10 pl-2">
                    <div className="w-12 h-12 relative bg-white/10 rounded-2xl p-2 backdrop-blur-sm border border-white/10 shadow-lg">
                        <Image src="/logo-pekyshop.png" alt="PekyShop" fill className="object-contain p-1" />
                    </div>
                    <div>
                        <h1 className="font-extrabold text-xl text-white font-heading leading-none tracking-tight">PekyShop</h1>
                        <p className="text-xs text-[#57BCA5] mt-1.5 font-bold tracking-widest uppercase opacity-90">Painel Lojista</p>
                    </div>
                </div>

                <nav className="space-y-1.5">
                    {menuItems.map((item) => {
                        const isActive = pathname?.startsWith(item.href)
                        const Icon = item.icon

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`flex items-center gap-4 px-5 py-3.5 rounded-xl transition-all duration-300 text-sm font-bold relative overflow-hidden group ${isActive
                                    ? 'bg-gradient-to-r from-[#57BCA5] to-[#4aa892] text-white shadow-lg shadow-emerald-900/20 translate-x-1'
                                    : 'text-emerald-100/60 hover:bg-white/5 hover:text-white hover:pl-6'
                                    }`}
                            >
                                <Icon className={`w-5 h-5 transition-transform duration-300 ${isActive ? 'scale-110' : 'group-hover:scale-110'}`} />
                                <span>{item.label}</span>
                                {isActive && <div className="absolute right-3 w-1.5 h-1.5 bg-white rounded-full animate-pulse" />}
                            </Link>
                        )
                    })}
                </nav>
            </div>

            <div className="mt-auto p-6 border-t border-[#2E4F3E]/50 space-y-3 bg-[#15291E]">
                <Link
                    href="/"
                    className="flex items-center gap-3 px-4 py-3 text-emerald-200/70 hover:text-white hover:bg-white/5 w-full rounded-xl transition-all font-medium group"
                >
                    <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
                    Voltar à Vitrine
                </Link>

                <button
                    onClick={async () => {
                        await fetch('/api/auth/logout', { method: 'POST' })
                        window.location.href = '/login'
                    }}
                    className="flex items-center gap-3 px-4 py-3 text-red-300/70 hover:text-red-100 hover:bg-red-500/20 w-full rounded-xl transition-all font-bold"
                >
                    <LogOut className="w-5 h-5" />
                    Sair
                </button>
            </div>
        </aside>
    )
}
