'use client'

import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ShoppingCart, Star, Zap } from 'lucide-react'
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
    rating?: number
    reviews_count?: number
}

export function ProductCard({ product }: { product: Product }) {
    const { addToCart } = useCart()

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

    const handleBuyNow = (e: React.MouseEvent) => {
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
        // Redirect to checkout
        window.location.href = '/checkout'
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
        <Link
            href={`/product/${product.slug}`}
            className="group bg-white rounded-xl border border-gray-100 hover:border-emerald-200 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col overflow-hidden h-full"
        >
            {/* Image Area */}
            <div className="aspect-square relative bg-gray-50 overflow-hidden">
                {/* Discount Badge */}
                <div className="absolute top-2 left-2 z-10 bg-red-500 text-white text-[10px] font-bold px-2 py-1 rounded-md">
                    -{discount}%
                </div>

                {/* Fast Delivery Badge */}
                <div className="absolute top-2 right-2 z-10 bg-emerald-500 text-white text-[9px] font-semibold px-2 py-1 rounded-md flex items-center gap-1">
                    <Zap className="w-3 h-3" />
                    Rápido
                </div>

                {product.image_url ? (
                    <Image
                        src={product.image_url}
                        alt={product.title}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                        sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-300">
                        SEM FOTO
                    </div>
                )}
            </div>

            {/* Info Area */}
            <div className="p-3 flex flex-col flex-1 gap-1.5">
                {/* Title */}
                <h3 className="font-medium text-gray-700 text-sm line-clamp-2 leading-tight group-hover:text-emerald-700 transition-colors min-h-[2.5rem]">
                    {product.title}
                </h3>

                {/* Rating */}
                <div className="flex items-center gap-1">
                    <div className="flex">{renderStars(rating)}</div>
                    <span className="text-xs text-gray-500">
                        {rating.toFixed(1)} ({reviewsCount})
                    </span>
                </div>

                {/* Prices */}
                <div className="mt-auto pt-2 space-y-0.5">
                    {/* Original Price */}
                    <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-400 line-through">
                            {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(originalPrice)}
                        </span>
                    </div>

                    {/* PIX Price - Highlighted */}
                    <div className="flex items-baseline gap-1">
                        <span className="text-lg font-bold text-emerald-600">
                            {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(pixPrice)}
                        </span>
                        <span className="text-[10px] font-semibold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
                            no PIX
                        </span>
                    </div>

                    {/* Installment Price */}
                    <p className="text-[11px] text-gray-500">
                        ou {installments}x de{' '}
                        <span className="font-medium">
                            {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(installmentValue)}
                        </span>
                    </p>
                </div>

                {/* Buttons Row */}
                <div className="flex gap-2 mt-2">
                    {/* Add to Cart - Icon Only */}
                    <Button
                        onClick={handleAdd}
                        variant="outline"
                        size="icon"
                        className="h-9 w-9 border-emerald-200 hover:bg-emerald-50"
                        title="Adicionar ao Carrinho"
                    >
                        <ShoppingCart className="w-4 h-4 text-emerald-600" />
                    </Button>

                    {/* Buy Now - Goes to Checkout */}
                    <Button
                        onClick={handleBuyNow}
                        className="flex-1 bg-amber-400 hover:bg-amber-500 text-emerald-900 font-semibold text-xs h-9 shadow-sm"
                    >
                        Comprar
                    </Button>
                </div>
            </div>
        </Link>
    )
}
