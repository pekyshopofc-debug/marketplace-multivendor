'use client'

import React, { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { supabase } from '@/lib/db'
import { Button } from '@/components/ui/button'

const DEFAULT_SLIDES = [
    {
        id: 'default-1',
        image_url: "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?q=80&w=2070&auto=format&fit=crop",
        title: "Coleção Verão '24: Abrace o Sol",
        subtitle: "Descubra estilos leves e confortáveis para aproveitar os seus dias mais quentes com elegância.",
        badge: "Nova Coleção",
        link: "/search?q=verao",
        accent_color: "#57BCA5"
    }
]

export function Hero() {
    const [slides, setSlides] = useState<any[]>([])
    const [currentSlide, setCurrentSlide] = useState(0)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchBanners = async () => {
            const { data } = await supabase
                .from('homepage_banners')
                .select('*')
                .eq('is_active', true)
                .order('order_index', { ascending: true })

            if (data && data.length > 0) {
                setSlides(data)
            } else {
                setSlides(DEFAULT_SLIDES)
            }
            setLoading(false)
        }

        fetchBanners()
    }, [])

    useEffect(() => {
        if (slides.length <= 1) return
        const timer = setInterval(() => {
            setCurrentSlide((prev) => (prev + 1) % slides.length)
        }, 6000)
        return () => clearInterval(timer)
    }, [slides.length])

    if (loading) return (
        <div className="w-full aspect-[16/10] md:h-[500px] bg-gray-100 animate-pulse rounded-[2rem] md:rounded-[3.5rem]" />
    )

    if (slides.length === 0) return null

    const slide = slides[currentSlide]

    return (
        <div className="w-full mb-6 md:mb-12">
            <div className="relative w-full aspect-[4/5] xs:aspect-[16/10] md:aspect-auto md:h-[550px] rounded-[2rem] md:rounded-[3.5rem] overflow-hidden shadow-lg md:shadow-[0_20px_60px_rgb(0,0,0,0.15)] bg-gray-50 group">

                {/* Background Image */}
                <div key={slide.id} className="absolute inset-0 animate-in fade-in duration-1000">
                    <Image
                        src={slide.image_url}
                        alt={slide.title}
                        fill
                        className="object-cover object-center md:object-[center_30%] group-hover:scale-105 transition-transform duration-[3000ms]"
                        priority
                    />
                </div>

                {/* Content Overlay - Adaptive Gradient & Positioning */}
                <div className="absolute inset-0 flex flex-col justify-end md:justify-center p-6 md:p-0
                    bg-gradient-to-t from-black/80 via-black/20 to-transparent
                    md:bg-gradient-to-r md:from-[#FDFDFD] md:via-[#FDFDFD]/80 md:to-transparent"
                >
                    <div className="md:pl-24 md:pr-8 md:max-w-3xl relative z-20 flex flex-col items-start">

                        {/* Badge */}
                        <span
                            key={`badge-${slide.id}`}
                            className="inline-block px-3 py-1 md:px-4 md:py-1.5 bg-white/95 md:bg-white/80 backdrop-blur 
                            text-[10px] md:text-xs font-bold rounded-full mb-3 md:mb-6 shadow-sm uppercase tracking-wider 
                            animate-in slide-in-from-left-4 duration-500 fade-in
                            text-black"
                            style={{ color: slide.accent_color }}
                        >
                            {slide.badge || 'Destaque'}
                        </span>

                        {/* Title */}
                        <h1
                            key={`title-${slide.id}`}
                            className="text-3xl md:text-6xl lg:text-7xl font-extrabold leading-[1.1] mb-2 md:mb-6 tracking-tight 
                            animate-in slide-in-from-bottom-4 md:slide-in-from-left-8 duration-700 fade-in
                            text-white md:text-[#1a1a1a] drop-shadow-md md:drop-shadow-none font-heading"
                            dangerouslySetInnerHTML={{ __html: slide.title }}
                        />

                        {/* Subtitle */}
                        <p
                            key={`desc-${slide.id}`}
                            className="text-sm md:text-lg mb-6 md:mb-10 font-medium leading-relaxed max-w-[90%] md:max-w-lg
                            animate-in slide-in-from-bottom-6 md:slide-in-from-left-12 duration-900 fade-in
                            text-white/90 md:text-gray-600 line-clamp-3 md:line-clamp-none"
                        >
                            {slide.subtitle}
                        </p>

                        {/* CTA Button */}
                        <Link
                            href={slide.link || '/'}
                            className="inline-flex items-center gap-3 text-white font-bold py-3 px-8 md:py-4 md:px-10 rounded-full shadow-xl hover:shadow-2xl hover:-translate-y-1 active:scale-95 transition-all duration-300 text-sm md:text-lg z-30 group/btn"
                            style={{ backgroundColor: slide.accent_color || '#1a1a1a' }}
                        >
                            Explorar Ofertas
                            <ArrowRight className="w-4 h-4 md:w-5 md:h-5 group-hover/btn:translate-x-1 transition-transform" />
                        </Link>
                    </div>
                </div>

                {/* Navigation Dots */}
                {slides.length > 1 && (
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 md:bottom-8 md:left-24 md:translate-x-0 flex gap-2 md:gap-3 z-30">
                        {slides.map((_, idx) => (
                            <button
                                key={idx}
                                onClick={() => setCurrentSlide(idx)}
                                className={`h-1.5 md:h-3 rounded-full transition-all duration-500 shadow-sm 
                                    ${idx === currentSlide
                                        ? 'w-6 md:w-10 bg-white md:bg-[#1a1a1a]'
                                        : 'w-1.5 md:w-3 bg-white/50 md:bg-[#1a1a1a]/20 hover:bg-white/80 md:hover:bg-[#1a1a1a]/40'
                                    }`}
                                aria-label={`Go to slide ${idx + 1}`}
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}
