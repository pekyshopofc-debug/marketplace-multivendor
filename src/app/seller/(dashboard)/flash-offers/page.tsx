'use client'

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Zap, Search, CheckCircle2, Timer, Plus, ChevronRight, Tag, X } from 'lucide-react'
import { toast } from 'sonner'
import { format, addHours, isAfter } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import Image from 'next/image'
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"

type Product = {
    id: string
    name: string
    price: number
    image_url: string | null
    sku: string | null
    short_description: string | null
    is_flash_sale_active: boolean
    flash_sale_price: number | null
    flash_sale_end_at: string | null
}

const normalize = (s: string) =>
    s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')

const matchesSearch = (p: Product, query: string) => {
    const q = normalize(query.trim())
    if (!q) return true
    const haystack = normalize([p.name, p.sku || '', p.short_description || ''].join(' '))
    return q.split(/\s+/).every(token => haystack.includes(token))
}

export default function FlashOffersPage() {
    const [products, setProducts] = useState<Product[]>([])
    const [loading, setLoading] = useState(true)

    // Dialog state
    const [open, setOpen] = useState(false)
    const [step, setStep] = useState<1 | 2>(1)
    const [search, setSearch] = useState('')
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
    const [discountMode, setDiscountMode] = useState<'percent' | 'price'>('percent')
    const [discountValue, setDiscountValue] = useState('')
    const [duration, setDuration] = useState('4')
    const [saving, setSaving] = useState(false)

    const fetchProducts = async () => {
        setLoading(true)
        try {
            const res = await fetch('/api/seller/flash-offers')
            if (!res.ok) throw new Error(await res.text())
            const data = await res.json()
            setProducts(data as Product[])
        } catch (e) {
            toast.error('Erro ao carregar produtos')
            console.error(e)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => { fetchProducts() }, [])

    const activeOffers = products.filter(p =>
        p.is_flash_sale_active && p.flash_sale_end_at && isAfter(new Date(p.flash_sale_end_at), new Date())
    )

    const availableProducts = products.filter(p =>
        !(p.is_flash_sale_active && p.flash_sale_end_at && isAfter(new Date(p.flash_sale_end_at), new Date()))
    )

    const filteredProducts = availableProducts.filter(p => matchesSearch(p, search))

    const computedPrice = () => {
        if (!selectedProduct || !discountValue) return null
        const v = parseFloat(discountValue)
        if (isNaN(v) || v <= 0) return null
        if (discountMode === 'percent') return selectedProduct.price * (1 - v / 100)
        return v
    }

    const handleOpenDialog = () => {
        setStep(1)
        setSearch('')
        setSelectedProduct(null)
        setDiscountValue('')
        setDuration('4')
        setDiscountMode('percent')
        setOpen(true)
    }

    const handleSelectProduct = (p: Product) => {
        setSelectedProduct(p)
        setDiscountValue('10')
        setStep(2)
    }

    const handleSave = async () => {
        if (!selectedProduct) return
        const price = computedPrice()
        if (!price || price <= 0 || price >= selectedProduct.price) {
            toast.error('Preço da oferta deve ser menor que o preço original')
            return
        }
        setSaving(true)
        const endDate = addHours(new Date(), parseInt(duration))
        const res = await fetch('/api/seller/flash-offers', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                productId: selectedProduct.id,
                active: true,
                flash_sale_price: parseFloat(price.toFixed(2)),
                flash_sale_end_at: endDate.toISOString(),
            }),
        })
        setSaving(false)
        if (!res.ok) { toast.error('Erro ao criar oferta'); return }
        toast.success('Oferta Relâmpago ativada!')
        setOpen(false)
        fetchProducts()
    }

    const handleCancel = async (product: Product) => {
        if (!confirm('Encerrar esta oferta?')) return
        const res = await fetch('/api/seller/flash-offers', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ productId: product.id, active: false }),
        })
        if (!res.ok) { toast.error('Erro ao encerrar oferta'); return }
        toast.success('Oferta encerrada')
        fetchProducts()
    }

    const fmt = (v: number) =>
        new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v)

    const previewPrice = computedPrice()

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                        <Zap className="w-6 h-6 text-yellow-500 fill-yellow-500" />
                        Ofertas Relâmpago
                    </h1>
                    <p className="text-gray-500 text-sm mt-1">Crie ofertas com tempo limitado para impulsionar suas vendas.</p>
                </div>
                <Button
                    onClick={handleOpenDialog}
                    className="bg-yellow-500 hover:bg-yellow-600 text-black font-bold gap-2 px-5"
                >
                    <Plus className="w-4 h-4" />
                    Criar Oferta Relâmpago
                </Button>
            </div>

            {/* Active offers */}
            {!loading && activeOffers.length === 0 && (
                <Card className="p-12 text-center border-dashed">
                    <Zap className="w-10 h-10 mx-auto mb-3 text-gray-300" />
                    <p className="font-medium text-gray-500">Nenhuma oferta ativa</p>
                    <p className="text-sm text-gray-400 mt-1">Clique em <strong>Criar Oferta Relâmpago</strong> para começar</p>
                </Card>
            )}

            {activeOffers.length > 0 && (
                <div className="space-y-3">
                    <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Ofertas Ativas</h2>
                    {activeOffers.map(product => (
                        <Card key={product.id} className="p-4 border-yellow-300 bg-yellow-50/30">
                            <div className="flex items-center gap-4">
                                <div className="w-14 h-14 bg-gray-100 rounded-xl overflow-hidden flex-shrink-0 relative">
                                    {product.image_url
                                        ? <Image src={product.image_url} alt={product.name} fill className="object-cover" />
                                        : <div className="w-full h-full flex items-center justify-center"><Zap className="w-5 h-5 text-gray-300" /></div>
                                    }
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="font-semibold text-gray-900 truncate">{product.name}</p>
                                    <div className="flex items-center gap-2 mt-0.5">
                                        <span className="text-gray-400 line-through text-sm">{fmt(product.price)}</span>
                                        <span className="text-red-600 font-bold">{fmt(product.flash_sale_price!)}</span>
                                        <span className="text-xs bg-red-100 text-red-600 px-1.5 py-0.5 rounded-full font-bold">
                                            -{(100 - (product.flash_sale_price! / product.price * 100)).toFixed(0)}%
                                        </span>
                                    </div>
                                </div>
                                <div className="text-right flex-shrink-0 space-y-1">
                                    <div className="text-xs text-yellow-700 font-medium flex items-center gap-1 justify-end">
                                        <Timer className="w-3 h-3" />
                                        Expira {format(new Date(product.flash_sale_end_at!), "dd/MM HH:mm", { locale: ptBR })}
                                    </div>
                                    <div className="text-xs text-green-600 font-bold flex items-center gap-1 justify-end">
                                        <CheckCircle2 className="w-3 h-3" /> Ativa na Home
                                    </div>
                                    <button
                                        onClick={() => handleCancel(product)}
                                        className="text-xs text-red-500 hover:text-red-700 underline"
                                    >
                                        Encerrar
                                    </button>
                                </div>
                            </div>
                        </Card>
                    ))}
                </div>
            )}

            {/* Dialog */}
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <Zap className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                            {step === 1 ? 'Selecionar Produto' : 'Configurar Oferta'}
                        </DialogTitle>
                    </DialogHeader>

                    {step === 1 && (
                        <div className="space-y-3">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <Input
                                    placeholder="Buscar produto..."
                                    className="pl-9"
                                    value={search}
                                    onChange={e => setSearch(e.target.value)}
                                    autoFocus
                                />
                            </div>

                            <div className="max-h-80 overflow-y-auto space-y-1 -mx-1 px-1">
                                {filteredProducts.length === 0 && (
                                    <div className="text-center text-gray-400 py-8 text-sm space-y-2">
                                        {products.length === 0 ? (
                                            <>
                                                <p>Esta loja ainda não tem produtos cadastrados.</p>
                                                <a href="/seller/products" className="text-yellow-600 hover:underline font-medium inline-block mt-1">
                                                    Cadastrar produto →
                                                </a>
                                            </>
                                        ) : availableProducts.length === 0 ? (
                                            <p>Todos os produtos já estão com oferta ativa.</p>
                                        ) : (
                                            <p>Nenhum produto encontrado para "<strong>{search}</strong>"</p>
                                        )}
                                    </div>
                                )}
                                {filteredProducts.map(p => (
                                    <button
                                        key={p.id}
                                        onClick={() => handleSelectProduct(p)}
                                        className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors text-left group"
                                    >
                                        <div className="w-12 h-12 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0 relative">
                                            {p.image_url
                                                ? <Image src={p.image_url} alt={p.name} fill className="object-cover" />
                                                : <div className="w-full h-full flex items-center justify-center"><Tag className="w-4 h-4 text-gray-300" /></div>
                                            }
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="font-medium text-gray-900 truncate text-sm">{p.name}</p>
                                            <p className="text-gray-500 text-xs">{fmt(p.price)}</p>
                                        </div>
                                        <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-gray-500 flex-shrink-0" />
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {step === 2 && selectedProduct && (
                        <div className="space-y-4">
                            {/* Selected product */}
                            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                                <div className="w-12 h-12 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0 relative">
                                    {selectedProduct.image_url
                                        ? <Image src={selectedProduct.image_url} alt={selectedProduct.name} fill className="object-cover" />
                                        : <div className="w-full h-full flex items-center justify-center"><Tag className="w-4 h-4 text-gray-300" /></div>
                                    }
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="font-semibold text-sm truncate">{selectedProduct.name}</p>
                                    <p className="text-xs text-gray-500">Preço original: {fmt(selectedProduct.price)}</p>
                                </div>
                                <button onClick={() => setStep(1)} className="text-gray-400 hover:text-gray-600">
                                    <X className="w-4 h-4" />
                                </button>
                            </div>

                            {/* Discount mode toggle */}
                            <div>
                                <Label className="text-sm mb-2 block">Tipo de desconto</Label>
                                <div className="grid grid-cols-2 gap-2">
                                    <button
                                        onClick={() => { setDiscountMode('percent'); setDiscountValue('10') }}
                                        className={`py-2 rounded-xl text-sm font-medium border transition-colors ${discountMode === 'percent' ? 'bg-yellow-500 border-yellow-500 text-black' : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'}`}
                                    >
                                        % Desconto
                                    </button>
                                    <button
                                        onClick={() => { setDiscountMode('price'); setDiscountValue('') }}
                                        className={`py-2 rounded-xl text-sm font-medium border transition-colors ${discountMode === 'price' ? 'bg-yellow-500 border-yellow-500 text-black' : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'}`}
                                    >
                                        R$ Preco fixo
                                    </button>
                                </div>
                            </div>

                            {/* Value input */}
                            <div>
                                <Label className="text-sm mb-2 block">
                                    {discountMode === 'percent' ? 'Percentual de desconto (%)' : 'Preço da oferta (R$)'}
                                </Label>
                                <Input
                                    type="number"
                                    step={discountMode === 'percent' ? '1' : '0.01'}
                                    min="1"
                                    max={discountMode === 'percent' ? '90' : undefined}
                                    value={discountValue}
                                    onChange={e => setDiscountValue(e.target.value)}
                                    placeholder={discountMode === 'percent' ? 'Ex: 20' : 'Ex: 79.90'}
                                    className="text-lg font-bold"
                                    autoFocus
                                />
                            </div>

                            {/* Price preview */}
                            {previewPrice && previewPrice > 0 && previewPrice < selectedProduct.price && (
                                <div className="bg-green-50 border border-green-200 rounded-xl px-4 py-3 flex items-center justify-between">
                                    <span className="text-sm text-green-700">Preço final da oferta</span>
                                    <span className="text-xl font-bold text-green-700">{fmt(previewPrice)}</span>
                                </div>
                            )}

                            {/* Duration */}
                            <div>
                                <Label className="text-sm mb-2 block">Duração da oferta</Label>
                                <Select value={duration} onValueChange={setDuration}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="1">1 hora</SelectItem>
                                        <SelectItem value="2">2 horas</SelectItem>
                                        <SelectItem value="4">4 horas</SelectItem>
                                        <SelectItem value="12">12 horas</SelectItem>
                                        <SelectItem value="24">24 horas</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="flex gap-2 pt-1">
                                <Button variant="outline" className="flex-1" onClick={() => setStep(1)}>
                                    Voltar
                                </Button>
                                <Button
                                    className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-black font-bold gap-2"
                                    onClick={handleSave}
                                    disabled={saving || !previewPrice || previewPrice <= 0 || previewPrice >= selectedProduct.price}
                                >
                                    <Zap className="w-4 h-4" />
                                    {saving ? 'Salvando...' : 'Ativar Oferta'}
                                </Button>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    )
}
