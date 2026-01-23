"use client"

import { useEffect, useState } from 'react'
import { Input } from '@/components/ui/input'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Plus, UploadCloud, Search, Settings, Trash2, X, Radio, Eye, Clock } from 'lucide-react'
import ProductDialog from './ProductDialog'
import Image from 'next/image'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { SellerProductCard } from './SellerProductCard'

export default function ProductsPage() {
    const [query, setQuery] = useState('')
    const [products, setProducts] = useState<any[]>([])
    const [categories, setCategories] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [selectedProduct, setSelectedProduct] = useState<any>(null)
    const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set())

    // Filtros
    const [categoryFilter, setCategoryFilter] = useState('all')
    const [brandFilter, setBrandFilter] = useState('all')
    const [supplierFilter, setSupplierFilter] = useState('all')

    const fetchProducts = async () => {
        try {
            const res = await fetch('/api/seller/products')
            if (res.ok) {
                const data = await res.json()
                setProducts(data)
            }
        } catch (e) {
            console.error('fetch products', e)
        } finally {
            setLoading(false)
        }
    }

    const fetchCategories = async () => {
        try {
            const res = await fetch('/api/seller/product-categories')
            if (res.ok) {
                const data = await res.json()
                setCategories(data)
            }
        } catch (e) {
            console.error('fetch categories', e)
        }
    }

    useEffect(() => {
        fetchProducts()
        fetchCategories()
    }, [])

    const filtered = products.filter(p => {
        const matchesQuery = (p.title || p.name || '').toLowerCase().includes(query.toLowerCase())
        const matchesCategory = categoryFilter === 'all' || p.category_id?.toString() === categoryFilter
        return matchesQuery && matchesCategory
    })

    const openCreate = () => {
        setSelectedProduct(null)
        setIsDialogOpen(true)
    }

    const handleEdit = (p: any) => {
        setSelectedProduct(p)
        setIsDialogOpen(true)
    }

    const handleDelete = async (id: number) => {
        if (!confirm('Tem certeza que deseja excluir este produto?')) return
        try {
            const res = await fetch(`/api/seller/products/${id}`, { method: 'DELETE' })
            if (res.ok) {
                fetchProducts()
            }
        } catch (e) {
            console.error('delete product', e)
        }
    }

    const toggleSelect = (id: number) => {
        const newSet = new Set(selectedIds)
        if (newSet.has(id)) {
            newSet.delete(id)
        } else {
            newSet.add(id)
        }
        setSelectedIds(newSet)
    }

    const toggleSelectAll = () => {
        if (selectedIds.size === filtered.length) {
            setSelectedIds(new Set())
        } else {
            setSelectedIds(new Set(filtered.map(p => p.id)))
        }
    }

    const handleUpdate = async (id: number, data: any): Promise<void> => {
        try {
            // Check if it's a Live Shop toggle
            if ('is_live_shop' in data) {
                const res = await fetch('/api/seller/live-shop/products', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ productId: id, isLiveShop: data.is_live_shop })
                })

                if (res.ok) {
                    setProducts(products.map(p => p.id === id ? { ...p, ...data } : p))
                    return
                } else {
                    const err = await res.json()
                    throw new Error(err.error || 'Erro ao atualizar Live Shop')
                }
            }

            // Normal update
            const res = await fetch(`/api/seller/products/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            })
            if (res.ok) {
                // Optimistic update or refetch
                setProducts(products.map(p => p.id === id ? { ...p, ...data } : p))
            } else {
                throw new Error('Erro ao atualizar produto')
            }
        } catch (e: any) {
            console.error(e)
            toast.error(e.message || 'Erro de conexão')
            throw e // Re-throw to let child know it failed
        }
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-extrabold text-gray-900">Meus Produtos</h1>
                    <p className="text-gray-500 mt-1">Gerencie o catálogo de produtos da sua loja</p>
                </div>

                <div className="flex items-center gap-3">
                    <Button variant="outline" className="gap-2">
                        <UploadCloud className="w-4 h-4" /> Importar Produtos
                    </Button>
                    <Button className="gap-2 bg-blue-600 hover:bg-blue-700" onClick={openCreate}>
                        <Plus className="w-4 h-4" /> Novo Produto
                    </Button>
                </div>
            </div>

            {/* Search and Filters */}
            <Card className="p-4">
                <div className="flex flex-col gap-4">
                    {/* Search */}
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <Input
                            placeholder="Buscar produtos por nome ou código..."
                            value={query}
                            onChange={e => setQuery(e.target.value)}
                            className="pl-10"
                        />
                    </div>

                    {/* Filters Row */}
                    <div className="flex items-center gap-4 flex-wrap">
                        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                            <SelectTrigger className="w-[180px]">
                                <SelectValue placeholder="Todas as Categorias" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">Todas as Categorias</SelectItem>
                                {categories.map(cat => (
                                    <SelectItem key={cat.id} value={cat.id.toString()}>{cat.name}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        <Select value={brandFilter} onValueChange={setBrandFilter}>
                            <SelectTrigger className="w-[180px]">
                                <SelectValue placeholder="Todas as Marcas" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">Todas as Marcas</SelectItem>
                            </SelectContent>
                        </Select>

                        <Select value={supplierFilter} onValueChange={setSupplierFilter}>
                            <SelectTrigger className="w-[180px]">
                                <SelectValue placeholder="Todos os Fornecedores" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">Todos os Fornecedores</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>
            </Card>

            {/* Select All */}
            <div className="flex items-center gap-2">
                <Checkbox
                    checked={selectedIds.size === filtered.length && filtered.length > 0}
                    onCheckedChange={toggleSelectAll}
                />
                <span className="text-sm text-gray-600">Selecionar Todos ({filtered.length})</span>
            </div>

            {/* Products Count */}
            <p className="text-sm text-gray-500">Mostrando {filtered.length} de {products.length} produtos</p>

            {/* Products List - New Grid Layout */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {loading ? (
                    <div className="col-span-full text-center py-12 text-gray-500">Carregando...</div>
                ) : filtered.length === 0 ? (
                    <div className="col-span-full text-center py-12 text-gray-500">Nenhum produto encontrado</div>
                ) : (
                    filtered.map(product => (
                        <SellerProductCard
                            key={product.id}
                            product={product}
                            categories={categories}
                            onEdit={handleEdit}
                            onDelete={handleDelete}
                            onUpdate={handleUpdate}
                        />
                    ))
                )}
            </div>

            <ProductDialog open={isDialogOpen} onOpenChange={setIsDialogOpen} product={selectedProduct} onSaved={fetchProducts} />
        </div>
    )
}
