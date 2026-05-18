'use client'

import React, { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { supabase } from '@/lib/db'

const DEFAULT_SLIDES = [
    {
        id: 'default-1',
        image_url: "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?q=80&w=2070&auto=format&fit=crop",
        title: "Volta às Aulas",
        subtitle: "Material escolar com até 50% OFF.",
        badge: "Ofertas",
        link: "/search?q=aulas",
        accent_color: "#f59e0b" // Orange/Amber
    }
]

export function MobileHero() {
    const [slides, setSlides] = useState<any[]>([])
    const [currentSlide, setCurrentSlide] = useState(0)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchBanners = async () => {
            // In real app, we fetch from DB. For now, using default to match image 2 exact look if DB empty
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
        }, 5000)
        return () => clearInterval(timer)
    }, [slides.length])

    if (loading) return <div className="w-full h-[400px] bg-gray-100 animate-pulse rounded-[2rem] mx-auto mt-4" />
    if (slides.length === 0) return null

    const slide = slides[currentSlide]

    return (
        <div className="w-full mb-6">
            <div className="relative w-full aspect-[16/9] max-h-[350px] rounded-[2rem] overflow-hidden shadow-lg bg-gray-50">
                {/* Image */}
                <div key={slide.id} className="absolute inset-0 animate-in fade-in duration-700">
                    <Image
                        src={slide.image_url}
                        alt={slide.title}
                        fill
                        className="object-cover object-center"
                        priority
                    />
                </div>

                {/* Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent flex flex-col justify-end p-6 pb-6">

                    {/* Badge */}
                    <span
                        className="self-start inline-block px-3 py-1 bg-white/95 backdrop-blur text-[10px] font-bold rounded-full mb-2 shadow-sm uppercase tracking-wider text-[#d97706]"
                    >
                        {slide.badge || 'Ofertas'}
                    </span>

                    {/* Title */}
                    <h1
                        className="text-2xl font-extrabold text-white leading-tight mb-2 drop-shadow-md tracking-tight"
                        dangerouslySetInnerHTML={{ __html: slide.title }}
                    />

                    {/* Subtitle */}
                    <p className="text-white/95 text-sm font-medium mb-4 line-clamp-2 max-w-[90%]">
                        {slide.subtitle}
                    </p>

                    {/* Button */}
                    <Link
                        href={slide.link || '/'}
                        className="inline-flex items-center justify-center gap-2 bg-[#f59e0b] hover:bg-[#d97706] text-white font-bold py-2.5 px-6 rounded-full shadow-lg active:scale-95 transition-all text-sm self-start"
                    >
                        Explorar
                        <ArrowRight className="w-4 h-4" />
                    </Link>
                </div>

                {/* Dots */}
                {slides.length > 1 && (
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5 z-20">
                        {slides.map((_, idx) => (
                            <button
                                key={idx}
                                onClick={() => setCurrentSlide(idx)}
                                className={`h-1.5 rounded-full transition-all duration-300 shadow-sm ${idx === currentSlide ? 'w-6 bg-white' : 'w-1.5 bg-white/50'}`}
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}
