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

    const getCategoryName = (categoryId: number) => {
        const cat = categories.find(c => c.id === categoryId)
        return cat?.name || 'Sem categoria'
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

            {/* Products List */}
            <div className="space-y-3">
                {loading ? (
                    <Card className="p-12 text-center text-gray-500">Carregando...</Card>
                ) : filtered.length === 0 ? (
                    <Card className="p-12 text-center text-gray-500">Nenhum produto encontrado</Card>
                ) : (
                    filtered.map(product => (
                        <Card key={product.id} className="p-4 hover:shadow-md transition-shadow">
                            <div className="flex items-center gap-4">
                                {/* Checkbox */}
                                <Checkbox
                                    checked={selectedIds.has(product.id)}
                                    onCheckedChange={() => toggleSelect(product.id)}
                                />

                                {/* Product Image */}
                                <div className="w-20 h-20 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0 relative">
                                    {(product.image || product.image_url) ? (
                                        <Image
                                            src={product.image || product.image_url}
                                            alt={product.title || product.name}
                                            fill
                                            className="object-cover"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">
                                            Sem imagem
                                        </div>
                                    )}
                                    {/* Badge */}
                                    <div className="absolute top-1 left-1 bg-red-500 text-white text-[8px] px-1 rounded font-bold">
                                        PIX2 MIDSECTION | PIX
                                    </div>
                                </div>

                                {/* Product Info */}
                                <div className="flex-1 min-w-0">
                                    <h3 className="font-semibold text-gray-900 truncate">{product.title || product.name}</h3>
                                    <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                                        <span className="flex items-center gap-1">
                                            <Eye className="w-3 h-3" /> {product.views || 0} views
                                        </span>
                                        <span className="flex items-center gap-1">
                                            <Clock className="w-3 h-3" /> {product.orders || 0} orders
                                        </span>
                                    </div>
                                </div>

                                {/* Price */}
                                <div className="flex flex-col items-center px-3 border-l">
                                    <span className="text-xs text-gray-400">Preço R$</span>
                                    <Input
                                        type="number"
                                        value={product.price || 0}
                                        className="w-20 h-8 text-center text-sm"
                                        readOnly
                                    />
                                </div>

                                {/* Discount PIX */}
                                <div className="flex flex-col items-center px-3 border-l">
                                    <span className="text-xs text-gray-400">Desconto PIX</span>
                                    <div className="flex items-center gap-1">
                                        <Input
                                            type="number"
                                            value={product.pix_discount || 0}
                                            className="w-14 h-8 text-center text-sm"
                                            readOnly
                                        />
                                        <span className="text-gray-400">%</span>
                                    </div>
                                </div>

                                {/* Stock */}
                                <div className="flex flex-col items-center px-3 border-l">
                                    <span className="text-xs text-gray-400">Estoque</span>
                                    <Input
                                        type="number"
                                        value={product.stock || 0}
                                        className="w-16 h-8 text-center text-sm"
                                        readOnly
                                    />
                                </div>

                                {/* Category */}
                                <div className="flex flex-col items-center px-3 border-l min-w-[120px]">
                                    <span className="text-xs text-gray-400">Categoria</span>
                                    <Select defaultValue={product.category_id?.toString() || ''}>
                                        <SelectTrigger className="w-full h-8 text-sm">
                                            <SelectValue placeholder="Selecione..." />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {categories.map(cat => (
                                                <SelectItem key={cat.id} value={cat.id.toString()}>{cat.name}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                {/* Actions */}
                                <div className="flex items-center gap-2 pl-4 border-l">
                                    <Button
                                        size="sm"
                                        className={`text-xs px-3 ${product.is_live_shop ? 'bg-green-600 hover:bg-green-700' : 'bg-gray-200 hover:bg-gray-300 text-gray-800'}`}
                                        onClick={async () => {
                                            try {
                                                const res = await fetch('/api/seller/live-shop/products', {
                                                    method: 'POST',
                                                    headers: { 'Content-Type': 'application/json' },
                                                    body: JSON.stringify({ productId: product.id, isLiveShop: !product.is_live_shop })
                                                })
                                                if (res.ok) {
                                                    toast.success(product.is_live_shop ? 'Removido da Live' : 'Adicionado à Live')
                                                    fetchProducts()
                                                }
                                            } catch (e) {
                                                toast.error('Erro ao atualizar')
                                            }
                                        }}
                                    >
                                        <Radio className={`w-3 h-3 mr-1 ${product.is_live_shop ? 'animate-pulse' : ''}`} />
                                        Live Shop
                                    </Button>
                                    <Button
                                        size="sm"
                                        variant="secondary"
                                        className="text-xs px-3"
                                    >
                                        <X className="w-3 h-3 mr-1" />
                                        Cancelar
                                    </Button>
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        className="text-xs px-3"
                                        onClick={() => handleEdit(product)}
                                    >
                                        <Settings className="w-3 h-3 mr-1" />
                                        Configurar
                                    </Button>
                                    <Button
                                        size="sm"
                                        variant="destructive"
                                        className="text-xs px-3"
                                        onClick={() => handleDelete(product.id)}
                                    >
                                        <Trash2 className="w-3 h-3 mr-1" />
                                        Excluir
                                    </Button>
                                </div>
                            </div>
                        </Card>
                    ))
                )}
            </div>

            <ProductDialog open={isDialogOpen} onOpenChange={setIsDialogOpen} product={selectedProduct} onSaved={fetchProducts} />
        </div>
    )
}
