'use client'

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { toast } from 'sonner'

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
    addToCart: (item: Omit<CartItem, 'quantity'>) => void
    removeFromCart: (itemId: string) => void
    updateQuantity: (itemId: string, quantity: number) => void
    clearCart: () => void
    cartCount: number
    cartTotal: number
    getItemsByStore: () => Record<string, CartItem[]>
    isLoaded: boolean
    savedCep: string
    setSavedCep: (cep: string) => void
}

const CartContext = createContext<CartContextType | undefined>(undefined)

export function CartProvider({ children }: { children: ReactNode }) {
    const [items, setItems] = useState<CartItem[]>([])
    const [isLoaded, setIsLoaded] = useState(false)
    const [savedCep, setSavedCepState] = useState('')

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
        setIsLoaded(true)
    }, [])

    // Save to localStorage on change
    useEffect(() => {
        if (isLoaded) {
            localStorage.setItem('marketplace_cart', JSON.stringify(items))
        }
    }, [items, isLoaded])

    const addToCart = (newItem: Omit<CartItem, 'quantity'>) => {
        setItems(prev => {
            const existing = prev.find(i => i.product_id === newItem.product_id)
            if (existing) {
                toast.success('Quantidade atualizada no carrinho')
                return prev.map(i =>
                    i.product_id === newItem.product_id
                        ? { ...i, quantity: i.quantity + 1 }
                        : i
                )
            }
            toast.success('Produto adicionado ao carrinho')
            return [...prev, { ...newItem, quantity: 1, id: `${newItem.product_id}-${Date.now()}` }]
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
        localStorage.removeItem('marketplace_cart')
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
            setSavedCep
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
