"use client"

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, Search, Grid, Video } from 'lucide-react'
import { cn } from '@/lib/utils'

interface StoreMobileNavProps {
    storeSlug: string
    isLive: boolean
}

export function StoreMobileNav({ storeSlug, isLive }: StoreMobileNavProps) {
    const pathname = usePathname()

    const navItems = [
        {
            label: 'Início',
            href: `/loja/${storeSlug}`,
            icon: Home,
            isActive: pathname === `/loja/${storeSlug}`
        },
        {
            label: 'Buscar',
            href: `/loja/${storeSlug}#search`, // Placeholder for now
            icon: Search,
            isActive: false
        },
        {
            label: 'Categorias',
            href: `/loja/${storeSlug}#categories`, // Placeholder
            icon: Grid,
            isActive: false
        }
    ]

    return (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 py-2 px-6 pb-safe md:hidden z-50 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
            <div className="flex items-center justify-between">
                {navItems.map((item) => (
                    <Link
                        key={item.label}
                        href={item.href}
                        className={cn(
                            "flex flex-col items-center gap-1 min-w-[64px]",
                            item.isActive ? "text-[var(--store-primary)]" : "text-gray-400 hover:text-gray-600"
                        )}
                    >
                        <item.icon className={cn("w-6 h-6", item.isActive && "fill-current")} />
                        <span className="text-[10px] font-medium">{item.label}</span>
                    </Link>
                ))}

                {isLive && (
                    <Link
                        href={`/loja/${storeSlug}/live`}
                        className="flex flex-col items-center gap-1 min-w-[64px] text-red-500 animate-pulse"
                    >
                        <div className="relative">
                            <Video className="w-6 h-6" />
                            <span className="absolute -top-1 -right-1 flex h-3 w-3">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                            </span>
                        </div>
                        <span className="text-[10px] font-bold">Ao Vivo</span>
                    </Link>
                )}
            </div>
        </div>
    )
}
