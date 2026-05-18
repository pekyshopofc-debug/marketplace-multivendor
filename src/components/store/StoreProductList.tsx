"use client"

import { useState, useMemo, useEffect } from "react"
import { Search, Grid, Filter, X } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { cn } from "@/lib/utils"
import { StoreProductCard } from './StoreProductCard'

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
                                "transition-colors",
                                selectedCategory === null
                                    ? "bg-[var(--store-primary)] text-white border-transparent"
                                    : "border-gray-200 text-gray-600 hover:bg-gray-100"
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
                                    "transition-colors",
                                    selectedCategory === cat.slug
                                        ? "bg-[var(--store-primary)] text-white border-transparent"
                                        : "border-gray-200 text-gray-600 hover:bg-gray-100"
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
                            className="mt-2 text-[var(--store-primary)]"
                        >
                            Limpar filtros
                        </Button>
                    )}
                </div>
            ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {filteredProducts.map((product) => (
                        <StoreProductCard key={product.id} product={product} />
                    ))}
                </div>
            )}
        </div>
    )
}
