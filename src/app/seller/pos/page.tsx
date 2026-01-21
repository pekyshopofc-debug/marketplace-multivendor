'use client'

import { useState, useEffect, useCallback } from 'react'
import {
    Search,
    ShoppingCart,
    UserPlus,
    Plus,
    Minus,
    Trash2,
    Package,
    Menu,
    Home,
    Printer,
    LogOut
} from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import CustomerDialog from './components/CustomerDialog'
import PaymentDialog from './components/PaymentDialog'

interface Product {
    id: string
    title: string
    price: number
    image_url?: string
    image?: string
    sku?: string
    code?: string
    category_id?: string
}

interface CartItem {
    product: Product
    quantity: number
}

export default function POSPage() {
    const [cart, setCart] = useState<CartItem[]>([])
    const [searchQuery, setSearchQuery] = useState('')
    const [selectedCategory, setSelectedCategory] = useState('Todos')
    const [isCustomerDialogOpen, setIsCustomerDialogOpen] = useState(false)
    const [isPaymentDialogOpen, setIsPaymentDialogOpen] = useState(false)
    const [selectedCustomer, setSelectedCustomer] = useState<any>(null)
    const [products, setProducts] = useState<any[]>([])
    const [loading, setLoading] = useState(true)

    const fetchProducts = useCallback(async () => {
        try {
            const response = await fetch('/api/seller/products')
            const data = await response.json()
            if (response.ok) {
                setProducts(data)
            }
        } catch (error) {
            console.error('Error fetching products:', error)
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        fetchProducts()
    }, [fetchProducts])

    const addToCart = (product: Product) => {
        setCart(prev => {
            const existing = prev.find(item => item.product.id === product.id)
            if (existing) {
                return prev.map(item =>
                    item.product.id === product.id
                        ? { ...item, quantity: item.quantity + 1 }
                        : item
                )
            }
            return [...prev, { product, quantity: 1 }]
        })
    }

    const removeFromCart = (productId: string) => {
        setCart(prev => prev.filter(item => item.product.id !== productId))
    }

    const updateQuantity = (productId: string, delta: number) => {
        setCart(prev => prev.map(item => {
            if (item.product.id === productId) {
                const newQty = item.quantity + delta
                return newQty > 0 ? { ...item, quantity: newQty } : item
            }
            return item
        }))
    }

    const handlePaymentSuccess = () => {
        setCart([])
        setSelectedCustomer(null)
        setSearchQuery('')
    }

    const subtotal = cart.reduce((acc, item) => acc + (item.product.price * item.quantity), 0)
    const discount = 0
    const total = subtotal - discount

    const filteredProducts = products.filter(p =>
        (p.title).toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p.sku || '').toLowerCase().includes(searchQuery.toLowerCase())
    )

    return (
        <div className="h-screen w-full bg-gray-50 flex flex-col overflow-hidden font-sans">
            {/* Header Azul */}
            <header className="h-16 bg-blue-600 px-6 flex items-center justify-between shrink-0 shadow-md z-10">
                <div className="flex items-center gap-4 text-white">
                    <div className="p-2 bg-white/10 rounded-lg">
                        <Home className="w-5 h-5" />
                    </div>
                    <div>
                        <h1 className="font-bold text-lg leading-tight">PDV - Ponto de Venda</h1>
                        <p className="text-xs text-blue-100 opacity-90">Store Name • ID: #12345</p>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <Button variant="outline" className="bg-blue-700 border-none text-white hover:bg-blue-800 gap-2 h-9">
                        <Printer className="w-4 h-4" />
                        Ult. Vendas
                    </Button>
                    <div className="h-9 px-4 bg-blue-500 rounded-md flex items-center justify-center text-white font-bold text-sm">
                        <ShoppingCart className="w-4 h-4 mr-2" />
                        {cart.reduce((acc, i) => acc + i.quantity, 0)} itens
                    </div>
                </div>
            </header>

            {/* Main Content Area */}
            <div className="flex-1 flex overflow-hidden">
                {/* Left Side - Products */}
                <div className="flex-1 flex flex-col min-w-0 bg-gray-50/50">
                    {/* Search Bar */}
                    <div className="p-6 pb-2">
                        <div className="relative">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                            <Input
                                placeholder="Buscar por nome ou código do produto..."
                                className="h-14 pl-12 text-lg rounded-xl shadow-sm border-gray-200 focus:border-blue-500 focus:ring-blue-500 bg-white"
                                value={searchQuery}
                                onChange={e => setSearchQuery(e.target.value)}
                                autoFocus
                            />
                        </div>
                    </div>

                    {/* Filter Tabs */}
                    <div className="px-6 flex items-center gap-4 overflow-x-auto pb-4 no-scrollbar">
                        <div className="flex flex-col items-center cursor-pointer group">
                            <div className={`w-14 h-14 rounded-full flex items-center justify-center mb-1 transition-all ${selectedCategory === 'Todos' ? 'bg-blue-900 shadow-blue-200 shadow-lg scale-110' : 'bg-white shadow-sm group-hover:bg-gray-100'}`}>
                                <Package className={`w-6 h-6 ${selectedCategory === 'Todos' ? 'text-white' : 'text-gray-600'}`} />
                            </div>
                            <span className={`text-xs font-medium ${selectedCategory === 'Todos' ? 'text-blue-900 font-bold' : 'text-gray-500'}`}>Todos</span>
                        </div>
                        {/* Mock Categories */}
                        {['Eletrônicos', 'Casa', 'Ferramentas', 'Acessórios'].map(cat => (
                            <div key={cat} onClick={() => setSelectedCategory(cat)} className="flex flex-col items-center cursor-pointer group">
                                <div className={`w-14 h-14 rounded-full flex items-center justify-center mb-1 transition-all ${selectedCategory === cat ? 'bg-blue-600 shadow-lg scale-110' : 'bg-white shadow-sm group-hover:bg-gray-100'}`}>
                                    <span className="text-xl">📦</span>
                                </div>
                                <span className={`text-xs font-medium ${selectedCategory === cat ? 'text-blue-600 font-bold' : 'text-gray-500'}`}>{cat}</span>
                            </div>
                        ))}
                    </div>

                    {/* Product Grid */}
                    <div className="p-6 pt-2 overflow-y-auto flex-1">
                        <p className="text-sm text-gray-500 mb-4 font-medium">{filteredProducts.length} produto(s) encontrado(s)</p>

                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 pb-20">
                            {filteredProducts.map(product => (
                                <div
                                    key={product.id}
                                    className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden cursor-pointer group hover:shadow-md transition-all hover:border-blue-200 flex flex-col"
                                    onClick={() => addToCart(product)}
                                >
                                    <div className="aspect-square bg-gray-50 flex items-center justify-center text-5xl relative overflow-hidden">
                                        {product.image_url ? (
                                            <img src={product.image_url} alt={product.title} className="w-full h-full object-cover" />
                                        ) : (
                                            product.image || '📦'
                                        )}
                                        <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <Badge className="bg-gray-900 text-white hover:bg-black">
                                                {product.sku || product.code}
                                            </Badge>
                                        </div>
                                    </div>
                                    <div className="p-3 flex-1 flex flex-col justify-between">
                                        <div>
                                            <h3 className="font-semibold text-gray-800 text-sm leading-tight line-clamp-2 mb-1">
                                                {product.title || product.name}
                                            </h3>
                                        </div>
                                        <div className="flex items-center justify-between mt-2">
                                            <span className="font-bold text-gray-900">
                                                R$ {product.price.toFixed(2)}
                                            </span>
                                            <div className="w-6 h-6 rounded-full bg-blue-900 text-white flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                                                <Plus className="w-3 h-3" />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Right Sidebar - Cart */}
                <div className="w-[400px] bg-white border-l shadow-xl flex flex-col z-20 shrink-0">
                    {/* Cart Header */}
                    <div className="p-4 border-b">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="font-bold text-lg text-gray-900 flex items-center gap-2">
                                <ShoppingCart className="w-5 h-5" />
                                Carrinho ({cart.length})
                            </h2>
                        </div>

                        <div className="space-y-2">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                                <Input
                                    placeholder="Buscar cliente..."
                                    className="pl-9 h-10 border-gray-200 focus:border-green-500 focus:ring-green-500 rounded-md bg-gray-50 text-sm"
                                    value={selectedCustomer ? selectedCustomer.full_name : ''}
                                    readOnly={!!selectedCustomer}
                                />
                                {selectedCustomer && (
                                    <button
                                        onClick={() => setSelectedCustomer(null)}
                                        className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-red-500"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                )}
                            </div>
                            <Button
                                variant="outline"
                                onClick={() => setIsCustomerDialogOpen(true)}
                                className="w-full border-dashed border-green-500 text-green-600 hover:bg-green-50 h-9 text-sm font-medium"
                            >
                                <UserPlus className="w-4 h-4 mr-2" />
                                {selectedCustomer ? 'Alterar Cliente' : 'Novo Cliente'}
                            </Button>
                        </div>
                    </div>

                    {/* Cart Items */}
                    <ScrollArea className="flex-1 p-4">
                        {cart.length === 0 ? (
                            <div className="h-full flex flex-col items-center justify-center text-gray-400 space-y-4 min-h-[300px]">
                                <ShoppingCart className="w-16 h-16 opacity-20" />
                                <div className="text-center">
                                    <p className="font-medium text-gray-500">Carrinho vazio</p>
                                    <p className="text-sm">Clique nos produtos para adicionar</p>
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {cart.map(item => (
                                    <div key={item.product.id} className="flex gap-3 bg-gray-50 p-2 rounded-lg border border-transparent hover:border-gray-200 transition-colors group">
                                        <div className="w-12 h-12 bg-white rounded-md flex items-center justify-center text-xl shadow-sm shrink-0 overflow-hidden">
                                            {item.product.image_url ? (
                                                <img src={item.product.image_url} alt={item.product.title} className="w-full h-full object-cover" />
                                            ) : (
                                                item.product.image || '📦'
                                            )}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-medium text-gray-900 truncate">{item.product.title}</p>
                                            <p className="text-xs text-gray-500">Un: R$ {item.product.price.toFixed(2)}</p>
                                        </div>
                                        <div className="flex flex-col items-end gap-1">
                                            <span className="font-bold text-sm">R$ {(item.product.price * item.quantity).toFixed(2)}</span>

                                            <div className="flex items-center gap-2 bg-white rounded-md border shadow-sm px-1 py-0.5 h-6">
                                                <button
                                                    onClick={() => item.quantity > 1 ? updateQuantity(item.product.id, -1) : removeFromCart(item.product.id)}
                                                    className="text-gray-500 hover:text-red-500 px-1 disabled:opacity-50"
                                                >
                                                    <Minus className="w-3 h-3" />
                                                </button>
                                                <span className="text-xs font-bold w-4 text-center">{item.quantity}</span>
                                                <button
                                                    onClick={() => updateQuantity(item.product.id, 1)}
                                                    className="text-gray-500 hover:text-green-500 px-1"
                                                >
                                                    <Plus className="w-3 h-3" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </ScrollArea>

                    {/* Footer Totals */}
                    <div className="bg-gray-50 border-t p-4 space-y-4">
                        <div className="space-y-2 text-sm">
                            <div className="flex justify-between text-gray-500">
                                <span>Subtotal</span>
                                <span>R$ {subtotal.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between items-center text-gray-500">
                                <span>% Desconto</span>
                                <div className="flex items-center gap-2 w-24">
                                    <Input
                                        type="number"
                                        className="h-7 text-right bg-white"
                                        placeholder="0"
                                    />
                                </div>
                            </div>
                            <Separator className="my-2" />
                            <div className="flex justify-between items-baseline">
                                <span className="font-bold text-lg text-gray-900">Total</span>
                                <span className="font-black text-2xl text-gray-900">R$ {total.toFixed(2)}</span>
                            </div>
                        </div>

                        <Button
                            className="w-full h-12 text-lg font-bold bg-gray-700 hover:bg-gray-800 text-white shadow-lg shadow-gray-200"
                            onClick={() => setIsPaymentDialogOpen(true)}
                            disabled={cart.length === 0}
                        >
                            <Printer className="w-5 h-5 mr-2" />
                            Ir para Pagamento
                        </Button>
                    </div>
                </div>
            </div>

            <CustomerDialog
                open={isCustomerDialogOpen}
                onOpenChange={setIsCustomerDialogOpen}
                onSuccess={(customer) => setSelectedCustomer(customer)}
            />

            <PaymentDialog
                open={isPaymentDialogOpen}
                onOpenChange={setIsPaymentDialogOpen}
                total={total}
                items={cart}
                customerId={selectedCustomer?.id}
                discount={discount}
                onSuccess={handlePaymentSuccess}
            />
        </div>
    )
}
