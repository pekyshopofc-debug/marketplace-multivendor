'use client'

import Link from 'next/link'
import Image from 'next/image'
import { Search, MapPin } from 'lucide-react'
import { CartDrawer } from './CartDrawer'
import { UserMenu } from './UserMenu'

export function MainHeader() {
    return (
        <header className="md:sticky md:top-0 z-50 shadow-lg">
            {/* Top Bar - Verde Menta da Marca */}
            <div className="bg-[#6DBBA0]">
                <div className="container mx-auto px-4">
                    {/* Mobile Layout */}
                    <div className="flex md:hidden flex-col py-1 gap-2">
                        <div className="flex items-center justify-between">
                            <Link href="/" className="shrink-0">
                                <Image
                                    src="/logo-pekyshop.png"
                                    alt="PekyShop"
                                    width={150}
                                    height={150}
                                    className="w-[150px] h-[150px] drop-shadow-md"
                                    priority
                                />
                            </Link>

                            <UserMenu />
                            <CartDrawer />
                        </div>

                        <form action="/search" method="GET" className="w-full">
                            <div className="relative">
                                <input
                                    type="text"
                                    name="q"
                                    placeholder="Buscar produtos..."
                                    className="w-full pl-4 pr-10 py-3 rounded-full bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-amber-400 text-sm shadow-md"
                                />
                                <button type="submit" className="absolute right-1.5 top-1.5 bottom-1.5 px-3 bg-[#3D7A5C] hover:bg-[#2D6A4C] rounded-full transition-colors">
                                    <Search className="w-4 h-4 text-white" />
                                </button>
                            </div>
                        </form>
                    </div>

                    {/* Desktop Layout */}
                    <div className="hidden md:flex items-center justify-between py-2 gap-6">
                        <Link href="/" className="flex items-center gap-3 shrink-0">
                            <Image
                                src="/logo-pekyshop.png"
                                alt="PekyShop"
                                width={150}
                                height={150}
                                className="w-[150px] h-[150px] drop-shadow-lg"
                                priority
                            />
                        </Link>

                        <div className="hidden lg:flex items-center gap-1.5 text-white text-sm cursor-pointer hover:text-white/80 bg-white/10 px-3 py-2 rounded-lg">
                            <MapPin className="w-4 h-4" />
                            <span className="font-medium">Informe seu CEP</span>
                        </div>

                        <form action="/search" method="GET" className="flex-1 max-w-2xl">
                            <div className="relative">
                                <input
                                    type="text"
                                    name="q"
                                    placeholder="Buscar no PekyShop"
                                    className="w-full pl-5 pr-14 py-3 rounded-full bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-amber-400 text-sm shadow-md"
                                />
                                <button type="submit" className="absolute right-1.5 top-1.5 bottom-1.5 px-4 bg-[#3D7A5C] hover:bg-[#2D6A4C] rounded-full transition-colors">
                                    <Search className="w-5 h-5 text-white" />
                                </button>
                            </div>
                        </form>

                        <div className="flex items-center gap-2">
                            <UserMenu />
                            <CartDrawer />
                        </div>
                    </div>
                </div>
            </div>
        </header>
    )
}
