'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/db'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Zap, Clock, Search, AlertCircle, CheckCircle2, Timer } from 'lucide-react'
import { toast } from 'sonner'
import { format, addHours, isAfter } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import Image from 'next/image'
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"

export default function FlashOffersPage() {
    const [products, setProducts] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [query, setQuery] = useState('')

    // Dialog State
    const [selectedProduct, setSelectedProduct] = useState<any>(null)
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [offerForm, setOfferForm] = useState({
        price: '',
        duration: '1'
    })

    const fetchProducts = async () => {
        setLoading(true)
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return

        // Get Store
        const { data: store } = await supabase.from('stores').select('id').eq('owner_id', user.id).single()
        if (!store) return

        // Get Products
        const { data } = await supabase
            .from('products')
            .select('*')
            .eq('store_id', store.id)
            .order('is_flash_sale_active', { ascending: false }) // Active first

        if (data) setProducts(data)
        setLoading(false)
    }

    useEffect(() => {
        fetchProducts()
    }, [])

    const handleCreateOffer = (product: any) => {
        setSelectedProduct(product)
        setOfferForm({
            price: (product.price * 0.9).toFixed(2), // Suggest 10% off
            duration: '4'
        })
        setIsDialogOpen(true)
    }

    const handleSaveOffer = async () => {
        if (!selectedProduct) return

        const price = parseFloat(offerForm.price)
        if (price >= selectedProduct.price) {
            toast.error('O preço da oferta deve ser menor que o preço original')
            return
        }

        const endDate = addHours(new Date(), parseInt(offerForm.duration))

        try {
            const { error } = await supabase
                .from('products')
                .update({
                    flash_sale_price: price,
                    flash_sale_end_at: endDate.toISOString(),
                    is_flash_sale_active: true
                })
                .eq('id', selectedProduct.id)

            if (error) throw error

            toast.success('Oferta Relâmpago ativada!')
            setIsDialogOpen(false)
            fetchProducts()
        } catch (e) {
            console.error(e)
            toast.error('Erro ao ativar oferta')
        }
    }

    const handleCancelOffer = async (product: any) => {
        if (!confirm('Deseja encerrar esta oferta?')) return

        try {
            const { error } = await supabase
                .from('products')
                .update({
                    is_flash_sale_active: false,
                    flash_sale_end_at: null,
                    flash_sale_price: null
                })
                .eq('id', product.id)

            if (error) throw error
            toast.success('Oferta encerrada')
            fetchProducts()
        } catch (e) {
            toast.error('Erro ao cancelar oferta')
        }
    }

    // Filter Logic
    const filteredProducts = products.filter(p =>
        p.name.toLowerCase().includes(query.toLowerCase())
    )

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                    <Zap className="w-6 h-6 text-yellow-500 fill-yellow-500" />
                    Ofertas Relâmpago
                </h1>
                <p className="text-gray-500">Crie ofertas com tempo limitado para impulsionar suas vendas.</p>
            </div>

            {/* Search */}
            <Card className="p-4">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input
                        placeholder="Buscar produtos..."
                        className="pl-10"
                        value={query}
                        onChange={e => setQuery(e.target.value)}
                    />
                </div>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredProducts.map(product => {
                    const isActive = product.is_flash_sale_active && product.flash_sale_end_at && isAfter(new Date(product.flash_sale_end_at), new Date())

                    return (
                        <Card key={product.id} className={`p-4 border-2 transition-all ${isActive ? 'border-yellow-400 bg-yellow-50/10' : 'border-transparent hover:border-gray-200'}`}>
                            <div className="flex gap-4">
                                <div className="w-20 h-20 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0 relative">
                                    {product.image_url ? (
                                        <Image
                                            src={product.image_url}
                                            alt={product.name}
                                            fill
                                            className="object-cover"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-gray-300">
                                            <Zap className="w-6 h-6" />
                                        </div>
                                    )}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h3 className="font-semibold text-gray-900 truncate">{product.name}</h3>
                                    <div className="text-sm text-gray-500 mt-1">
                                        Preço Original: R$ {product.price.toFixed(2)}
                                    </div>

                                    {isActive ? (
                                        <div className="mt-2 text-sm">
                                            <div className="text-red-600 font-bold flex items-center gap-1">
                                                R$ {product.flash_sale_price?.toFixed(2)}
                                                <span className="text-xs bg-red-100 text-red-600 px-1.5 py-0.5 rounded-full">-{(100 - (product.flash_sale_price / product.price * 100)).toFixed(0)}%</span>
                                            </div>
                                            <div className="text-yellow-700 text-xs flex items-center gap-1 mt-1 font-medium">
                                                <Timer className="w-3 h-3" />
                                                Expira em: {format(new Date(product.flash_sale_end_at!), "dd/MM HH:mm", { locale: ptBR })}
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="mt-3">
                                            <Button
                                                size="sm"
                                                className="w-full bg-gray-900 text-white hover:bg-black"
                                                onClick={() => handleCreateOffer(product)}
                                            >
                                                <Zap className="w-3 h-3 mr-2" />
                                                Criar Oferta
                                            </Button>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {isActive && (
                                <div className="mt-4 pt-4 border-t border-yellow-200/50 flex justify-between items-center">
                                    <span className="text-xs text-green-600 font-bold flex items-center gap-1">
                                        <CheckCircle2 className="w-3 h-3" /> Ativo na Home
                                    </span>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className="text-xs h-7 text-red-500 hover:text-red-700 hover:bg-red-50"
                                        onClick={() => handleCancelOffer(product)}
                                    >
                                        Encerrar
                                    </Button>
                                </div>
                            )}
                        </Card>
                    )
                })}
            </div>

            {/* Create Offer Dialog */}
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Oferta Relâmpago</DialogTitle>
                        <DialogDescription>
                            Configure o preço promocional e a duração para <strong>{selectedProduct?.name}</strong>.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label>Preço Original</Label>
                            <div className="text-lg font-bold text-gray-500">R$ {selectedProduct?.price.toFixed(2)}</div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="price">Preço da Oferta (R$)</Label>
                            <Input
                                id="price"
                                type="number"
                                step="0.01"
                                value={offerForm.price}
                                onChange={e => setOfferForm({ ...offerForm, price: e.target.value })}
                                className="font-bold text-red-600"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="duration">Duração</Label>
                            <Select
                                value={offerForm.duration}
                                onValueChange={v => setOfferForm({ ...offerForm, duration: v })}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Selecione a duração" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="1">1 Hora</SelectItem>
                                    <SelectItem value="2">2 Horas</SelectItem>
                                    <SelectItem value="4">4 Horas</SelectItem>
                                    <SelectItem value="12">12 Horas</SelectItem>
                                    <SelectItem value="24">24 Horas</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancelar</Button>
                        <Button onClick={handleSaveOffer} className="bg-yellow-500 hover:bg-yellow-600 text-black font-bold">
                            <Zap className="w-4 h-4 mr-2" />
                            Ativar Oferta
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}
