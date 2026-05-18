'use client'

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { toast } from 'sonner'
import { supabase } from '@/lib/db'

export interface CartItem {
    id: string
    product_id: string
    store_id: string
    title: string
    price: number
    image_url: string
    quantity: number
    weight?: number // in kg
    width?: number // in cm
    height?: number // in cm
    length?: number // in cm
}

interface CartContextType {
    items: CartItem[]
    addToCart: (item: Omit<CartItem, 'quantity'> & { quantity?: number }) => void
    removeFromCart: (itemId: string) => void
    updateQuantity: (itemId: string, quantity: number) => void
    clearCart: () => void
    cartCount: number
    cartTotal: number
    getItemsByStore: () => Record<string, CartItem[]>
    isLoaded: boolean
    savedCep: string
    setSavedCep: (cep: string) => void
    voucher: {
        code: string;
        discount_type: 'percent' | 'fixed';
        discount_value: number;
        min_order_amount?: number;
        valid_store_ids?: string[] | null // null = all, [] = none, [...] = specific
    } | null
    discountAmount: number
    applyVoucher: (code: string) => Promise<boolean>
    removeVoucher: () => void
}

const CartContext = createContext<CartContextType | undefined>(undefined)

export function CartProvider({ children }: { children: ReactNode }) {
    const [items, setItems] = useState<CartItem[]>([])
    const [isLoaded, setIsLoaded] = useState(false)
    const [savedCep, setSavedCepState] = useState('')
    const [voucher, setVoucher] = useState<{
        code: string
        discount_type: 'percent' | 'fixed'
        discount_value: number
        min_order_amount?: number
        valid_store_ids?: string[] | null
    } | null>(null)

    // Load from localStorage on mount
    useEffect(() => {
        const savedCart = localStorage.getItem('marketplace_cart')
        if (savedCart) {
            try {
                setItems(JSON.parse(savedCart))
            } catch (e) {
                console.error('Failed to parse cart', e)
            }
        }
        const cep = localStorage.getItem('marketplace_cep')
        if (cep) setSavedCepState(cep)

        const savedVoucher = localStorage.getItem('marketplace_voucher')
        if (savedVoucher) {
            try {
                setVoucher(JSON.parse(savedVoucher))
            } catch (e) { console.error(e) }
        }

        setIsLoaded(true)
    }, [])

    // Save to localStorage on change
    useEffect(() => {
        if (isLoaded) {
            localStorage.setItem('marketplace_cart', JSON.stringify(items))
            if (voucher) {
                localStorage.setItem('marketplace_voucher', JSON.stringify(voucher))
            } else {
                localStorage.removeItem('marketplace_voucher')
            }
        }
    }, [items, isLoaded, voucher])

    const applyVoucher = async (code: string) => {
        try {
            const res = await fetch('/api/vouchers/verify', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ code })
            })
            const data = await res.json()

            if (res.ok) {
                // Check min order amount
                if (data.min_order_amount && cartTotal < data.min_order_amount) {
                    toast.error(`Valor mínimo para este cupom: R$ ${data.min_order_amount}`)
                    return false
                }

                setVoucher({
                    code: data.code,
                    discount_type: data.discount_type || 'percent',
                    discount_value: data.discount_value || 10,
                    min_order_amount: data.min_order_amount,
                    valid_store_ids: data.valid_store_ids
                })
                toast.success('Cupom aplicado!')
                return true
            } else {
                toast.error(data.error || 'Cupom inválido')
                return false
            }
        } catch (e) {
            toast.error('Erro ao validar cupom')
            return false
        }
    }

    const removeVoucher = () => {
        setVoucher(null)
        toast.success('Cupom removido')
    }

    const addToCart = (newItem: Omit<CartItem, 'quantity'> & { quantity?: number }) => {
        const qtyToAdd = newItem.quantity || 1
        setItems(prev => {
            const existing = prev.find(i => i.product_id === newItem.product_id)
            if (existing) {
                toast.success('Quantidade atualizada no carrinho')
                return prev.map(i =>
                    i.product_id === newItem.product_id
                        ? { ...i, quantity: i.quantity + qtyToAdd }
                        : i
                )
            }
            toast.success('Produto adicionado ao carrinho')
            return [...prev, { ...newItem, quantity: qtyToAdd, id: `${newItem.product_id}-${Date.now()}` }]
        })
    }

    const removeFromCart = (itemId: string) => {
        setItems(prev => prev.filter(i => i.id !== itemId))
        toast.success('Item removido')
    }

    const updateQuantity = (itemId: string, quantity: number) => {
        if (quantity < 1) return removeFromCart(itemId)
        setItems(prev => prev.map(i => i.id === itemId ? { ...i, quantity } : i))
    }

    const clearCart = () => {
        setItems([])
        setVoucher(null)
        localStorage.removeItem('marketplace_cart')
        localStorage.removeItem('marketplace_voucher')
    }

    const getItemsByStore = () => {
        return items.reduce((acc, item) => {
            if (!acc[item.store_id]) acc[item.store_id] = []
            acc[item.store_id].push(item)
            return acc
        }, {} as Record<string, CartItem[]>)
    }

    const cartCount = items.reduce((acc, item) => acc + item.quantity, 0)
    const cartTotal = items.reduce((acc, item) => acc + (item.price * item.quantity), 0)

    // Calculate Discount
    let discountAmount = 0
    if (voucher) {
        // Calculate eligible total based on voucher scope
        const eligibleTotal = items.reduce((acc, item) => {
            // If valid_store_ids is null, it applies to all. If it's array, check inclusion.
            if (voucher.valid_store_ids === null || voucher.valid_store_ids === undefined) {
                return acc + (item.price * item.quantity)
            }
            if (Array.isArray(voucher.valid_store_ids) && voucher.valid_store_ids.includes(item.store_id)) {
                return acc + (item.price * item.quantity)
            }
            return acc
        }, 0)

        // Only apply if eligible total meets min order amount
        if (!voucher.min_order_amount || eligibleTotal >= voucher.min_order_amount) {
            if (voucher.discount_type === 'percent') {
                discountAmount = eligibleTotal * (voucher.discount_value / 100)
            } else {
                // Fixed discount - be careful not to exceed eligible total
                discountAmount = Math.min(voucher.discount_value, eligibleTotal)
            }
        }
    }

    // Ensure discount doesn't exceed total
    if (discountAmount > cartTotal) discountAmount = cartTotal

    const setSavedCep = (cep: string) => {
        setSavedCepState(cep)
        localStorage.setItem('marketplace_cep', cep)
    }

    return (
        <CartContext.Provider value={{
            items,
            addToCart,
            removeFromCart,
            updateQuantity,
            clearCart,
            cartCount,
            cartTotal,
            getItemsByStore,
            isLoaded,
            savedCep,
            setSavedCep,
            voucher,
            discountAmount,
            applyVoucher,
            removeVoucher
        }}>
            {children}
        </CartContext.Provider>
    )
}

export const useCart = () => {
    const context = useContext(CartContext)
    if (context === undefined) {
        throw new Error('useCart must be used within a CartProvider')
    }
    return context
}
