"use client"

import { useState, useMemo, useEffect } from "react"
import Link from 'next/link'
import Image from 'next/image'
import { Search, Grid, Filter, X } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { cn } from "@/lib/utils"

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
}

interface StoreProductListProps {
    products: Product[]
}

export function StoreProductList({ products }: StoreProductListProps) {
    const [searchQuery, setSearchQuery] = useState("")
    const [selectedCategory, setSelectedCategory] = useState<string | null>(null)

    // Extract unique categories from products
    const categories = useMemo(() => {
        const cats = new Map<string, string>()
        products.forEach(p => {
            if (p.category?.slug && p.category?.name) {
                cats.set(p.category.slug, p.category.name)
            }
        })
        return Array.from(cats.entries()).map(([slug, name]) => ({ slug, name }))
    }, [products])

    // Filter products
    const filteredProducts = useMemo(() => {
        return products.filter(product => {
            const matchesSearch = product.title.toLowerCase().includes(searchQuery.toLowerCase())
            const matchesCategory = selectedCategory ? product.category?.slug === selectedCategory : true
            return matchesSearch && matchesCategory
        })
    }, [products, searchQuery, selectedCategory])

    const formatPrice = (price: number) => {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        }).format(price)
    }

    // Check for hash in URL on mount to scroll to section
    useEffect(() => {
        if (window.location.hash) {
            const id = window.location.hash.substring(1)
            const element = document.getElementById(id)
            if (element) {
                element.scrollIntoView({ behavior: 'smooth' })
            }
        }
    }, [])

    return (
        <div>
            {/* Search Section */}
            <div id="search" className="mb-8 scroll-mt-24">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <Input
                        type="text"
                        placeholder="Buscar produtos..."
                        className="pl-10 h-12 bg-white border-gray-200 shadow-sm text-base"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
            </div>

            {/* Categories Section */}
            {categories.length > 0 && (
                <div id="categories" className="mb-8 scroll-mt-24">
                    <div className="flex items-center gap-2 mb-3">
                        <Grid className="w-5 h-5 text-gray-600" />
                        <h3 className="font-semibold text-gray-900">Categorias</h3>
                    </div>
                    <div className="flex overflow-x-auto gap-2 pb-2 scrollbar-hide -mx-4 px-4 md:mx-0 md:px-0">
                        <Button
                            variant={selectedCategory === null ? "default" : "outline"}
                            size="sm"
                            className={cn(
                                "rounded-full whitespace-nowrap",
                                selectedCategory === null ? "bg-[#1e293b]" : "border-gray-200 text-gray-600"
                            )}
                            onClick={() => setSelectedCategory(null)}
                        >
                            Todos
                        </Button>
                        {categories.map((cat) => (
                            <Button
                                key={cat.slug}
                                variant={selectedCategory === cat.slug ? "default" : "outline"}
                                size="sm"
                                className={cn(
                                    "rounded-full whitespace-nowrap",
                                    selectedCategory === cat.slug ? "bg-[#1e293b]" : "border-gray-200 text-gray-600"
                                )}
                                onClick={() => setSelectedCategory(cat.slug)}
                            >
                                {cat.name}
                            </Button>
                        ))}
                    </div>
                </div>
            )}

            {/* Products Grid */}
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">
                    Produtos
                </h2>
                <span className="text-sm text-gray-500">{filteredProducts.length} itens</span>
            </div>

            {filteredProducts.length === 0 ? (
                <div className="py-20 text-center">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Search className="w-8 h-8 text-gray-400" />
                    </div>
                    <h3 className="text-lg font-medium text-gray-900">Nenhum produto encontrado</h3>
                    <p className="text-gray-500 mt-1">
                        {searchQuery ? `Não encontramos nada para "${searchQuery}"` : "Esta loja ainda não tem produtos nesta categoria."}
                    </p>
                    {(searchQuery || selectedCategory) && (
                        <Button
                            variant="link"
                            onClick={() => {
                                setSearchQuery("")
                                setSelectedCategory(null)
                            }}
                            className="mt-2 text-[#1e293b]"
                        >
                            Limpar filtros
                        </Button>
                    )}
                </div>
            ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {filteredProducts.map((product) => (
                        <Link href={`/produtos/${product.slug}`} key={product.id} className="group h-full">
                            <Card className="border-none shadow-sm hover:shadow-md transition-shadow duration-300 bg-white overflow-hidden h-full flex flex-col rounded-xl">
                                {/* Image Container */}
                                <div className="aspect-square m-3 rounded-lg overflow-hidden bg-gray-50 relative">
                                    {(product.images && product.images[0]) || product.image_url ? (
                                        <Image
                                            src={product.images?.[0] || product.image_url!}
                                            alt={product.title}
                                            fill
                                            className="object-cover group-hover:scale-105 transition-transform duration-500"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-gray-300">
                                            <div className="text-3xl">📦</div>
                                        </div>
                                    )}
                                    {product.promotional_price && (
                                        <div className="absolute top-2 left-2 bg-red-500 text-white text-[10px] font-bold px-2 py-1 rounded-full">
                                            OFERTA
                                        </div>
                                    )}
                                </div>

                                {/* Content */}
                                <div className="px-4 pb-4 flex-1 flex flex-col">
                                    <div className="text-xs text-gray-400 mb-1 font-medium bg-gray-50 inline-block self-start px-2 py-0.5 rounded">
                                        {product.category?.name || 'Geral'}
                                    </div>
                                    <h3 className="text-sm font-medium text-gray-900 line-clamp-2 mb-3 h-10">
                                        {product.title}
                                    </h3>

                                    <div className="mt-auto">
                                        <div className="mb-3">
                                            {product.promotional_price ? (
                                                <div className="flex flex-col">
                                                    <span className="text-xs text-gray-400 line-through">
                                                        {formatPrice(product.price)}
                                                    </span>
                                                    <span className="text-lg font-bold text-[#1e293b]">
                                                        {formatPrice(product.promotional_price)}
                                                    </span>
                                                </div>
                                            ) : (
                                                <span className="text-lg font-bold text-[#1e293b]">
                                                    {formatPrice(product.price)}
                                                </span>
                                            )}
                                        </div>

                                        <Button className="w-full bg-[#1e293b] hover:bg-[#0f172a] text-white rounded-lg h-10 text-xs font-semibold tracking-wide uppercase">
                                            Ver Detalhes
                                        </Button>
                                    </div>
                                </div>
                            </Card>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    )
}
