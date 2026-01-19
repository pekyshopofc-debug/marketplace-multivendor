'use client'

import { useState } from 'react'
import { useCart } from '@/context/CartContext'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { Separator } from '@/components/ui/separator'
import { ShoppingCart, Trash2, Plus, Minus, Truck, X } from 'lucide-react'
import Image from 'next/image'
import { toast } from 'sonner'

export function CartDrawer() {
    const { items, getItemsByStore, removeFromCart, updateQuantity, cartCount, cartTotal, savedCep, setSavedCep } = useCart()
    const [isOpen, setIsOpen] = useState(false)
    const [cep, setCep] = useState(savedCep)
    const [calculating, setCalculating] = useState(false)
    const [shippingOptions, setShippingOptions] = useState<Record<string, any>>({})
    const [selectedShipping, setSelectedShipping] = useState<Record<string, any>>({})

    const itemsByStore = getItemsByStore()

    const handleCalculateShipping = async () => {
        if (cep.length < 8) {
            toast.error('CEP inválido')
            return
        }

        setCalculating(true)
        try {
            const res = await fetch('/api/shipping/calculate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    destination_cep: cep,
                    items: items
                })
            })

            if (res.ok) {
                const data = await res.json()
                setShippingOptions(data)
                setSavedCep(cep) // Save CEP for checkout

                // Auto-select first option for each store
                const initialSelected: Record<string, any> = {}
                Object.keys(data).forEach(storeId => {
                    if (data[storeId].options.length > 0) {
                        initialSelected[storeId] = data[storeId].options[0]
                    }
                })
                setSelectedShipping(initialSelected)
            } else {
                toast.error('Erro ao calcular frete')
            }
        } catch (error) {
            toast.error('Erro ao conectar com servidor')
        } finally {
            setCalculating(false)
        }
    }

    const formatCurrency = (val: number) => {
        return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val)
    }

    const totalShipping = Object.values(selectedShipping).reduce((acc, opt) => acc + opt.price, 0)
    const grandTotal = cartTotal + totalShipping

    return (
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild>
                <Button variant="outline" size="icon" className="relative">
                    <ShoppingCart className="w-5 h-5" />
                    {cartCount > 0 && (
                        <span className="absolute -top-2 -right-2 bg-amber-400 text-gray-900 text-[10px] w-5 h-5 rounded-full flex items-center justify-center font-bold">
                            {cartCount}
                        </span>
                    )}
                </Button>
            </SheetTrigger>
            <SheetContent className="w-full sm:w-[500px] flex flex-col p-0">
                <SheetHeader className="p-6 border-b">
                    <SheetTitle className="flex items-center gap-2">
                        <ShoppingCart className="w-5 h-5" />
                        Seu Carrinho
                    </SheetTitle>
                </SheetHeader>

                <div className="flex-1 overflow-y-auto p-6 space-y-8">
                    {items.length === 0 ? (
                        <div className="text-center py-10 text-gray-400">
                            <ShoppingCart className="w-16 h-16 mx-auto mb-4 opacity-20" />
                            <p>Seu carrinho está vazio</p>
                            <Button variant="link" onClick={() => setIsOpen(false)}>
                                Continuar comprando
                            </Button>
                        </div>
                    ) : (
                        Object.entries(itemsByStore).map(([storeId, storeItems]) => (
                            <div key={storeId} className="space-y-4">
                                <div className="flex items-center gap-2 text-sm font-semibold text-gray-700 bg-gray-50 p-2 rounded-lg">
                                    <div className="w-2 h-2 rounded-full bg-blue-500" />
                                    Loja: {storeItems[0].store_id.substring(0, 8)}... {/* In real app fetching store name would be better */}
                                </div>

                                {storeItems.map((item) => (
                                    <div key={item.id} className="flex gap-4">
                                        <div className="w-20 h-20 bg-gray-100 rounded-lg overflow-hidden relative flex-shrink-0">
                                            {item.image_url && (
                                                <Image src={item.image_url} alt={item.title} fill className="object-cover" />
                                            )}
                                        </div>
                                        <div className="flex-1 space-y-1">
                                            <h4 className="font-medium text-sm line-clamp-2">{item.title}</h4>
                                            <p className="font-bold text-gray-900">{formatCurrency(item.price)}</p>

                                            <div className="flex items-center gap-3 mt-2">
                                                <div className="flex items-center border rounded-md">
                                                    <button
                                                        className="px-2 py-1 hover:bg-gray-100"
                                                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                                    >
                                                        <Minus className="w-3 h-3" />
                                                    </button>
                                                    <span className="text-sm w-6 text-center">{item.quantity}</span>
                                                    <button
                                                        className="px-2 py-1 hover:bg-gray-100"
                                                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                                    >
                                                        <Plus className="w-3 h-3" />
                                                    </button>
                                                </div>
                                                <button
                                                    onClick={() => removeFromCart(item.id)}
                                                    className="text-gray-400 hover:text-red-500"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}

                                {/* Shipping for this store */}
                                <div className="border-t pt-4">
                                    {shippingOptions[storeId] ? (
                                        <div className="space-y-3">
                                            <p className="text-sm font-medium text-gray-700 flex items-center gap-2">
                                                <Truck className="w-4 h-4" />
                                                Opções de Entrega:
                                            </p>
                                            <div className="space-y-2">
                                                {shippingOptions[storeId].options.map((option: any, idx: number) => (
                                                    <div
                                                        key={idx}
                                                        className={`flex items-center justify-between p-3 border rounded-lg text-sm cursor-pointer transition-colors ${selectedShipping[storeId]?.service_name === option.service_name ? 'border-blue-500 bg-blue-50' : 'hover:bg-gray-50'}`}
                                                        onClick={() => setSelectedShipping({ ...selectedShipping, [storeId]: option })}
                                                    >
                                                        <div>
                                                            <div className="font-medium">{option.name}</div>
                                                            <div className="text-gray-500 text-xs">{option.description} • {option.days} dia(s)</div>
                                                        </div>
                                                        <div className="font-bold text-gray-900">
                                                            {option.price === 0 ? <span className="text-green-600">Grátis</span> : formatCurrency(option.price)}
                                                        </div>
                                                    </div>
                                                ))}
                                                {shippingOptions[storeId].options.length === 0 && (
                                                    <p className="text-sm text-red-500 bg-red-50 p-2 rounded">
                                                        Nenhuma opção de entrega disponível para este CEP.
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="text-sm text-gray-400 italic">
                                            Calcule o frete para ver opções
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))
                    )}
                </div>

                <div className="p-6 border-t bg-gray-50">
                    <div className="space-y-4 mb-4">
                        <div className="flex gap-2">
                            <Input
                                placeholder="Digite seu CEP"
                                value={cep}
                                onChange={(e) => setCep(e.target.value.replace(/\D/g, '').substring(0, 8))}
                            />
                            <Button onClick={handleCalculateShipping} disabled={calculating || items.length === 0}>
                                {calculating ? '...' : 'Calcular'}
                            </Button>
                        </div>
                    </div>

                    <div className="space-y-2 text-sm text-gray-600">
                        <div className="flex justify-between">
                            <span>Subtotal</span>
                            <span>{formatCurrency(cartTotal)}</span>
                        </div>
                        <div className="flex justify-between">
                            <span>Frete</span>
                            <span>{totalShipping > 0 ? formatCurrency(totalShipping) : '--'}</span>
                        </div>
                        <div className="flex justify-between font-bold text-lg text-gray-900 pt-2 border-t mt-2">
                            <span>Total</span>
                            <span>{formatCurrency(grandTotal)}</span>
                        </div>
                    </div>

                    <Button
                        className="w-full mt-6 bg-green-600 hover:bg-green-700 h-12 text-lg"
                        disabled={items.length === 0}
                        onClick={() => {
                            setIsOpen(false)
                            window.location.href = '/checkout'
                        }}
                    >
                        Finalizar Compra
                    </Button>
                </div>
            </SheetContent>
        </Sheet>
    )
}
