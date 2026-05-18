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
    const [store, setStore] = useState<any>(null)
    const [loading, setLoading] = useState(true)

    const fetchData = useCallback(async () => {
        try {
            const [productsRes, storeRes] = await Promise.all([
                fetch('/api/seller/products'),
                fetch('/api/seller/profile') // Assuming this endpoint returns store details including color
            ])

            if (productsRes.ok) {
                const productsData = await productsRes.json()
                setProducts(productsData)
            }

            if (storeRes.ok) {
                const storeData = await storeRes.json()
                setStore(storeData)
            }
        } catch (error) {
            console.error('Error fetching data:', error)
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        fetchData()
    }, [fetchData])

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
        <div className="h-screen w-full bg-[#f3f4f6] flex flex-col overflow-hidden font-sans">
            {/* Header Premium */}
            <header className="h-20 bg-white px-8 flex items-center justify-between shrink-0 shadow-[0_4px_20px_-10px_rgba(0,0,0,0.1)] z-20">
                <div className="flex items-center gap-6">
                    <Button
                        variant="ghost"
                        onClick={() => window.location.href = '/seller'}
                        className="text-gray-500 hover:text-gray-900 hover:bg-gray-100 gap-2 rounded-xl h-11 px-4"
                    >
                        <LogOut className="w-5 h-5" />
                        <span className="font-semibold">Sair</span>
                    </Button>
                    <Separator orientation="vertical" className="h-8 bg-gray-200" />
                    <div className="flex items-center gap-3">
                        <div
                            className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold shadow-lg shadow-black/5"
                            style={{ backgroundColor: store?.primary_color || '#2563eb' }}
                        >
                            <Home className="w-5 h-5" />
                        </div>
                        <div>
                            <h1 className="font-extrabold text-xl text-gray-900 leading-tight tracking-tight">
                                {store?.name || 'Carregando...'}
                            </h1>
                            <p className="text-xs text-gray-500 font-medium tracking-wide opacity-80 uppercase">
                                PDV • Ponto de Venda
                            </p>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <div className="hidden md:flex flex-col items-end mr-2">
                        <span className="text-xs text-gray-400 font-medium">Caixa Aberto</span>
                        <span className="text-sm font-bold text-gray-700">Operador Loja</span>
                    </div>
                    <Avatar className="w-11 h-11 border-2 border-white shadow-md cursor-pointer hover:scale-105 transition-transform">
                        <AvatarImage src={store?.logo_url} />
                        <AvatarFallback className="bg-gray-900 text-white font-bold">L</AvatarFallback>
                    </Avatar>
                </div>
            </header>

            {/* Main Content Area */}
            <div className="flex-1 flex overflow-hidden">
                {/* Left Side - Products */}
                <div className="flex-1 flex flex-col min-w-0 bg-[#f8f9fa] relative">
                    {/* Background decoration */}
                    <div className="absolute top-0 inset-x-0 h-64 bg-gradient-to-b from-white to-transparent pointer-events-none" />

                    {/* Search & Filter Bar */}
                    <div className="px-8 pt-8 pb-4 z-10 space-y-6">
                        <div className="flex gap-4">
                            <div className="relative flex-1 group">
                                <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5 group-focus-within:text-indigo-500 transition-colors" />
                                <Input
                                    placeholder="Buscar produto por nome, código ou SKU..."
                                    className="h-16 pl-14 text-lg rounded-2xl shadow-sm border-gray-200/80 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 bg-white transition-all font-medium"
                                    value={searchQuery}
                                    onChange={e => setSearchQuery(e.target.value)}
                                    autoFocus
                                />
                            </div>
                        </div>

                        {/* Filter Tabs */}
                        <div className="flex items-center gap-3 overflow-x-auto pb-2 no-scrollbar">
                            <button
                                onClick={() => setSelectedCategory('Todos')}
                                className={`
                                    px-6 h-11 rounded-full text-sm font-bold whitespace-nowrap transition-all flex items-center gap-2 shadow-sm
                                    ${selectedCategory === 'Todos'
                                        ? 'bg-gray-900 text-white shadow-lg shadow-gray-900/20 scale-105'
                                        : 'bg-white text-gray-600 hover:bg-gray-100 hover:text-gray-900 border border-gray-200'}
                                `}
                            >
                                <Package className="w-4 h-4" />
                                Todos
                            </button>
                            {/* Mock Categories - In real app, fetch from API */}
                            {['Eletrônicos', 'Casa', 'Ferramentas', 'Acessórios', 'Moda'].map(cat => (
                                <button
                                    key={cat}
                                    onClick={() => setSelectedCategory(cat)}
                                    className={`
                                        px-6 h-11 rounded-full text-sm font-bold whitespace-nowrap transition-all shadow-sm
                                        ${selectedCategory === cat
                                            ? 'text-white shadow-lg scale-105'
                                            : 'bg-white text-gray-600 hover:bg-gray-100 hover:text-gray-900 border border-gray-200'}
                                    `}
                                    style={selectedCategory === cat ? { backgroundColor: store?.primary_color || '#2563eb', boxShadow: `0 10px 25px -10px ${store?.primary_color}80` } : {}}
                                >
                                    {cat}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Product Grid */}
                    <div className="px-8 pb-8 overflow-y-auto flex-1 z-10">
                        {filteredProducts.length === 0 ? (
                            <div className="h-64 flex flex-col items-center justify-center text-gray-400">
                                <Search className="w-12 h-12 mb-4 opacity-20" />
                                <p className="text-lg font-medium">Nenhum produto encontrado</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6 pb-20">
                                {filteredProducts.map(product => (
                                    <div
                                        key={product.id}
                                        className="bg-white rounded-[1.5rem] shadow-sm border border-gray-100/50 overflow-hidden cursor-pointer group hover:shadow-[0_8px_30px_-10px_rgba(0,0,0,0.1)] transition-all hover:-translate-y-1 relative flex flex-col h-full"
                                        onClick={() => addToCart(product)}
                                    >
                                        <div className="aspect-[4/3] bg-gray-50 flex items-center justify-center text-5xl relative overflow-hidden group-hover:opacity-95 transition-opacity">
                                            {product.image_url ? (
                                                <img src={product.image_url} alt={product.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                                            ) : (
                                                <span className="opacity-20">📦</span>
                                            )}
                                            {/* Price Tag Overlay */}
                                            <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-lg shadow-sm border border-white/50">
                                                <span className="font-extrabold text-gray-900 text-sm">
                                                    R$ {product.price.toFixed(2)}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="p-4 flex-1 flex flex-col">
                                            <h3 className="font-bold text-gray-800 text-sm leading-snug line-clamp-2 mb-auto" title={product.title}>
                                                {product.title}
                                            </h3>

                                            <div className="mt-4 flex items-center justify-between">
                                                <span className="text-xs font-mono text-gray-400 bg-gray-50 px-2 py-1 rounded-md">
                                                    {product.sku || 'SEM SKU'}
                                                </span>
                                                <div
                                                    className="w-8 h-8 rounded-full flex items-center justify-center text-white shadow-md transition-transform active:scale-90"
                                                    style={{ backgroundColor: store?.primary_color || '#2563eb' }}
                                                >
                                                    <Plus className="w-4 h-4" />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Right Sidebar - Cart */}
                <div className="w-[450px] bg-white shadow-2xl z-30 flex flex-col border-l border-gray-100">
                    {/* Cart Header */}
                    <div className="p-6 pb-2">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="font-black text-2xl text-gray-900 flex items-center gap-3">
                                <div className="p-2.5 bg-gray-100 rounded-xl">
                                    <ShoppingCart className="w-6 h-6 text-gray-900" />
                                </div>
                                Carrinho
                                <span className="text-sm font-medium text-gray-400 bg-gray-100 px-2.5 py-1 rounded-full">{cart.reduce((acc, i) => acc + i.quantity, 0)} itens</span>
                            </h2>
                        </div>

                        {/* Customer Selector */}
                        <div className="bg-gray-50 p-1.5 rounded-2xl flex gap-2 border border-gray-100 mb-4">
                            <div className="relative flex-1">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                                <Input
                                    placeholder="Adicionar cliente à venda..."
                                    className="pl-9 h-11 border-none shadow-none bg-transparent focus:ring-0 text-gray-800 placeholder:text-gray-400 font-medium"
                                    value={selectedCustomer ? selectedCustomer.full_name : ''}
                                    readOnly={!!selectedCustomer}
                                />
                                {selectedCustomer && (
                                    <button
                                        onClick={() => setSelectedCustomer(null)}
                                        className="absolute right-2 top-1/2 -translate-y-1/2 hover:bg-gray-200 p-1 rounded-full transition-colors"
                                    >
                                        <Trash2 className="w-4 h-4 text-gray-500" />
                                    </button>
                                )}
                            </div>
                            <Button
                                onClick={() => setIsCustomerDialogOpen(true)}
                                className="h-11 w-11 p-0 rounded-xl bg-white shadow-sm border border-gray-200 hover:border-indigo-300 text-gray-600 hover:text-indigo-600 transition-all hover:shadow-md"
                            >
                                <UserPlus className="w-5 h-5" />
                            </Button>
                        </div>
                    </div>

                    {/* Cart Items */}
                    <ScrollArea className="flex-1 px-6">
                        {cart.length === 0 ? (
                            <div className="h-full flex flex-col items-center justify-center text-gray-300 space-y-6 min-h-[400px]">
                                <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center">
                                    <Package className="w-10 h-10 opacity-30" />
                                </div>
                                <div className="text-center space-y-2">
                                    <p className="font-bold text-gray-900 text-lg">Seu carrinho está vazio</p>
                                    <p className="text-gray-500 max-w-[200px]">Selecione produtos ao lado para iniciar uma venda</p>
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-4 pb-4">
                                {cart.map(item => (
                                    <div key={item.product.id} className="flex gap-4 p-3 rounded-2xl bg-white border border-gray-100 hover:border-gray-200 shadow-sm hover:shadow-md transition-all group">
                                        <div className="w-16 h-16 bg-gray-50 rounded-xl flex items-center justify-center text-2xl shrink-0 overflow-hidden border border-gray-100">
                                            {item.product.image_url ? (
                                                <img src={item.product.image_url} alt={item.product.title} className="w-full h-full object-cover" />
                                            ) : (
                                                '📦'
                                            )}
                                        </div>
                                        <div className="flex-1 min-w-0 flex flex-col justify-center">
                                            <p className="font-bold text-gray-900 text-sm leading-tight line-clamp-2 mb-1">
                                                {item.product.title}
                                            </p>
                                            <p className="text-xs font-medium text-gray-500">
                                                UN: R$ {item.product.price.toFixed(2)}
                                            </p>
                                        </div>
                                        <div className="flex flex-col items-end justify-between py-1">
                                            <span className="font-bold text-gray-900">
                                                R$ {(item.product.price * item.quantity).toFixed(2)}
                                            </span>

                                            <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1 h-8">
                                                <button
                                                    onClick={() => item.quantity > 1 ? updateQuantity(item.product.id, -1) : removeFromCart(item.product.id)}
                                                    className="w-6 h-full flex items-center justify-center text-gray-500 hover:text-red-500 hover:bg-white rounded-md transition-all"
                                                >
                                                    <Minus className="w-3 h-3" />
                                                </button>
                                                <span className="w-6 text-center text-xs font-bold text-gray-900 tabular-nums">
                                                    {item.quantity}
                                                </span>
                                                <button
                                                    onClick={() => updateQuantity(item.product.id, 1)}
                                                    className="w-6 h-full flex items-center justify-center text-gray-500 hover:text-green-600 hover:bg-white rounded-md transition-all"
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
                    <div className="p-6 bg-white border-t border-gray-100 shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.1)] z-20">
                        <div className="space-y-3 mb-6">
                            <div className="flex justify-between text-gray-500 font-medium text-sm">
                                <span>Subtotal</span>
                                <span>R$ {subtotal.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between items-center text-gray-500 font-medium text-sm">
                                <span>Desconto</span>
                                <span className="text-green-600">R$ {discount.toFixed(2)}</span>
                            </div>
                            <Separator className="bg-gray-100" />
                            <div className="flex justify-between items-end">
                                <span className="font-bold text-gray-900 text-lg">Total a Pagar</span>
                                <span className="font-black text-3xl text-gray-900 leading-none">
                                    R$ {total.toFixed(2)}
                                </span>
                            </div>
                        </div>

                        <Button
                            className="w-full h-14 text-lg font-bold text-white shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all rounded-2xl flex items-center justify-between px-6"
                            style={{ backgroundColor: store?.primary_color || '#111827' }}
                            onClick={() => setIsPaymentDialogOpen(true)}
                            disabled={cart.length === 0}
                        >
                            <span>Finalizar Venda</span>
                            <div className="bg-white/20 p-2 rounded-xl">
                                <Printer className="w-5 h-5" />
                            </div>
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
