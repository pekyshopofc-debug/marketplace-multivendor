'use client'

import { useState } from 'react'
import { ShoppingBag, CreditCard, Minus, Plus, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useCart } from '@/context/CartContext'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'

interface ProductActionsProps {
    product: {
        id: string
        title: string
        price: number
        image_url: string
        store_id: string
        slug: string
    }
}

export function ProductActions({ product }: ProductActionsProps) {
    const { addToCart } = useCart()
    const router = useRouter()
    const [quantity, setQuantity] = useState(1)
    const [isAdding, setIsAdding] = useState(false)

    const handleAddToCart = () => {
        setIsAdding(true)
        addToCart({
            id: product.id,
            product_id: product.id,
            store_id: product.store_id,
            title: product.title,
            price: product.price,
            image_url: product.image_url,
            quantity: quantity,
            weight: 0.5, // Default/Placeholder
            width: 20,
            height: 20,
            length: 20
        })

        // Visual feedback
        setTimeout(() => setIsAdding(false), 1000)
    }

    const handleBuyNow = () => {
        addToCart({
            id: product.id,
            product_id: product.id,
            store_id: product.store_id,
            title: product.title,
            price: product.price,
            image_url: product.image_url,
            quantity: quantity,
            weight: 0.5,
            width: 20,
            height: 20,
            length: 20
        })
        router.push('/checkout')
    }

    return (
        <div className="space-y-4">
            {/* Quantity Selector */}
            <div className="flex items-center gap-4 mb-6">
                <span className="text-gray-600 font-medium">Quantidade:</span>
                <div className="flex items-center border border-gray-200 rounded-xl bg-gray-50">
                    <button
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        className="w-10 h-10 flex items-center justify-center text-gray-500 hover:text-teal-600 transition-colors"
                        disabled={quantity <= 1}
                    >
                        <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-10 text-center font-bold text-gray-900">{quantity}</span>
                    <button
                        onClick={() => setQuantity(quantity + 1)}
                        className="w-10 h-10 flex items-center justify-center text-gray-500 hover:text-teal-600 transition-colors"
                    >
                        <Plus className="w-4 h-4" />
                    </button>
                </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
                <Button
                    onClick={handleBuyNow}
                    className="flex-1 py-7 text-lg rounded-2xl bg-[#2E7D32] hover:bg-green-700 shadow-lg shadow-green-900/10 transition-all hover:scale-[1.02] active:scale-[0.98]"
                >
                    <CreditCard className="w-5 h-5 mr-2" />
                    Comprar Agora
                </Button>

                <Button
                    variant="outline"
                    onClick={handleAddToCart}
                    className={`flex-1 py-7 text-lg rounded-2xl border-2 transition-all hover:bg-green-50 hover:text-[#2E7D32] hover:border-[#2E7D32] ${isAdding ? 'bg-green-50 border-[#2E7D32] text-[#2E7D32]' : 'border-gray-200 text-gray-600'}`}
                >
                    {isAdding ? <Check className="w-5 h-5 mr-2" /> : <ShoppingBag className="w-5 h-5 mr-2" />}
                    {isAdding ? 'Adicionado!' : 'Adicionar ao Carrinho'}
                </Button>
            </div>

            <p className="text-center text-sm text-gray-400 mt-4 flex items-center justify-center gap-2">
                <ShieldCheck className="w-4 h-4" /> Compra 100% Segura e Garantida
            </p>
        </div>
    )
}

import { ShieldCheck } from 'lucide-react'
