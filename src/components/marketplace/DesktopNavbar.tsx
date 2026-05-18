'use client'

import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Search, User, Heart, ShoppingBag, Settings, Menu, ChevronRight } from 'lucide-react'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger
} from "@/components/ui/dropdown-menu"

import { supabase } from '@/lib/db'
import { useCart } from '@/context/CartContext'
import { CartDrawer } from '@/components/CartDrawer'
import { LogOut, Package } from 'lucide-react'

interface DesktopNavbarProps {
    categories?: any[]
}

export function DesktopNavbar({ categories = [] }: DesktopNavbarProps) {
    const [hasActiveLives, setHasActiveLives] = React.useState(false)
    const [isAuthenticated, setIsAuthenticated] = React.useState(false)
    const { cartCount } = useCart()

    // Check auth status (Custom Auth)
    React.useEffect(() => {
        const checkAuth = async () => {
            try {
                const res = await fetch('/api/auth/me')
                const data = await res.json()
                setIsAuthenticated(!!data.user)
            } catch (e) {
                setIsAuthenticated(false)
            }
        }
        checkAuth()
    }, [])

    React.useEffect(() => {
        const checkLives = async () => {
            const { count } = await supabase
                .from('live_shop_settings')
                .select('*', { count: 'exact', head: true })
                .eq('is_active', 1)

            setHasActiveLives((count || 0) > 0)
        }

        checkLives()

        // Optional: Realtime subscription could be added here
        const channel = supabase
            .channel('public:live_shop_settings')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'live_shop_settings' }, () => {
                checkLives()
            })
            .subscribe()

        return () => {
            supabase.removeChannel(channel)
        }
    }, [])

    const handleLogout = async () => {
        try {
            await fetch('/api/auth/logout', { method: 'POST' })
            // Clear cart manualily since context listener is gone
            // We need access to clearCart from context.
            // But we can just reload and clearCache? Or just trust reload.
            // Wait, local storage persists.
            localStorage.removeItem('marketplace_cart')
            localStorage.removeItem('marketplace_cep')
            window.location.reload()
        } catch (error) {
            console.error('Logout error', error)
        }
    }

    return (
        <div className="w-full flex justify-center pt-4 lg:pt-8 pb-4 lg:pb-6 relative z-50">
            {/* Main Pill Container - Responsive Width/Padding */}
            <div className="relative bg-white rounded-full shadow-[0_10px_40px_rgb(0,0,0,0.08)] px-4 lg:px-8 h-16 lg:h-20 flex items-center justify-between gap-4 lg:gap-12 max-w-[1400px] w-[95%] lg:w-full mx-auto transition-all hover:shadow-[0_15px_50px_rgb(0,0,0,0.12)]">

                {/* Left Side: Logo + Mobile Menu Trigger */}
                <div className="flex items-center lg:hidden">
                    {/* Mobile Logo (Floating Breakout - No Container - Pure Image) */}
                    <Link href="/" className="absolute -left-4 top-1/2 -translate-y-1/2 h-24 w-24 z-50 transition-transform active:scale-95">
                        <Image
                            src="/logo-pekyshop.png"
                            alt="PekyShop"
                            fill
                            className="object-contain drop-shadow-2xl"
                            priority
                        />
                    </Link>

                    {/* Spacer for Floating Logo - Reduced to bring Menu closer */}
                    <div className="w-10"></div>

                    {/* Hamburger Menu (Mobile Only - Right of Logo) */}
                    <Sheet>
                        <SheetTrigger asChild>
                            <button className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-500 ml-2">
                                <Menu className="w-7 h-7" />
                            </button>
                        </SheetTrigger>
                        <SheetContent side="left" className="w-[300px] sm:w-[540px]">
                            <SheetHeader className="mb-6 text-left">
                                <SheetTitle className="text-2xl font-bold text-[#2E7D32]">Menu</SheetTitle>
                            </SheetHeader>
                            <ScrollArea className="h-[calc(100vh-100px)] -mr-4 pr-4">
                                <div className="space-y-2">
                                    <Link href="/" className="block p-3 hover:bg-gray-50 rounded-lg text-lg font-medium">Início</Link>
                                    <Link href="/ofertas" className="block p-3 hover:bg-gray-50 rounded-lg text-lg font-medium">Ofertas</Link>
                                    <Link href="/lojas" className="block p-3 hover:bg-gray-50 rounded-lg text-lg font-medium">Lojas</Link>
                                    <div className="mt-4 border-t pt-4">
                                        <p className="text-sm font-bold text-gray-400 uppercase tracking-widest px-3 mb-2">Categorias</p>
                                        {categories.map((cat) => (
                                            <Link key={cat.id} href={`/search?category=${cat.id}`} className="flex items-center justify-between p-3 hover:bg-green-50 rounded-lg text-gray-600 hover:text-green-700 transition-colors">
                                                {cat.name}
                                                <ChevronRight className="w-4 h-4 opacity-50" />
                                            </Link>
                                        ))}
                                    </div>
                                </div>
                            </ScrollArea>
                        </SheetContent>
                    </Sheet>
                </div>

                {/* Desktop Logo Layout (Absolute) */}
                <Link href="/" className="hidden lg:flex absolute left-0 top-1/2 -translate-y-1/2 items-center gap-4 shrink-0 transition-transform hover:scale-105 z-50">
                    <div className="relative w-28 h-28 drop-shadow-md">
                        <Image
                            src="/logo-pekyshop.png"
                            alt="PekyShop"
                            fill
                            className="object-contain"
                        />
                    </div>
                </Link>

                {/* Desktop spacer */}
                <div className="hidden lg:block w-24"></div>

                {/* Central Navigation (Desktop) - Hidden on Mobile */}
                <nav className="hidden lg:flex items-center gap-8 text-lg font-semibold text-gray-600">
                    {/* Categories Drawer Trigger - Slides from LEFT */}
                    <Sheet>
                        <SheetTrigger asChild>
                            <button className="hover:text-[#2E7D32] transition-colors flex items-center gap-2 group">
                                <Menu className="w-6 h-6 text-gray-500 group-hover:text-[#2E7D32] transition-colors" />
                                Categorias
                            </button>
                        </SheetTrigger>
                        <SheetContent side="left" className="w-[400px] sm:w-[540px]">
                            <SheetHeader className="mb-6">
                                <SheetTitle className="text-3xl font-bold text-[#2E7D32]">Categorias</SheetTitle>
                            </SheetHeader>
                            <ScrollArea className="h-[calc(100vh-120px)] pr-4">
                                <div className="grid grid-cols-2 gap-4">
                                    {categories.map((cat) => (
                                        <Link
                                            key={cat.id}
                                            href={`/search?category=${cat.id}`}
                                            className="flex items-center justify-between p-4 rounded-xl bg-gray-50 hover:bg-[#E0F2F1] hover:text-[#2E7D32] transition-all group"
                                        >
                                            <span className="font-medium text-lg">{cat.name}</span>
                                            <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-[#2E7D32] transition-colors" />
                                        </Link>
                                    ))}
                                </div>
                            </ScrollArea>
                        </SheetContent>
                    </Sheet>

                    <Link href="/ofertas" className="hover:text-[#2E7D32] transition-colors">Ofertas</Link>
                    <Link href="/cupons" className="hover:text-[#2E7D32] transition-colors">Cupons</Link>
                    <Link href="/lojas" className="hover:text-[#2E7D32] transition-colors">Lojas</Link>

                    {/* Live Indicator (Desktop) */}
                    {hasActiveLives && (
                        <Link href="/lives" className="flex items-center gap-2 group relative hover:scale-105 transition-transform">
                            <div className="bg-[#EF4444] text-white px-3 py-1.5 rounded-lg flex items-center gap-1 shadow-md shadow-red-200 relative z-10">
                                <span className="text-[10px] font-black tracking-widest uppercase ml-1">LIVE</span>
                                <div className="absolute -right-1.5 top-1/2 -translate-y-1/2 w-0 h-0 border-t-[6px] border-t-transparent border-l-[8px] border-l-[#EF4444] border-b-[6px] border-b-transparent"></div>
                            </div>
                        </Link>
                    )}
                </nav>

                {/* Mobile Central Live Indicator (Absolute Center) */}
                {hasActiveLives && (
                    <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 lg:hidden">
                        <Link href="/lives" className="flex items-center justify-center animate-in fade-in zoom-in duration-300">
                            {/* Wifi Waves Animation */}
                            <div className="absolute -top-3 -left-3 transform scale-75 origin-bottom-right">
                                <span className="absolute inline-flex h-6 w-6 rounded-tl-full border-t-[3px] border-l-[3px] border-red-500 animate-[ping_1.5s_cubic-bezier(0,0,0.2,1)_infinite] opacity-75"></span>
                            </div>

                            <div className="bg-[#EF4444] text-white px-2 py-1 rounded flex items-center gap-1 shadow-sm shadow-red-200 relative z-10">
                                <span className="text-[9px] font-black tracking-widest uppercase">LIVE</span>
                            </div>
                        </Link>
                    </div>
                )}


                {/* Right Actions */}
                <div className="flex items-center gap-2 lg:gap-4 flex-1 lg:flex-none justify-end">
                    {/* Search Pill (Desktop Only) */}
                    <div className="relative hidden xl:block w-72">
                        <input
                            type="text"
                            placeholder="Buscar produtos..."
                            className="w-full bg-gray-100 rounded-full py-2.5 pl-5 pr-10 text-sm focus:outline-none focus:ring-1 focus:ring-[#2E7D32]/50 transition-all placeholder:text-gray-400 font-medium"
                        />
                        <Search className="absolute right-3 top-2.5 w-4 h-4 text-gray-400" />
                    </div>

                    {/* Icons */}
                    <div className="flex items-center gap-1 lg:gap-2 pl-2 lg:border-l border-gray-100">
                        {isAuthenticated ? (
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <button className="w-8 h-8 lg:w-10 lg:h-10 rounded-full hover:bg-gray-50 flex items-center justify-center text-gray-600 transition-colors outline-none focus:ring-2 focus:ring-[#2E7D32]/20">
                                        <User className="w-5 h-5" />
                                    </button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-56 rounded-xl shadow-xl border-gray-100">
                                    <DropdownMenuLabel>Minha Conta</DropdownMenuLabel>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem asChild>
                                        <Link href="/perfil" className="cursor-pointer flex items-center gap-2">
                                            <User className="w-4 h-4" /> Perfil
                                        </Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem asChild>
                                        <Link href="/meus-pedidos" className="cursor-pointer flex items-center gap-2">
                                            <Package className="w-4 h-4" /> Meus Pedidos
                                        </Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem asChild>
                                        <Link href="/favoritos" className="cursor-pointer flex items-center gap-2">
                                            <Heart className="w-4 h-4" /> Favoritos
                                        </Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem
                                        className="text-red-600 focus:text-red-700 cursor-pointer flex items-center gap-2"
                                        onClick={handleLogout}
                                    >
                                        <LogOut className="w-4 h-4" /> Sair
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        ) : (
                            <Link
                                href="/login"
                                className="w-8 h-8 lg:w-10 lg:h-10 rounded-full hover:bg-gray-50 flex items-center justify-center text-gray-600 transition-colors"
                                title="Entrar"
                            >
                                <User className="w-5 h-5" />
                            </Link>
                        )}

                        <Link href="/favoritos" className="w-8 h-8 lg:w-10 lg:h-10 rounded-full hover:bg-gray-50 flex items-center justify-center text-gray-600 transition-colors" title="Meus Favoritos">
                            <Heart className="w-5 h-5" />
                        </Link>

                        {/* Standalone Cart Drawer */}
                        <CartDrawer />
                    </div>
                </div>
            </div>
        </div>
    )
}
