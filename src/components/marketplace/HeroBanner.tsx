'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { ChevronRight, ChevronLeft } from 'lucide-react'

// Mock Data for Banners (In production this would come from Admin > Appearance)
const BANNERS = [
    {
        id: 1,
        image: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?q=80&w=2070&auto=format&fit=crop',
        title: 'Promoção de Verão',
        subtitle: 'Até 50% OFF em Moda Praia',
        color: 'from-blue-600 to-blue-900',
        cta: 'Ver Ofertas'
    },
    {
        id: 2,
        image: 'https://images.unsplash.com/photo-1550009158-9ebf69173e03?q=80&w=2001&auto=format&fit=crop',
        title: 'Eletrônicos em Alta',
        subtitle: 'Tecnologia de ponta para você',
        color: 'from-purple-600 to-indigo-900',
        cta: 'Comprar Agora'
    },
    {
        id: 3,
        image: 'https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?q=80&w=2070&auto=format&fit=crop',
        title: 'Casa & Decoração',
        subtitle: 'Renove seu ambiente com estilo',
        color: 'from-emerald-600 to-teal-900',
        cta: 'Conferir'
    }
]

export function HeroBanner() {
    const [current, setCurrent] = useState(0)

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrent((prev) => (prev + 1) % BANNERS.length)
        }, 5000)
        return () => clearInterval(timer)
    }, [])

    const next = () => setCurrent((prev) => (prev + 1) % BANNERS.length)
    const prev = () => setCurrent((prev) => (prev - 1 + BANNERS.length) % BANNERS.length)

    return (
        <div className="relative w-full h-[280px] md:h-[400px] lg:h-[450px] overflow-hidden rounded-2xl group">
            {/* Slides */}
            <div
                className="flex transition-transform duration-700 ease-out h-full"
                style={{ transform: `translateX(-${current * 100}%)` }}
            >
                {BANNERS.map((banner) => (
                    <div key={banner.id} className="w-full flex-shrink-0 relative h-full">
                        {/* Background Image */}
                        <Image
                            src={banner.image}
                            alt={banner.title}
                            fill
                            className="object-cover"
                            priority
                        />
                        {/* Overlay Gradient */}
                        <div className={`absolute inset-0 bg-gradient-to-r ${banner.color} opacity-80 mix-blend-multiply`} />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

                        {/* Content */}
                        <div className="absolute inset-0 flex items-center p-8 md:p-16">
                            <div className="max-w-xl space-y-4 md:space-y-6 animate-in slide-in-from-left duration-700 fade-in">
                                <h2 className="text-3xl md:text-5xl lg:text-6xl font-bold text-white leading-tight drop-shadow-lg">
                                    {banner.title}
                                </h2>
                                <p className="text-lg md:text-xl text-white/90 font-medium drop-shadow-md">
                                    {banner.subtitle}
                                </p>
                                <Button size="lg" className="bg-white text-gray-900 hover:bg-gray-100 font-bold rounded-full px-8 shadow-xl transition-transform hover:scale-105">
                                    {banner.cta}
                                </Button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Controls */}
            <button
                onClick={prev}
                className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white/40"
            >
                <ChevronLeft className="w-6 h-6" />
            </button>
            <button
                onClick={next}
                className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white/40"
            >
                <ChevronRight className="w-6 h-6" />
            </button>

            {/* Indicators */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                {BANNERS.map((_, idx) => (
                    <button
                        key={idx}
                        onClick={() => setCurrent(idx)}
                        className={`w-2 h-2 rounded-full transition-all ${current === idx ? 'bg-white w-6' : 'bg-white/50'}`}
                    />
                ))}
            </div>
        </div>
    )
}
