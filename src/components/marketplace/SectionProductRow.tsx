'use client'

import React, { useRef } from 'react'
import { ProductCard } from '@/components/marketplace/ProductCard'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface SectionProductRowProps {
    title: string
    products: any[]
}

export function SectionProductRow({ title, products }: SectionProductRowProps) {
    const scrollContainerRef = useRef<HTMLDivElement>(null)

    if (!products || products.length === 0) return null

    const scroll = (direction: 'left' | 'right') => {
        if (scrollContainerRef.current) {
            const scrollAmount = 400 // Adjust scroll distance
            const newScrollLeft = direction === 'left'
                ? scrollContainerRef.current.scrollLeft - scrollAmount
                : scrollContainerRef.current.scrollLeft + scrollAmount

            scrollContainerRef.current.scrollTo({
                left: newScrollLeft,
                behavior: 'smooth'
            })
        }
    }

    return (
        <section className="container mx-auto px-0 md:px-6 mb-8 md:mb-16 relative group">
            <div className="flex items-center gap-2 mb-4 md:mb-6 px-4 md:px-0">
                {/* Decorative Arrows like in screenshot */}
                <div className="text-red-500 font-bold text-xl tracking-tighter hidden md:block">
                    ➜
                </div>
                <h2 className="text-xl md:text-2xl font-bold text-gray-800">{title}</h2>
            </div>

            <div className="relative">
                {/* Left Arrow */}
                <Button
                    variant="outline"
                    size="icon"
                    className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 z-20 rounded-full bg-[#FFC107] border-[#FFC107] text-[#1a1a1a] shadow-[0_4px_14px_rgba(0,0,0,0.1)] hidden lg:flex opacity-0 group-hover:opacity-100 transition-all disabled:opacity-0 hover:bg-[#FFD54F] hover:scale-110 hover:shadow-lg"
                    onClick={() => scroll('left')}
                >
                    <ChevronLeft className="w-6 h-6" />
                </Button>

                {/* Scroll Container */}
                <div
                    ref={scrollContainerRef}
                    className="flex gap-4 md:gap-6 overflow-x-auto pb-4 px-4 md:px-0 scrollbar-hide snap-x scroll-smooth"
                    style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                >
                    {products.map((product, index) => (
                        <div
                            key={product.id}
                            className="w-[150px] shrink-0 snap-center md:w-[240px] h-full animate-in fade-in slide-in-from-bottom-8 duration-700 fill-mode-both"
                            style={{ animationDelay: `${index * 50}ms` }}
                        >
                            <ProductCard product={product} />
                        </div>
                    ))}
                </div>

                {/* Right Arrow */}
                <Button
                    variant="outline"
                    size="icon"
                    className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 z-20 rounded-full bg-[#FFC107] border-[#FFC107] text-[#1a1a1a] shadow-[0_4px_14px_rgba(0,0,0,0.1)] hidden lg:flex opacity-0 group-hover:opacity-100 transition-all hover:bg-[#FFD54F] hover:scale-110 hover:shadow-lg"
                    onClick={() => scroll('right')}
                >
                    <ChevronRight className="w-6 h-6" />
                </Button>
            </div>
        </section>
    )
}
