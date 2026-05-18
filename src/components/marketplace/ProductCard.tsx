'use client'

import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ShoppingBag, Star, Heart } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useCart } from '@/context/CartContext'
import { useFavorites } from '@/context/FavoritesContext'
import { supabase } from '@/lib/db'

export interface Product {
    id: string
    store_id: string
    title: string
    slug: string
    price: number
    image_url: string
    quantity?: number
    category_name?: string
    rating?: number
    reviews_count?: number
}

export function ProductCard({ product }: { product: Product }) {
    const { addToCart } = useCart()
    const { toggleFavorite, isFavorite } = useFavorites()

    // Simulated values for demo (in production, these would come from the product)
    const rating = product.rating || (3.5 + Math.random() * 1.5)
    const reviewsCount = product.reviews_count || Math.floor(Math.random() * 500) + 10
    const discount = Math.floor(Math.random() * 15) + 5 // 5-20% discount
    const originalPrice = product.price * (1 + discount / 100)
    const pixPrice = product.price * 0.95 // 5% extra discount for PIX
    const installments = Math.min(12, Math.ceil(product.price / 50))
    const installmentValue = product.price / installments

    const handleAdd = (e: React.MouseEvent) => {
        e.preventDefault()
        e.stopPropagation()
        addToCart({
            id: product.id,
            product_id: product.id,
            store_id: product.store_id,
            title: product.title,
            price: product.price,
            image_url: product.image_url,
            weight: 1,
            width: 20,
            height: 20,
            length: 20
        })
    }

    const handleBuyNow = async (e: React.MouseEvent) => {
        e.preventDefault()
        e.stopPropagation()
        addToCart({
            id: product.id,
            product_id: product.id,
            store_id: product.store_id,
            title: product.title,
            price: product.price,
            image_url: product.image_url,
            weight: 1,
            width: 20,
            height: 20,
            length: 20
        })

        try {
            const res = await fetch('/api/auth/me')
            const { user } = await res.json()

            if (!user) {
                // Redirect to login preserving checkout destination
                window.location.href = '/login?redirectTo=/checkout'
            } else {
                window.location.href = '/checkout'
            }
        } catch (e) {
            window.location.href = '/login?redirectTo=/checkout'
        }
    }

    const renderStars = (rating: number) => {
        return [...Array(5)].map((_, i) => (
            <Star
                key={i}
                className={`w-3 h-3 ${i < Math.floor(rating)
                    ? 'fill-amber-400 text-amber-400'
                    : i < rating
                        ? 'fill-amber-400/50 text-amber-400'
                        : 'fill-gray-200 text-gray-200'
                    }`}
            />
        ))
    }

    return (
        <div className="group bg-white rounded-[2rem] md:rounded-[2.5rem] p-2 md:p-3 shadow-[0_10px_40px_rgb(0,0,0,0.05)] hover:shadow-[0_20px_50px_rgb(0,0,0,0.12)] hover:-translate-y-1 transition-all duration-300 relative border border-gray-100/50 h-full flex flex-col">
            <Link href={`/product/${product.slug}`} className="block w-full aspect-[4/5] relative rounded-[1.5rem] md:rounded-[2rem] overflow-hidden bg-gray-50 mb-3">
                {product.image_url ? (
                    <Image
                        src={product.image_url}
                        alt={product.title}
                        fill
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                        sizes="(max-width: 768px) 150px, (max-width: 1200px) 33vw, 25vw"
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-300">
                        <ShoppingBag className="w-8 h-8" />
                    </div>
                )}

                {/* Floating Action Button - Same as Home */}
                <button
                    onClick={(e) => {
                        e.preventDefault()
                        handleAdd(e)
                    }}
                    className="absolute bottom-2 right-2 md:bottom-3 md:right-3 w-8 h-8 md:w-10 md:h-10 rounded-full bg-[#57BCA5] text-white flex items-center justify-center shadow-lg hover:bg-[#4aa892] transition-all z-10 hover:scale-110 active:scale-95"
                    title="Adicionar ao Carrinho"
                >
                    <ShoppingBag className="w-4 h-4 md:w-5 md:h-5" />
                </button>

                {/* Favorite Button */}
                <button
                    onClick={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        toggleFavorite({
                            id: product.id,
                            title: product.title,
                            slug: product.slug,
                            price: product.price,
                            image_url: product.image_url,
                            store_name: 'PekyShop'
                        })
                    }}
                    className="absolute top-2 right-2 md:top-3 md:right-3 w-7 h-7 md:w-8 md:h-8 rounded-full bg-white/80 backdrop-blur text-gray-400 hover:text-red-500 flex items-center justify-center shadow-sm hover:shadow-md transition-all z-10 hover:scale-110 group/heart"
                >
                    <Heart
                        className={`w-3.5 h-3.5 md:w-4 md:h-4 transition-colors ${isFavorite(product.id)
                            ? 'fill-red-500 text-red-500'
                            : 'fill-transparent group-hover/heart:fill-red-500'
                            }`}
                    />
                </button>
            </Link>

            <div className="px-1 md:px-2 pb-1 md:pb-2 flex flex-col flex-1">
                <Link href={`/product/${product.slug}`}>
                    <h3 className="text-sm font-semibold text-gray-700 line-clamp-2 md:line-clamp-1 mb-2 md:mb-1 group-hover:text-[#57BCA5] transition-colors h-[40px] md:h-auto">{product.title}</h3>
                </Link>
                <div className="mt-auto flex flex-row items-center justify-between gap-1 md:gap-2">
                    <p className="text-sm md:text-xl font-bold text-[#1a1a1a]">
                        {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(product.price)}
                    </p>
                    <button
                        onClick={(e) => {
                            e.preventDefault()
                            handleBuyNow(e)
                        }}
                        className="h-7 md:h-9 px-3 md:px-4 rounded-lg md:rounded-xl bg-[#57BCA5] text-white text-[10px] md:text-sm font-medium shadow-sm hover:bg-[#4aa892] transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap"
                    >
                        Comprar
                    </button>
                </div>
            </div>
        </div>
    )
}

