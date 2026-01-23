"use client"

import { useState } from 'react'
import Image from 'next/image'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Radio, X, Settings, Trash2, Heart, ShoppingBag } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

interface Product {
    id: number
    title: string
    name?: string
    image_url: string
    image?: string
    price: number
    stock: number
    category_id: number
    is_live_shop: boolean
    pix_discount?: number // Assuming this field exists or we add it
}

interface SellerProductCardProps {
    product: Product
    categories: any[]
    onEdit: (product: Product) => void
    onDelete: (id: number) => void
    onUpdate: (id: number, data: Partial<Product>) => Promise<void>
}

export function SellerProductCard({ product, categories, onEdit, onDelete, onUpdate }: SellerProductCardProps) {
    const [price, setPrice] = useState(product.price)
    const [stock, setStock] = useState(product.stock)
    const [pixDiscount, setPixDiscount] = useState(product.pix_discount || 0)
    const [categoryId, setCategoryId] = useState(product.category_id?.toString() || '')
    const [loading, setLoading] = useState(false)

    // Helper to handle updates on blur/change
    const handleUpdate = async (field: keyof Product, value: any) => {
        setLoading(true)
        try {
            await onUpdate(product.id, { [field]: value })
            toast.success('Atualizado com sucesso')
        } catch (error) {
            toast.error('Erro ao atualizar')
        } finally {
            setLoading(false)
        }
    }

    const toggleLiveShop = async () => {
        setLoading(true)
        try {
            await onUpdate(product.id, { is_live_shop: !product.is_live_shop })
            toast.success(product.is_live_shop ? 'Removido da Live' : 'Adicionado à Live')
        } catch (error) {
            toast.error('Erro ao atualizar Live Shop')
        } finally {
            setLoading(false)
        }
    }

    const imageUrl = product.image_url || product.image

    return (
        <div className="bg-white rounded-[2rem] p-3 shadow-sm border border-gray-100 flex flex-col h-full group hover:shadow-md transition-all">
            {/* Image Container */}
            <div className="relative aspect-[4/5] rounded-[1.5rem] overflow-hidden bg-gray-50 mb-4">
                {imageUrl ? (
                    <Image
                        src={imageUrl as string}
                        alt={product.title || product.name || 'Produto'}
                        fill
                        className="object-cover"
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-300">
                        <ShoppingBag className="w-10 h-10" />
                    </div>
                )}

                {/* Top Right Heart */}
                <button className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/80 backdrop-blur text-gray-400 hover:text-red-500 flex items-center justify-center shadow-sm transition-all hover:scale-110">
                    <Heart className="w-4 h-4" />
                </button>

                {/* Bottom Right Bag */}
                <div className="absolute bottom-3 right-3 w-10 h-10 rounded-full bg-[#57BCA5] text-white flex items-center justify-center shadow-lg">
                    <ShoppingBag className="w-5 h-5" />
                </div>
            </div>

            {/* Controls Grid */}
            <div className="grid grid-cols-4 gap-2 mb-4">
                {/* Price */}
                <div className="space-y-1">
                    <label className="text-[10px] text-gray-400 block text-center">Preço R$</label>
                    <Input
                        type="number"
                        value={price}
                        onChange={(e) => setPrice(Number(e.target.value))}
                        onBlur={() => handleUpdate('price', price)}
                        className="h-8 text-center px-1 text-sm bg-gray-50 border-gray-200 rounded-lg"
                    />
                </div>

                {/* Pix Discount */}
                <div className="space-y-1">
                    <label className="text-[10px] text-gray-400 block text-center">Desconto PIX</label>
                    <div className="relative">
                        <Input
                            type="number"
                            value={pixDiscount}
                            onChange={(e) => setPixDiscount(Number(e.target.value))}
                            onBlur={() => handleUpdate('pix_discount', pixDiscount)}
                            className="h-8 text-center px-1 text-sm bg-gray-50 border-gray-200 rounded-lg pr-4"
                        />
                        <span className="absolute right-1 top-1/2 -translate-y-1/2 text-[10px] text-gray-400">%</span>
                    </div>
                </div>

                {/* Stock */}
                <div className="space-y-1">
                    <label className="text-[10px] text-gray-400 block text-center">Estoque</label>
                    <Input
                        type="number"
                        value={stock}
                        onChange={(e) => setStock(Number(e.target.value))}
                        onBlur={() => handleUpdate('stock', stock)}
                        className="h-8 text-center px-1 text-sm bg-gray-50 border-gray-200 rounded-lg"
                    />
                </div>

                {/* Category */}
                <div className="space-y-1">
                    <label className="text-[10px] text-gray-400 block text-center">Categoria</label>
                    <Select
                        value={categoryId}
                        onValueChange={(val) => {
                            setCategoryId(val)
                            handleUpdate('category_id', Number(val))
                        }}
                    >
                        <SelectTrigger className="h-8 text-[10px] px-2 bg-gray-50 border-gray-200 rounded-lg">
                            <SelectValue placeholder="Selecione..." />
                        </SelectTrigger>
                        <SelectContent>
                            {categories.map((cat) => (
                                <SelectItem key={cat.id} value={cat.id.toString()} className="text-xs">
                                    {cat.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </div>

            {/* Actions Buttons */}
            <div className="flex items-center gap-2 mt-auto">
                <Button
                    size="sm"
                    className={cn(
                        "flex-1 h-8 text-[10px] px-0 font-medium rounded-lg transition-all",
                        product.is_live_shop
                            ? "bg-emerald-500 hover:bg-emerald-600 text-white"
                            : "bg-gray-100 hover:bg-gray-200 text-gray-600 hover:text-gray-900"
                    )}
                    onClick={toggleLiveShop}
                    disabled={loading}
                >
                    <Radio className={cn("w-3 h-3 mr-1", product.is_live_shop && "animate-pulse")} />
                    Live Shop
                </Button>

                <Button
                    size="sm"
                    className="flex-1 h-8 text-[10px] px-0 font-medium rounded-lg bg-[#EAB308] hover:bg-[#CA8A04] text-white border-none"
                    disabled={loading}
                >
                    <X className="w-3 h-3 mr-1" />
                    Cancelar
                </Button>

                <Button
                    size="sm"
                    variant="secondary"
                    className="flex-1 h-8 text-[10px] px-0 font-medium rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700"
                    onClick={() => onEdit(product)}
                    disabled={loading}
                >
                    <Settings className="w-3 h-3 mr-1" />
                    Configurar
                </Button>

                <Button
                    size="sm"
                    className="flex-1 h-8 text-[10px] px-0 font-medium rounded-lg bg-red-500 hover:bg-red-600 text-white"
                    onClick={() => onDelete(product.id)}
                    disabled={loading}
                >
                    <Trash2 className="w-3 h-3 mr-1" />
                    Excluir
                </Button>
            </div>
        </div>
    )
}
