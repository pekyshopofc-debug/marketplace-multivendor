'use client'

import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ShoppingBag, Plus } from 'lucide-react'

interface MobileProductGridProps {
    products: any[]
    title?: string
    horizontal?: boolean
}

export function MobileProductGrid({ products, title = "Recomendados", horizontal = false }: MobileProductGridProps) {
    if (!products || products.length === 0) return null

    return (
        <section className="px-4 mb-8">
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-[#1a1a1a] tracking-tight">{title}</h2>
                {horizontal && (
                    <Link href="/search" className="text-xs font-bold text-[#2E7D32] uppercase tracking-wide">
                        Ver todos
                    </Link>
                )}
            </div>

            <div className={horizontal
                ? "flex gap-4 overflow-x-auto pb-6 -mx-4 px-4 snap-x scrollbar-hide"
                : "grid grid-cols-2 gap-3"
            }>
                {products.map((product) => (
                    <div
                        key={product.id}
                        className={`bg-white rounded-[1.5rem] p-2 shadow-[0_2px_15px_rgb(0,0,0,0.06)] border border-gray-100/50 relative group ${horizontal ? 'w-[160px] snap-center shrink-0' : 'w-full'}`}
                    >
                        <Link href={`/product/${product.id}`} className="block relative w-full aspect-[4/5] rounded-[1.2rem] overflow-hidden bg-gray-50 mb-3">
                            {product.image_url ? (
                                <Image
                                    src={product.image_url}
                                    alt={product.title}
                                    fill
                                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                                />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-gray-300">
                                    <ShoppingBag className="w-8 h-8" />
                                </div>
                            )}

                            {/* Floating Action Button (Mini) */}
                            <button className="absolute bottom-2 right-2 w-8 h-8 rounded-full bg-white/90 backdrop-blur text-[#2E7D32] flex items-center justify-center shadow-md active:scale-90 transition-all z-10">
                                <Plus className="w-4 h-4 stroke-[3]" />
                            </button>
                        </Link>

                        <div className="px-1.5 pb-1">
                            <h3 className="text-xs font-semibold text-gray-600 line-clamp-1 mb-1">{product.title}</h3>
                            <div className="flex items-center justify-between">
                                <p className="text-sm font-extrabold text-[#1a1a1a]">
                                    {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(product.price)}
                                </p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    )
}
