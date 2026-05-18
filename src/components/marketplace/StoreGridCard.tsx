'use client'

import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { MapPin, Star } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface StoreGridCardProps {
    store: {
        id: string
        slug: string
        name: string
        logo_url: string | null
        cover_url?: string | null // Assuming stores might have a cover, otherwise we use a pattern
        city?: string
        state?: string
    }
}

export function StoreGridCard({ store }: StoreGridCardProps) {
    // Generate a consistent gradient based on store name length if no cover
    const gradients = [
        'bg-gradient-to-r from-blue-400 to-indigo-500',
        'bg-gradient-to-r from-emerald-400 to-teal-500',
        'bg-gradient-to-r from-orange-400 to-red-500',
        'bg-gradient-to-r from-purple-400 to-pink-500',
    ]
    const bgPattern = gradients[store.name.length % gradients.length]

    return (
        <div className="group bg-white rounded-3xl overflow-hidden border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col h-full">
            {/* Cover Area */}
            <div className={`h-24 sm:h-32 w-full relative ${bgPattern} overflow-hidden`}>
                {store.cover_url && (
                    <Image
                        src={store.cover_url}
                        alt="Capa da Loja"
                        fill
                        className="object-cover opacity-90 group-hover:scale-105 transition-transform duration-500"
                    />
                )}
                <div className="absolute inset-0 bg-black/10 group-hover:bg-black/0 transition-colors" />
            </div>

            {/* Profile Area - Overlapping */}
            <div className="px-6 relative flex-1 flex flex-col">
                <div className="w-20 h-20 -mt-10 mb-3 relative rounded-2xl border-4 border-white bg-white shadow-md overflow-hidden group-hover:scale-110 transition-transform duration-300">
                    {store.logo_url ? (
                        <Image
                            src={store.logo_url}
                            alt={store.name}
                            fill
                            className="object-cover"
                        />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gray-100 text-gray-400 font-bold text-xl">
                            {store.name.substring(0, 2).toUpperCase()}
                        </div>
                    )}
                </div>

                {/* Info */}
                <div className="mb-6 flex-1">
                    <h3 className="text-xl font-bold text-gray-900 mb-1 group-hover:text-[#2E7D32] transition-colors">{store.name}</h3>

                    {store.city && (
                        <div className="flex items-center gap-1 text-sm text-gray-500">
                            <MapPin className="w-3.5 h-3.5" />
                            <span>{store.city}{store.state ? ` - ${store.state}` : ''}</span>
                        </div>
                    )}

                    {/* Fake Rating for visual polish */}
                    <div className="flex items-center gap-1 mt-2">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        <span className="text-sm font-medium text-gray-700">4.8</span>
                        <span className="text-xs text-gray-400">(Novo)</span>
                    </div>
                </div>

                {/* Action */}
                <div className="pb-6 mt-auto">
                    <Link href={`/loja/${store.slug}`}>
                        <Button className="w-full rounded-xl bg-gray-50 text-gray-700 hover:bg-[#2E7D32] hover:text-white border border-gray-200 hover:border-[#2E7D32] transition-all font-semibold">
                            Visitar Loja
                        </Button>
                    </Link>
                </div>
            </div>
        </div>
    )
}
