"use client"

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, Search, ShoppingBag, User, FileText } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useCart } from '@/context/CartContext'

export function MarketplaceMobileNav() {
    const pathname = usePathname()
    const { items } = useCart()

    // Only show on home page or search page or main sections
    // Hide if inside a store or live shop (which have their own navs)
    if (pathname.startsWith('/loja/')) return null

    const navItems = [
        {
            label: 'Início',
            href: '/',
            icon: Home,
            isActive: pathname === '/'
        },
        {
            label: 'Buscar',
            href: '/search',
            icon: Search,
            isActive: pathname === '/search'
        },
        {
            label: 'Carrinho',
            href: '/cart',
            icon: ShoppingBag,
            isActive: false,
            isFloating: true,
            badge: items.length
        },
        {
            label: 'Pedidos',
            href: '/meus-pedidos',
            icon: FileText, // Importing FileText
            isActive: pathname === '/meus-pedidos'
        },
        {
            label: 'Conta',
            href: '/profile',
            icon: User,
            isActive: pathname === '/profile'
        }
    ]

    return (
        <div className="fixed bottom-6 left-4 right-4 h-16 bg-white/95 backdrop-blur-xl rounded-2xl shadow-[0_8px_32px_rgba(0,0,0,0.12)] border border-white/50 md:hidden z-50 flex items-center justify-between px-6">
            {navItems.map((item, index) => {
                if (item.isFloating) {
                    return (
                        <div key={item.label} className="relative w-12 flex justify-center">
                            <Link
                                href={item.href}
                                className="absolute -top-10 bg-[#2E7D32] w-14 h-14 rounded-full flex items-center justify-center shadow-[0_8px_16px_rgba(46,125,50,0.4)] border-[4px] border-[#FDFDFD] transform active:scale-95 transition-all text-white"
                            >
                                <item.icon className="w-6 h-6 fill-current" />
                                {item.badge ? (
                                    <span className="absolute -top-0 -right-0 bg-red-500 text-white text-[10px] w-5 h-5 flex items-center justify-center rounded-full font-bold border-2 border-[#FDFDFD]">
                                        {item.badge}
                                    </span>
                                ) : null}
                            </Link>
                        </div>
                    )
                }

                return (
                    <Link
                        key={item.label}
                        href={item.href}
                        className={cn(
                            "flex flex-col items-center gap-1 transition-all duration-200",
                            item.isActive
                                ? "text-[#2E7D32] -translate-y-1"
                                : "text-gray-400 hover:text-gray-600"
                        )}
                    >
                        <item.icon className={cn(
                            "w-6 h-6 transition-all",
                            item.isActive && "fill-current scale-110"
                        )} />
                        {item.isActive && (
                            <span className="w-1 h-1 rounded-full bg-[#2E7D32] absolute -bottom-2" />
                        )}
                    </Link>
                )
            })}
        </div>
    )
}
