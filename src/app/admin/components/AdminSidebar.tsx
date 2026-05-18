'use client'

import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import {
    LayoutDashboard,
    Store,
    Package,
    CreditCard,
    Ticket,
    Settings,
    LogOut,
    Sparkles,
    Filter,
    ShoppingBag,
    Layers,
    Users,
    BarChart3,
    Truck,
    FileText,
    HelpCircle,
    ArrowLeft
} from 'lucide-react'

const menuItems = [
    { href: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { href: '/admin/ai-assistant', icon: Sparkles, label: 'Assistente IA' },
    { href: '/admin/funnels', icon: Filter, label: 'Funil de Captação' },
    { href: '/admin/marketplace', icon: ShoppingBag, label: 'Marketplace' },
    { href: '/admin/landing', icon: Layers, label: 'Gerenciar Landing' },
    { href: '/admin/stores', icon: Users, label: 'Lojistas' },
    { href: '/admin/plans', icon: CreditCard, label: 'Planos' },
    { href: '/admin/vouchers', icon: Ticket, label: 'Vouchers' },
    { href: '/admin/reports', icon: BarChart3, label: 'Relatórios' },
    { href: '/admin/services', icon: Package, label: 'Serviços' },
    { href: '/admin/delivery-config', icon: Truck, label: 'Config. Entregas' },
    { href: '/admin/legal-config', icon: FileText, label: 'Config. Legais' },
    { href: '/admin/settings', icon: Settings, label: 'Configurações' },
]

export default function AdminSidebar() {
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
                        <p className="text-xs text-[#57BCA5] mt-1.5 font-bold tracking-widest uppercase opacity-90">Command Center</p>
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
                    href="/admin/faq"
                    className="flex items-center gap-3 px-4 py-3 text-emerald-200/70 hover:text-white hover:bg-white/5 w-full rounded-xl transition-all font-medium group"
                >
                    <HelpCircle className="w-5 h-5 group-hover:scale-110 transition-transform" />
                    Ajuda & Suporte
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
