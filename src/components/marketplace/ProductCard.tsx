'use client'

import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ShoppingCart, Heart } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useCart } from '@/context/CartContext'

export interface Product {
    id: string
    store_id: string
    title: string
    slug: string
    price: number
    image_url: string
    quantity?: number
    category_name?: string
}

export function ProductCard({ product }: { product: Product }) {
    const { addToCart } = useCart()

    const handleAdd = (e: React.MouseEvent) => {
        e.preventDefault()
        e.stopPropagation()
        addToCart({
            id: product.id, // Placeholder, overwritten by context
            product_id: product.id,
            store_id: product.store_id,
            title: product.title,
            price: product.price,
            image_url: product.image_url,
            // Mock Dimensions for Shipping Calc
            weight: 1,
            width: 20,
            height: 20,
            length: 20
        })
    }

    return (
        <Link
            href={`/product/${product.slug}`}
            className="group bg-white rounded-xl border border-gray-100 hover:border-blue-100 shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col overflow-hidden h-full"
        >
            {/* Image Area */}
            <div className="aspect-[4/5] relative bg-gray-50 overflow-hidden">
                {product.image_url ? (
                    <Image
                        src={product.image_url}
                        alt={product.title}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-110"
                        sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-300">
                        SEM FOTO
                    </div>
                )}

                {/* Overlay actions */}
                <div className="absolute top-3 right-3 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity translate-x-4 group-hover:translate-x-0 duration-300">
                    <Button size="icon" variant="secondary" className="rounded-full shadow-md h-8 w-8 bg-white/90 backdrop-blur hover:text-red-500 hover:bg-white" onClick={(e) => e.preventDefault()}>
                        <Heart className="w-4 h-4" />
                    </Button>
                </div>

                {/* Quick Add Button (Mobile/Desktop) */}
                <div className="absolute bottom-3 right-3 left-3 opacity-0 group-hover:opacity-100 transition-all translate-y-4 group-hover:translate-y-0 duration-300">
                    <Button
                        onClick={handleAdd}
                        className="w-full bg-white/95 backdrop-blur text-gray-900 hover:bg-blue-600 hover:text-white font-semibold shadow-lg text-xs h-9"
                        variant="ghost"
                    >
                        <ShoppingCart className="w-3.5 h-3.5 mr-2" />
                        Adicionar
                    </Button>
                </div>
            </div>

            {/* Info Area */}
            <div className="p-4 flex flex-col flex-1 gap-1">
                {product.category_name && (
                    <span className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold">
                        {product.category_name}
                    </span>
                )}
                <h3 className="font-medium text-gray-700 text-sm line-clamp-2 leading-relaxed group-hover:text-blue-700 transition-colors">
                    {product.title}
                </h3>
                <div className="mt-auto pt-2 flex items-end justify-between">
                    <div>
                        <span className="block text-[10px] text-gray-400 line-through">
                            {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(product.price * 1.2)}
                        </span>
                        <span className="text-lg font-bold text-gray-900">
                            {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(product.price)}
                        </span>
                    </div>
                </div>
            </div>
        </Link>
    )
}
