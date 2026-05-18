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
        <div className="space-y-8 max-w-[1400px] mx-auto pb-12">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-4xl font-extrabold text-[#1a1a1a] tracking-tight">Meus Produtos</h1>
                    <p className="text-lg text-gray-500 mt-2">Gerencie o catálogo de produtos da sua loja</p>
                </div>

                <div className="flex items-center gap-3">
                    <Button variant="outline" className="h-12 px-6 rounded-2xl border-gray-200 text-gray-700 hover:bg-gray-50 gap-2 font-medium">
                        <UploadCloud className="w-5 h-5" /> Importar
                    </Button>
                    <Button className="h-12 px-6 rounded-2xl bg-[#57BCA5] hover:bg-[#4aa892] text-white shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5 gap-2 font-bold" onClick={openCreate}>
                        <Plus className="w-5 h-5" /> Novo Produto
                    </Button>
                </div>
            </div>

            {/* Search and Filters */}
            <div className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-gray-100">
                <div className="flex flex-col gap-6">
                    {/* Search */}
                    <div className="relative group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-[#57BCA5] transition-colors" />
                        <Input
                            placeholder="Buscar produtos por nome ou código..."
                            value={query}
                            onChange={e => setQuery(e.target.value)}
                            className="pl-12 h-14 rounded-2xl bg-gray-50 border-gray-200 focus:bg-white focus:border-[#57BCA5] focus:ring-4 focus:ring-[#57BCA5]/10 transition-all text-lg font-medium shadow-sm"
                        />
                    </div>

                    {/* Filters Row */}
                    <div className="flex items-center gap-4 flex-wrap">
                        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                            <SelectTrigger className="w-[200px] h-12 rounded-xl bg-gray-50 border-gray-200 text-gray-600 font-medium">
                                <SelectValue placeholder="Todas as Categorias" />
                            </SelectTrigger>
                            <SelectContent className="rounded-xl border-gray-100 shadow-xl">
                                <SelectItem value="all" className="rounded-lg cursor-pointer">Todas as Categorias</SelectItem>
                                {categories.map(cat => (
                                    <SelectItem key={cat.id} value={cat.id.toString()} className="rounded-lg cursor-pointer">{cat.name}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        <Select value={brandFilter} onValueChange={setBrandFilter}>
                            <SelectTrigger className="w-[200px] h-12 rounded-xl bg-gray-50 border-gray-200 text-gray-600 font-medium">
                                <SelectValue placeholder="Todas as Marcas" />
                            </SelectTrigger>
                            <SelectContent className="rounded-xl border-gray-100 shadow-xl">
                                <SelectItem value="all" className="rounded-lg cursor-pointer">Todas as Marcas</SelectItem>
                            </SelectContent>
                        </Select>

                        <Select value={supplierFilter} onValueChange={setSupplierFilter}>
                            <SelectTrigger className="w-[200px] h-12 rounded-xl bg-gray-50 border-gray-200 text-gray-600 font-medium">
                                <SelectValue placeholder="Todos os Fornecedores" />
                            </SelectTrigger>
                            <SelectContent className="rounded-xl border-gray-100 shadow-xl">
                                <SelectItem value="all" className="rounded-lg cursor-pointer">Todos os Fornecedores</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>
            </div>

            {/* Select All */}
            <div className="flex items-center justify-between px-2">
                <div className="flex items-center gap-3">
                    <Checkbox
                        checked={selectedIds.size === filtered.length && filtered.length > 0}
                        onCheckedChange={toggleSelectAll}
                        className="rounded-lg w-5 h-5 border-gray-300 data-[state=checked]:bg-[#57BCA5] data-[state=checked]:border-[#57BCA5]"
                    />
                    <span className="text-sm font-medium text-gray-600">Selecionar Todos ({filtered.length})</span>
                </div>
                <p className="text-sm text-gray-500 font-medium">Mostrando {filtered.length} de {products.length} produtos</p>
            </div>

            {/* Products List - New Grid Layout */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                {loading ? (
                    <div className="col-span-full flex justify-center py-20 opacity-50">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#57BCA5]"></div>
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="col-span-full text-center py-20 bg-white rounded-[2.5rem] border border-dashed border-gray-200">
                        <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-300">
                            <Search className="w-8 h-8" />
                        </div>
                        <h3 className="text-xl font-bold text-gray-900">Nenhum produto encontrado</h3>
                        <p className="text-gray-500">Tente ajustar seus filtros de busca.</p>
                    </div>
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
