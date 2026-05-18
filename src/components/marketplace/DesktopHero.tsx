'use client'

import React, { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { supabase } from '@/lib/db'

// Fallback slides in case DB is empty
const DEFAULT_SLIDES = [
    {
        id: 'default-1',
        image_url: "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?q=80&w=2070&auto=format&fit=crop",
        title: "Coleção Verão '24: Abrace o Sol",
        subtitle: "Descubra estilos leves para seus dias mais quentes.",
        badge: "Nova Coleção",
        link: "/search?q=verao",
        accent_color: "#57BCA5"
    }
]

export function DesktopHero() {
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

    // Auto-play
    useEffect(() => {
        if (slides.length <= 1) return

        const timer = setInterval(() => {
            setCurrentSlide((prev) => (prev + 1) % slides.length)
        }, 5000)
        return () => clearInterval(timer)
    }, [slides.length])

    if (loading) return <div className="container mx-auto px-6 h-[500px] bg-gray-100 rounded-[3.5rem] animate-pulse mb-12" />
    if (slides.length === 0) return null

    const slide = slides[currentSlide]

    return (
        <div className="container mx-auto px-6 mb-12">
            <div className="relative w-full h-[500px] rounded-[3.5rem] overflow-hidden shadow-[0_20px_60px_rgb(0,0,0,0.15)] group bg-gray-100">

                {/* Background Image with Transition */}
                <div key={slide.id} className="absolute inset-0 animate-in fade-in duration-1000">
                    <Image
                        src={slide.image_url}
                        alt={slide.title}
                        fill
                        className="object-cover object-center group-hover:scale-105 transition-transform duration-[2000ms]"
                        priority
                    />
                </div>

                {/* Content Overlay - Clean and Minimal */}
                <div className="absolute inset-0 bg-gradient-to-r from-[#FDFDFD] via-[#FDFDFD]/70 to-transparent flex items-center">
                    <div className="pl-20 pr-8 max-w-2xl relative z-20">
                        {/* Badge */}
                        <span
                            key={`badge-${slide.id}`}
                            className="inline-block px-4 py-1.5 bg-white/80 backdrop-blur text-xs font-bold rounded-full mb-6 shadow-sm uppercase tracking-wider animate-in slide-in-from-left-4 duration-500 fade-in"
                            style={{ color: slide.accent_color }}
                        >
                            {slide.badge || 'Destaque'}
                        </span>

                        {/* Title */}
                        <h1
                            key={`title-${slide.id}`}
                            className="text-6xl font-extrabold text-[#1a1a1a] leading-tight mb-6 tracking-tight animate-in slide-in-from-left-8 duration-700 fade-in"
                            dangerouslySetInnerHTML={{ __html: slide.title.replace(':', ':<br/>') }}
                        />

                        {/* Subtitle */}
                        <p
                            key={`desc-${slide.id}`}
                            className="text-gray-700 text-lg mb-10 max-w-md font-medium leading-relaxed animate-in slide-in-from-left-12 duration-900 fade-in"
                        >
                            {slide.subtitle}
                        </p>
                    </div>
                </div>

                {/* Floating CTA Button */}
                <Link
                    href={slide.link || '/'}
                    className="absolute bottom-10 right-10 inline-flex items-center gap-3 text-white font-bold py-4 px-10 rounded-full shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 text-lg z-30 group/btn"
                    style={{ backgroundColor: slide.accent_color || '#000' }}
                >
                    Explorar
                    <ArrowRight className="w-5 h-5 group-hover/btn:translate-x-1 transition-transform" />
                </Link>

                {/* Navigation Dots */}
                {slides.length > 1 && (
                    <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-3 z-30">
                        {slides.map((_, idx) => (
                            <button
                                key={idx}
                                onClick={() => setCurrentSlide(idx)}
                                className={`h-3 rounded-full transition-all duration-300 shadow-sm ${idx === currentSlide ? 'w-10 bg-[#1a1a1a]' : 'w-3 bg-[#1a1a1a]/20 hover:bg-[#1a1a1a]/40'}`}
                                aria-label={`Go to slide ${idx + 1}`}
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}

