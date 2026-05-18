'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Search, ArrowRight } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'

export function ModernHero() {
    const [isSearchOpen, setIsSearchOpen] = useState(false)
    const [searchQuery, setSearchQuery] = useState('')
    const router = useRouter()

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault()
        if (searchQuery.trim()) {
            router.push(`/search?q=${encodeURIComponent(searchQuery)}`)
        }
    }

    return (
        <div className="relative w-full h-[480px] md:h-[550px] overflow-hidden rounded-b-[2.5rem] shadow-lg">
            {/* Background Image */}
            <div className="absolute inset-0">
                <Image
                    src="https://images.unsplash.com/photo-1523381210434-271e8be1f52b?q=80&w=2070&auto=format&fit=crop"
                    alt="Summer Collection"
                    fill
                    className="object-cover brightness-[0.85] md:brightness-90"
                    priority
                />
                <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-[#FDFDFD] to-transparent"></div>
            </div>

            {/* Big Floating Logo + Text (No Badge - XXL Size) */}
            <div className="absolute top-6 left-6 z-50 flex items-center gap-2">
                <Image
                    src="/logo-pekyshop.png"
                    alt="PekyShop"
                    width={192}
                    height={192}
                    className="w-28 h-28 md:w-36 md:h-36 object-contain drop-shadow-xl hover:scale-105 transition-transform duration-300 cursor-pointer"
                />
                <div className="flex flex-col drop-shadow-lg pt-2">
                    <span className="font-bold text-white text-3xl md:text-5xl tracking-tighter leading-none">PekyShop</span>
                    <span className="text-white/90 text-[10px] md:text-xs font-medium tracking-[0.2em] uppercase ml-1">Marketplace</span>
                </div>
            </div>

            {/* Hero Content */}
            <div className="absolute bottom-12 left-6 right-6 z-20">
                <span className="inline-block px-3 py-1 bg-[#FFC107] text-black text-xs font-bold rounded-full mb-4 shadow-sm uppercase tracking-wider">
                    Chegou a Hora
                </span>
                <h1 className="text-4xl md:text-6xl font-bold text-white drop-shadow-lg leading-tight mb-3">
                    Summer <br /> Vibes Only
                </h1>
                <p className="text-white/90 text-sm md:text-lg font-medium mb-6 max-w-[90%] drop-shadow-md">
                    Descubra a nova coleção de verão com até 50% OFF.
                </p>
                <button className="bg-white text-[#2E7D32] font-bold py-3.5 px-8 rounded-full shadow-lg hover:shadow-xl hover:scale-105 transition-all flex items-center gap-2">
                    Comprar Agora
                    <ArrowRight className="w-4 h-4" />
                </button>
            </div>
        </div>
    )
}
