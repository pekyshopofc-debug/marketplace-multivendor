"use client"

import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ShoppingBag, Heart } from 'lucide-react'
import { useCart } from '@/context/CartContext'
import { useFavorites } from '@/context/FavoritesContext'

interface Product {
    id: string
    title: string
    slug: string
    price: number
    promotional_price?: number
    image_url?: string
    images?: string[]
    category?: {
        name: string
        slug: string
    }
    store_id?: string
}

interface StoreProductCardProps {
    product: Product
}

export function StoreProductCard({ product }: StoreProductCardProps) {
    const { addToCart } = useCart()
    const { toggleFavorite, isFavorite } = useFavorites()

    const imageUrl = product.images?.[0] || product.image_url

    const handleAdd = (e: React.MouseEvent) => {
        e.preventDefault()
        e.stopPropagation()
        addToCart({
            id: product.id,
            product_id: product.id,
            store_id: product.store_id || '0', // Adjust if needed
            title: product.title,
            price: product.promotional_price || product.price,
            image_url: imageUrl || '',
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
            store_id: product.store_id || '0',
            title: product.title,
            price: product.promotional_price || product.price,
            image_url: imageUrl || '',
            weight: 1,
            width: 20,
            height: 20,
            length: 20
        })

        try {
            const res = await fetch('/api/auth/me')
            const { user } = await res.json()

            if (!user) {
                window.location.href = '/login?redirectTo=/checkout'
            } else {
                window.location.href = '/checkout'
            }
        } catch (e) {
            window.location.href = '/login?redirectTo=/checkout'
        }
    }

    const formatPrice = (price: number) => {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        }).format(price)
    }

    return (
        <div className="group bg-white rounded-[2rem] md:rounded-[2.5rem] p-2 md:p-3 shadow-[0_10px_40px_rgb(0,0,0,0.05)] hover:shadow-[0_20px_50px_rgb(0,0,0,0.12)] hover:-translate-y-1 transition-all duration-300 relative border border-gray-100/50 h-full flex flex-col">
            <Link href={`/produtos/${product.slug}`} className="block w-full aspect-[4/5] relative rounded-[1.5rem] md:rounded-[2rem] overflow-hidden bg-gray-50 mb-3">
                {imageUrl ? (
                    <Image
                        src={imageUrl}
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

                {/* Floating Action Button - Add to Cart */}
                <button
                    onClick={handleAdd}
                    className="absolute bottom-2 right-2 md:bottom-3 md:right-3 w-8 h-8 md:w-10 md:h-10 rounded-full bg-[var(--store-primary)] text-white flex items-center justify-center shadow-lg hover:brightness-90 transition-all z-10 hover:scale-110 active:scale-95"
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
                            image_url: imageUrl || '',
                            store_name: product.store_id ? 'Loja' : ''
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
                <Link href={`/produtos/${product.slug}`}>
                    <h3 className="text-sm font-semibold text-gray-700 line-clamp-2 md:line-clamp-1 mb-2 md:mb-1 group-hover:text-[var(--store-primary)] transition-colors h-[40px] md:h-auto">{product.title}</h3>
                </Link>
                <div className="mt-auto flex flex-row items-center justify-between gap-1 md:gap-2">
                    <div className="flex flex-col">
                        {product.promotional_price ? (
                            <>
                                <span className="text-[10px] text-gray-400 line-through leading-none">
                                    {formatPrice(product.price)}
                                </span>
                                <span className="text-sm md:text-xl font-bold text-[#1a1a1a]">
                                    {formatPrice(product.promotional_price)}
                                </span>
                            </>
                        ) : (
                            <span className="text-sm md:text-xl font-bold text-[#1a1a1a]">
                                {formatPrice(product.price)}
                            </span>
                        )}
                    </div>

                    <button
                        onClick={handleBuyNow}
                        className="h-7 md:h-9 px-3 md:px-4 rounded-lg md:rounded-xl bg-[var(--store-primary)] text-white text-[10px] md:text-sm font-medium shadow-sm hover:brightness-90 transition-all flex items-center justify-center gap-1.5 whitespace-nowrap"
                    >
                        Comprar
                    </button>
                </div>
            </div>
        </div>
    )
}
