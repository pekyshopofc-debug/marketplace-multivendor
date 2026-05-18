'use client'

import React from 'react'
import Link from 'next/link'
import { ShoppingBag } from 'lucide-react'

interface MobileCategoriesProps {
    categories: any[]
}

export function MobileCategories({ categories }: MobileCategoriesProps) {
    if (!categories || categories.length === 0) return null

    return (
        <div className="mb-0 pt-2 pb-6 px-4">
            <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                Categorias
            </h2>
            <div className="flex gap-3 overflow-x-auto pb-2 -mx-4 px-4 scrollbar-hide snap-x">
                {categories.map((cat) => (
                    <Link
                        key={cat.id}
                        href={`/search?category=${cat.id}`}
                        className="snap-start shrink-0 flex flex-col items-center gap-2 group"
                    >
                        <div className="w-16 h-16 rounded-[1.2rem] bg-white border border-gray-100 shadow-[0_4px_12px_rgba(0,0,0,0.04)] flex items-center justify-center text-2xl group-active:scale-95 transition-transform overflow-hidden relative">
                            {/* Optional: Add gradient overlay on hover/active if needed, keeping it clean for now */}
                            <span className="relative z-10 text-xl font-bold text-gray-700 group-hover:text-[#2E7D32] transition-colors">
                                {cat.name.charAt(0).toUpperCase()}
                            </span>
                            <div className="absolute inset-0 bg-gray-50 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                        <span className="text-[11px] font-semibold text-gray-600 text-center max-w-[64px] leading-tight line-clamp-1 group-hover:text-[#2E7D32] transition-colors">
                            {cat.name}
                        </span>
                    </Link>
                ))}
            </div>
        </div>
    )
}
