'use client'

import { useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, ChevronLeft, ChevronRight, ShoppingBag, Timer, Zap } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useCart } from '@/context/CartContext'
import { toast } from 'sonner'
import { formatDistanceToNow } from 'date-fns'
import { ptBR } from 'date-fns/locale'

interface FlashProduct {
    id: number
    name: string
    slug: string
    price: number
    image_url: string
    flash_sale_price: number
    flash_sale_end_at: string
}

export function FlashOffersSection({ products }: { products: FlashProduct[] }) {
    const scrollRef = useRef<HTMLDivElement>(null)
    const { addToCart } = useCart()

    if (!products || products.length === 0) return null

    const scroll = (direction: 'left' | 'right') => {
        if (scrollRef.current) {
            const { current } = scrollRef
            const scrollAmount = direction === 'left' ? -300 : 300
            current.scrollBy({ left: scrollAmount, behavior: 'smooth' })
        }
    }

    const handleAddToCart = (e: React.MouseEvent, product: any) => {
        e.preventDefault()
        e.stopPropagation()
        addToCart({
            id: product.id.toString(),
            product_id: product.id.toString(),
            title: product.name,
            price: product.flash_sale_price,
            image_url: product.image_url,
            store_id: product.store_id?.toString() || '0', // Fallback
            // store_name: product.stores?.name // Not in CartItem type, removing
        })
        toast.success('Adicionado ao carrinho!')
    }

    return (
        <section className="container mx-auto py-8">
            <div className="flex items-center justify-between mb-6 px-4">
                <div className="flex items-center gap-2">
                    <Zap className="w-6 h-6 text-red-600 fill-red-600 animate-pulse" />
                    <h2 className="text-2xl font-bold text-gray-900">Ofertas Relâmpago</h2>
                    <div className="hidden md:flex bg-red-100 text-red-700 px-3 py-1 rounded-full text-xs font-bold items-center gap-1">
                        <Timer className="w-3 h-3" />
                        Tempo Limitado
                    </div>
                </div>

                <div className="flex gap-2">
                    <button
                        onClick={() => scroll('left')}
                        className="p-2 rounded-full border border-gray-200 hover:bg-gray-100 hover:text-gray-900 transition-colors"
                    >
                        <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                        onClick={() => scroll('right')}
                        className="p-2 rounded-full border border-gray-200 hover:bg-gray-100 hover:text-gray-900 transition-colors"
                    >
                        <ChevronRight className="w-5 h-5" />
                    </button>
                </div>
            </div>

            <div
                ref={scrollRef}
                className="flex gap-4 overflow-x-auto pb-4 px-4 snap-x hide-scrollbar"
                style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
                {products.map((product, index) => (
                    <Link
                        href={`/product/${product.slug}`}
                        key={product.id}
                        className="min-w-[200px] md:min-w-[240px] snap-start bg-white rounded-3xl p-3 border border-gray-100 shadow-sm hover:shadow-md transition-all group relative animate-in fade-in slide-in-from-bottom-4 duration-700 fill-mode-both"
                        style={{ animationDelay: `${index * 100}ms` }}
                    >
                        {/* Discount Badge */}
                        <div className="absolute top-3 left-3 z-10 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-lg shadow-sm">
                            -{Math.round(((product.price - product.flash_sale_price) / product.price) * 100)}%
                        </div>

                        {/* Image */}
                        <div className="aspect-square relative mb-3 rounded-2xl overflow-hidden bg-gray-50">
                            {product.image_url ? (
                                <Image
                                    src={product.image_url}
                                    alt={product.name}
                                    fill
                                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                                />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-gray-300">
                                    <ShoppingBag className="w-8 h-8 opacity-20" />
                                </div>
                            )}

                            {/* Quick Add Button (Desktop Hover) */}
                            <button
                                onClick={(e) => handleAddToCart(e, product)}
                                className="absolute bottom-3 right-3 w-10 h-10 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl flex items-center justify-center shadow-lg translate-y-12 group-hover:translate-y-0 transition-all duration-300 z-20"
                            >
                                <ShoppingBag className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Info */}
                        <div className="space-y-1">
                            <h3 className="font-medium text-gray-900 line-clamp-2 text-sm h-10" title={product.name}>
                                {product.name}
                            </h3>

                            <div className="flex items-end gap-2">
                                <div>
                                    <span className="text-xs text-gray-400 line-through block">
                                        R$ {product.price.toFixed(2)}
                                    </span>
                                    <span className="text-lg font-bold text-red-600 block leading-tight">
                                        R$ {product.flash_sale_price.toFixed(2)}
                                    </span>
                                </div>
                            </div>

                            {/* Mobile Buy Button & Timer */}
                            <div className="pt-2 flex items-center justify-between text-xs text-gray-500">
                                <span className="flex items-center gap-1 text-orange-600 font-medium">
                                    <Timer className="w-3 h-3" />
                                    {formatDistanceToNow(new Date(product.flash_sale_end_at), { locale: ptBR, addSuffix: false })}
                                </span>
                            </div>
                        </div>
                    </Link>
                ))}
            </div>
        </section>
    )
}
