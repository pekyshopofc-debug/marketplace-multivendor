'use client'

import { useState } from 'react'
import { useCart } from '@/context/CartContext'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { Separator } from '@/components/ui/separator'
import { ShoppingBag, Trash2, Plus, Minus, Truck, X, ArrowRight } from 'lucide-react'
import Image from 'next/image'
import { toast } from 'sonner'
import { supabase } from '@/lib/db'
import { VoucherInput } from '@/components/marketplace/VoucherInput'

export function CartDrawer() {
    const { items, getItemsByStore, removeFromCart, updateQuantity, cartCount, cartTotal, savedCep, setSavedCep, discountAmount } = useCart()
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
                setSavedCep(cep)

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
                <button className="w-10 h-10 rounded-full bg-[#E0F2F1] text-[#2E7D32] hover:bg-[#2E7D32] hover:text-white flex items-center justify-center transition-all shadow-sm relative group">
                    <ShoppingBag className="w-5 h-5 transition-transform group-hover:scale-110" />
                    {cartCount > 0 && (
                        <span className="absolute -top-1 -right-1 w-5 h-5 bg-[#2E7D32] text-white text-[10px] font-bold flex items-center justify-center rounded-full ring-2 ring-white group-hover:bg-white group-hover:text-[#2E7D32]">
                            {cartCount}
                        </span>
                    )}
                </button>
            </SheetTrigger>
            <SheetContent className="w-full sm:w-[500px] flex flex-col p-0 border-l border-gray-100 shadow-2xl">
                <SheetHeader className="p-6 border-b border-gray-100 bg-white">
                    <SheetTitle className="flex items-center gap-3 text-xl font-bold text-gray-900">
                        <div className="w-10 h-10 rounded-full bg-[#E0F2F1] flex items-center justify-center text-[#2E7D32]">
                            <ShoppingBag className="w-5 h-5" />
                        </div>
                        Sua Sacola
                        <span className="text-sm font-normal text-gray-400 ml-auto">
                            {cartCount} {cartCount === 1 ? 'item' : 'itens'}
                        </span>
                    </SheetTitle>
                </SheetHeader>

                <div className="flex-1 overflow-y-auto p-6 space-y-8 bg-[#FDFDFD]">
                    {items.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
                            <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mb-2">
                                <ShoppingBag className="w-10 h-10 text-gray-300" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900">Sua sacola está vazia</h3>
                            <p className="text-gray-500 max-w-[200px]">Que tal explorar nossas ofertas e encontrar algo incrível?</p>
                            <Button variant="outline" onClick={() => setIsOpen(false)} className="rounded-full mt-4 border-[#2E7D32] text-[#2E7D32] hover:bg-[#E0F2F1]">
                                Continuar Comprando
                            </Button>
                        </div>
                    ) : (
                        Object.entries(itemsByStore).map(([storeId, storeItems]) => (
                            <div key={storeId} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
                                <div className="flex items-center gap-2 text-sm font-bold text-gray-800 mb-4 pb-2 border-b border-gray-50">
                                    <div className="w-2 h-2 rounded-full bg-[#2E7D32]" />
                                    Vendido por: PekyShop Oficial
                                </div>

                                <div className="space-y-4">
                                    {storeItems.map((item) => (
                                        <div key={item.id} className="flex gap-4 group">
                                            <div className="w-20 h-20 bg-gray-50 rounded-xl overflow-hidden relative flex-shrink-0 border border-gray-100">
                                                {item.image_url ? (
                                                    <Image src={item.image_url} alt={item.title} fill className="object-cover" />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center text-gray-300"><ShoppingBag className="w-6 h-6" /></div>
                                                )}
                                            </div>
                                            <div className="flex-1 flex flex-col justify-between py-0.5">
                                                <div className="flex justify-between items-start gap-2">
                                                    <h4 className="font-medium text-sm text-gray-900 line-clamp-2 leading-tight">{item.title}</h4>
                                                    <button onClick={() => removeFromCart(item.id)} className="text-gray-400 hover:text-red-500 transition-colors p-1 -mr-2 -mt-2">
                                                        <X className="w-4 h-4" />
                                                    </button>
                                                </div>

                                                <div className="flex items-end justify-between mt-2">
                                                    <p className="font-bold text-[#2E7D32]">{formatCurrency(item.price)}</p>
                                                    <div className="flex items-center bg-gray-50 rounded-lg p-0.5 border border-gray-100">
                                                        <button className="w-7 h-7 flex items-center justify-center text-gray-500 hover:text-[#2E7D32] hover:bg-white rounded-md transition-all disabled:opacity-50" onClick={() => updateQuantity(item.id, item.quantity - 1)} disabled={item.quantity <= 1}>
                                                            <Minus className="w-3 h-3" />
                                                        </button>
                                                        <span className="text-xs font-bold w-6 text-center tabular-nums">{item.quantity}</span>
                                                        <button className="w-7 h-7 flex items-center justify-center text-gray-500 hover:text-[#2E7D32] hover:bg-white rounded-md transition-all" onClick={() => updateQuantity(item.id, item.quantity + 1)}>
                                                            <Plus className="w-3 h-3" />
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {items.length > 0 && (
                    <div className="p-6 bg-white border-t border-gray-100 shadow-[0_-10px_40px_rgba(0,0,0,0.05)] z-10">
                        {/* Simple Shipping Calc */}
                        <div className="mb-6 bg-gray-50 rounded-xl p-3 border border-gray-100">
                            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 block">Calcular Frete</label>
                            <div className="flex gap-2">
                                <div className="relative flex-1">
                                    <Input
                                        placeholder="00000-000"
                                        value={cep}
                                        onChange={(e) => setCep(e.target.value.replace(/\D/g, '').substring(0, 8))}
                                        className="bg-white border-gray-200 h-10 text-sm focus-visible:ring-[#2E7D32]"
                                    />
                                    <Truck className="absolute right-3 top-2.5 w-4 h-4 text-gray-400" />
                                </div>
                                <Button onClick={handleCalculateShipping} disabled={calculating || cep.length < 8} className="bg-gray-900 text-white hover:bg-black h-10 px-4">
                                    {calculating ? '...' : 'OK'}
                                </Button>
                            </div>
                            {totalShipping > 0 && (
                                <div className="mt-2 text-xs text-[#2E7D32] font-medium flex items-center gap-1">
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#2E7D32]"></span>
                                    Frete calculado: {formatCurrency(totalShipping)}
                                </div>
                            )}
                        </div>

                        {/* Voucher Input */}
                        <div className="mb-6">
                            <VoucherInput />
                        </div>

                        <div className="space-y-2 mb-6">
                            <div className="flex justify-between text-gray-500 text-sm">
                                <span>Subtotal</span>
                                <span>{formatCurrency(cartTotal)}</span>
                            </div>
                            {discountAmount > 0 && (
                                <div className="flex justify-between text-emerald-600 text-sm font-medium">
                                    <span>Desconto</span>
                                    <span>- {formatCurrency(discountAmount)}</span>
                                </div>
                            )}
                            <div className="flex justify-between text-gray-500 text-sm">
                                <span>Frete</span>
                                <span>{totalShipping > 0 ? formatCurrency(totalShipping) : 'A calcular'}</span>
                            </div>
                            <div className="flex justify-between text-xl font-bold text-gray-900 pt-3 border-t border-gray-100">
                                <span>Total</span>
                                <span>{formatCurrency(grandTotal - discountAmount)}</span>
                            </div>
                        </div>

                        <Button
                            className="w-full h-14 rounded-xl bg-[#2E7D32] hover:bg-[#256627] text-white font-bold text-lg shadow-lg shadow-green-900/20 active:scale-[0.98] transition-all flex items-center justify-between px-6"
                            onClick={async () => {
                                setIsOpen(false)
                                try {
                                    const res = await fetch('/api/auth/me')
                                    const { user } = await res.json()

                                    if (!user) {
                                        toast.error('Faça login para finalizar a compra')
                                        window.location.href = '/login?redirectTo=/checkout'
                                    } else {
                                        window.location.href = '/checkout'
                                    }
                                } catch (e) {
                                    window.location.href = '/login?redirectTo=/checkout'
                                }
                            }}
                        >
                            <span>Finalizar Compra</span>
                            <ArrowRight className="w-5 h-5 bg-white/20 rounded-full p-0.5" />
                        </Button>
                    </div>
                )}
            </SheetContent>
        </Sheet>
    )
}
