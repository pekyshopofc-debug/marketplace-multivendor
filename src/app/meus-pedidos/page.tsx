'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Package, Calendar, ChevronRight, Search, ChevronDown, Clock, Truck, CheckCircle, MapPin, MessageCircle, ShoppingBag, Box, X } from 'lucide-react'
import { toast } from 'sonner'
import { DesktopNavbar } from '@/components/marketplace/DesktopNavbar'
import { supabase } from '@/lib/db'

interface OrderItem {
    id: string
    product_title: string
    quantity: number
    unit_price: number
    total_price: number
    product_image_url?: string // If available from API
}

interface Order {
    id: string
    created_at: string
    grand_total: number
    items_total: number
    shipping_cost: number
    delivery_status: string
    payment_method: string
    items_count: number
    items: OrderItem[]
    store_name: string
    store_phone: string
    address_street: string
    address_number: string
    address_complement: string
    address_neighborhood: string
    address_city: string
    address_state: string
}

const statusConfig: Record<string, { label: string; bgColor: string; textColor: string; borderColor: string; icon: any }> = {
    pending: {
        label: 'Aguardando',
        bgColor: 'bg-amber-50',
        textColor: 'text-amber-700',
        borderColor: 'border-amber-100',
        icon: Clock
    },
    processing: {
        label: 'Preparando',
        bgColor: 'bg-blue-50',
        textColor: 'text-blue-700',
        borderColor: 'border-blue-100',
        icon: Box
    },
    shipped: {
        label: 'Enviado',
        bgColor: 'bg-purple-50',
        textColor: 'text-purple-700',
        borderColor: 'border-purple-100',
        icon: Truck
    },
    delivered: {
        label: 'Entregue',
        bgColor: 'bg-emerald-50',
        textColor: 'text-emerald-700',
        borderColor: 'border-emerald-100',
        icon: CheckCircle
    },
    completed: {
        label: 'Concluído',
        bgColor: 'bg-green-50',
        textColor: 'text-green-700',
        borderColor: 'border-green-100',
        icon: CheckCircle
    },
    cancelled: {
        label: 'Cancelado',
        bgColor: 'bg-red-50',
        textColor: 'text-red-600',
        borderColor: 'border-red-100',
        icon: X
    }
}

export default function MeusPedidosPage() {
    const router = useRouter()
    const [orders, setOrders] = useState<Order[]>([])
    const [categories, setCategories] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [statusFilter, setStatusFilter] = useState<string>('all')
    const [searchTerm, setSearchTerm] = useState('')
    const [confirmingId, setConfirmingId] = useState<string | null>(null)
    const [expandedOrder, setExpandedOrder] = useState<string | null>(null)

    const fetchData = useCallback(async () => {
        try {
            // Check auth
            const res = await fetch('/api/auth/me', { credentials: 'include' })
            if (!res.ok) {
                router.push('/login')
                return
            }

            // Fetch orders
            const ordersRes = await fetch('/api/customer/orders', { credentials: 'include' })
            if (ordersRes.ok) {
                const data = await ordersRes.json()
                setOrders(data.orders || [])
            }

            // Fetch categories for navbar
            const { data: cats } = await supabase.from('categories').select('*').limit(8)
            if (cats) setCategories(cats)

        } catch (error) {
            console.error('Error fetching data:', error)
        } finally {
            setLoading(false)
        }
    }, [router])

    useEffect(() => {
        fetchData()
    }, [fetchData])

    const handleConfirmDelivery = async (orderId: string, e: React.MouseEvent) => {
        e.preventDefault()
        e.stopPropagation()

        setConfirmingId(orderId)
        try {
            const res = await fetch('/api/customer/orders', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ orderId, action: 'confirm_delivery' }),
                credentials: 'include'
            })

            if (res.ok) {
                toast.success('Entrega confirmada com sucesso!')
                fetchData() // Refresh
            } else {
                const data = await res.json()
                toast.error(data.error || 'Erro ao confirmar entrega')
            }
        } catch (error) {
            toast.error('Erro de conexão')
        } finally {
            setConfirmingId(null)
        }
    }

    const filteredOrders = orders.filter(order => {
        const matchesStatus = statusFilter === 'all' || order.delivery_status === statusFilter
        const matchesSearch = order.id.toLowerCase().includes(searchTerm.toLowerCase())
        return matchesStatus && matchesSearch
    })

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        })
    }

    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        }).format(value || 0)
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-[#FDFDFD]">
                <DesktopNavbar categories={categories} />
                <div className="flex items-center justify-center py-40">
                    <div className="flex flex-col items-center gap-4">
                        <div className="w-12 h-12 rounded-full border-4 border-gray-100 border-t-emerald-600 animate-spin" />
                        <p className="text-gray-400 font-medium text-sm">Carregando pedidos...</p>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-[#FDFDFD] pb-24">
            {/* Header Unified */}
            <DesktopNavbar categories={categories} />

            <div className="container mx-auto px-4 lg:px-6 pt-10">

                {/* Clean Header Section */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 tracking-tight mb-2">
                            Meus Pedidos
                        </h1>
                        <p className="text-gray-500">
                            Gerencie suas compras e acompanhe entregas
                        </p>
                    </div>

                    {/* Filters - Pill Style */}
                    <div className="flex flex-col sm:flex-row gap-3">
                        <div className="relative group">
                            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-emerald-500 transition-colors" />
                            <input
                                type="text"
                                placeholder="Buscar pedido..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full sm:w-64 pl-10 pr-4 py-2.5 bg-gray-50 border border-transparent rounded-full text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-100 transition-all hover:bg-gray-100/50"
                            />
                        </div>

                        <div className="relative min-w-[160px]">
                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                                className="w-full appearance-none px-5 py-2.5 bg-gray-50 border border-transparent rounded-full text-sm text-gray-700 focus:outline-none focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-100 transition-all cursor-pointer hover:bg-gray-100/50 pr-10 font-medium"
                            >
                                <option value="all">Todos os Status</option>
                                <option value="pending">Aguardando</option>
                                <option value="processing">Preparando</option>
                                <option value="shipped">Enviado</option>
                                <option value="delivered">Entregue</option>
                                <option value="completed">Concluído</option>
                            </select>
                            <ChevronDown className="absolute right-4 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                        </div>
                    </div>
                </div>

                {/* Orders List */}
                {filteredOrders.length === 0 ? (
                    <div className="bg-white rounded-3xl p-16 text-center border border-dashed border-gray-200">
                        <div className="w-20 h-20 rounded-full bg-gray-50 flex items-center justify-center mx-auto mb-6">
                            <Package className="w-8 h-8 text-gray-300" />
                        </div>
                        <h2 className="text-xl font-bold text-gray-900 mb-2">
                            {orders.length === 0 ? 'Nenhum pedido ainda' : 'Nenhum resultado encontrado'}
                        </h2>
                        <p className="text-gray-500 mb-8 max-w-md mx-auto">
                            {orders.length === 0
                                ? 'Que tal explorar nossos produtos e fazer sua primeira compra?'
                                : 'Tente buscar por outro termo ou limpar os filtros.'
                            }
                        </p>
                        {orders.length === 0 && (
                            <Link
                                href="/"
                                className="inline-flex items-center gap-2 bg-[#2E7D32] hover:bg-green-700 text-white px-8 py-3.5 rounded-full font-medium shadow-xl shadow-green-900/10 hover:shadow-green-900/20 transition-all duration-300 transform hover:-translate-y-0.5"
                            >
                                Explorar Loja
                                <ChevronRight className="w-4 h-4" />
                            </Link>
                        )}
                    </div>
                ) : (
                    <div className="grid gap-6">
                        {filteredOrders.map((order) => {
                            const status = statusConfig[order.delivery_status] || statusConfig.pending
                            const StatusIcon = status.icon
                            const isExpanded = expandedOrder === order.id

                            return (
                                <div
                                    key={order.id}
                                    className="bg-white rounded-3xl shadow-[0_2px_20px_rgb(0,0,0,0.04)] border border-gray-100 overflow-hidden hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] transition-all duration-300 group"
                                >
                                    {/* Order Header */}
                                    <div className="p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-50 bg-white">
                                        <div className="flex items-center gap-4">
                                            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${status.bgColor}`}>
                                                <StatusIcon className={`w-6 h-6 ${status.textColor}`} />
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-3 mb-1">
                                                    <span className="text-xl font-bold text-gray-900">
                                                        #{order.id.slice(0, 8)}
                                                    </span>
                                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide border ${status.bgColor} ${status.textColor} ${status.borderColor}`}>
                                                        {status.label}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-2 text-sm text-gray-500">
                                                    <Calendar className="w-3.5 h-3.5" />
                                                    {formatDate(order.created_at)}
                                                    <span className="w-1 h-1 rounded-full bg-gray-300 mx-1" />
                                                    <span className="font-medium text-gray-700">
                                                        {order.store_name}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex flex-col items-end gap-1">
                                            <span className="text-sm text-gray-400 font-medium">Total do Pedido</span>
                                            <span className="text-2xl font-bold text-gray-900 tracking-tight">
                                                {formatCurrency(order.grand_total)}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Enhanced Timeline Visual */}
                                    <div className="px-6 pt-6 pb-2 sm:px-8">
                                        <div className="relative flex items-center justify-between w-full max-w-2xl mx-auto py-4">
                                            {/* Line Background */}
                                            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1.5 bg-gray-100 rounded-full -z-10" />

                                            {/* Active Line Progress */}
                                            <div
                                                className="absolute left-0 top-1/2 -translate-y-1/2 h-1.5 bg-emerald-500 rounded-full -z-10 transition-all duration-1000 ease-out"
                                                style={{
                                                    width: order.delivery_status === 'pending' ? '0%' :
                                                        order.delivery_status === 'processing' ? '33%' :
                                                            order.delivery_status === 'shipped' ? '66%' : '100%'
                                                }}
                                            />

                                            {/* Steps */}
                                            {[
                                                { id: 'pending', label: 'Recebido', icon: CheckCircle },
                                                { id: 'processing', label: 'Preparando', icon: Box },
                                                { id: 'shipped', label: 'Enviado', icon: Truck },
                                                { id: 'delivered', label: 'Entregue', icon: MapPin }
                                            ].map((step, index) => {
                                                const stepIndex = ['pending', 'processing', 'shipped', 'delivered', 'completed'].indexOf(step.id)
                                                const currentIndex = ['pending', 'processing', 'shipped', 'delivered', 'completed'].indexOf(order.delivery_status === 'completed' ? 'delivered' : order.delivery_status)

                                                const isActive = stepIndex <= currentIndex
                                                const StepIcon = step.icon

                                                return (
                                                    <div key={step.id} className="flex flex-col items-center gap-3 relative group/step bg-white px-2">
                                                        <div className={`w-10 h-10 rounded-full flex items-center justify-center border-[3px] transition-all duration-500 z-10 ${isActive
                                                                ? 'bg-emerald-500 border-white text-white shadow-lg shadow-emerald-200 scale-110'
                                                                : 'bg-white border-gray-100 text-gray-300'
                                                            }`}>
                                                            <StepIcon className="w-5 h-5" />
                                                        </div>
                                                        <span className={`text-[11px] font-bold uppercase tracking-wider transition-colors duration-300 ${isActive ? 'text-emerald-700' : 'text-gray-300'
                                                            }`}>
                                                            {step.label}
                                                        </span>
                                                    </div>
                                                )
                                            })}
                                        </div>
                                    </div>

                                    {/* Order Details & Items */}
                                    <div className="p-6 sm:p-8 bg-gray-50/50 mt-2">
                                        <div className="grid md:grid-cols-3 gap-8">
                                            {/* Product List */}
                                            <div className="md:col-span-2 space-y-4">
                                                <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4 opacity-80">Itens do Pedido</h4>
                                                <div className="space-y-3">
                                                    {order.items.slice(0, isExpanded ? undefined : 2).map((item) => (
                                                        <div key={item.id} className="flex justify-between items-center p-4 bg-white rounded-2xl border border-gray-100 shadow-sm">
                                                            <div className="flex items-center gap-4">
                                                                <div className="w-10 h-10 rounded-lg bg-gray-50 flex items-center justify-center shrink-0">
                                                                    <ShoppingBag className="w-5 h-5 text-gray-400" />
                                                                </div>
                                                                <div>
                                                                    <p className="font-semibold text-gray-900 text-sm">{item.product_title}</p>
                                                                    <p className="text-xs text-gray-500 mt-0.5">Qtd: {item.quantity}</p>
                                                                </div>
                                                            </div>
                                                            <span className="font-bold text-gray-900 text-sm">
                                                                {formatCurrency(item.total_price)}
                                                            </span>
                                                        </div>
                                                    ))}

                                                    {order.items.length > 2 && (
                                                        <div className="flex justify-center pt-2">
                                                            <button
                                                                onClick={() => setExpandedOrder(isExpanded ? null : order.id)}
                                                                className="text-xs font-bold text-emerald-600 hover:text-emerald-700 uppercase tracking-wide flex items-center gap-1 bg-white px-4 py-2 rounded-full shadow-sm hover:shadow transition-all"
                                                            >
                                                                {isExpanded ? 'Ver Menos Itens' : `Ver Mais ${order.items.length - 2} Itens`}
                                                                <ChevronDown className={`w-3 h-3 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                                                            </button>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Delivery Info */}
                                            <div className="space-y-6">
                                                <div>
                                                    <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4 opacity-80">Endereço de Entrega</h4>
                                                    <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
                                                        <div className="flex items-start gap-3">
                                                            <MapPin className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                                                            <p className="text-sm text-gray-600 leading-relaxed">
                                                                <span className="block font-medium text-gray-900">
                                                                    {order.address_street}, {order.address_number}
                                                                </span>
                                                                {order.address_complement && <span className="block text-gray-500">{order.address_complement}</span>}
                                                                <span className="block mt-1">
                                                                    {order.address_neighborhood}
                                                                </span>
                                                                <span className="block">
                                                                    {order.address_city} - {order.address_state}
                                                                </span>
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Actions */}
                                                <div className="flex flex-col gap-2">
                                                    {order.delivery_status === 'shipped' && (
                                                        <button
                                                            onClick={(e) => handleConfirmDelivery(order.id, e)}
                                                            disabled={confirmingId === order.id}
                                                            className="w-full flex items-center justify-center gap-2 bg-[#2E7D32] hover:bg-green-700 text-white px-4 py-3 rounded-xl font-bold shadow-lg shadow-green-900/10 transition-all disabled:opacity-50 text-sm"
                                                        >
                                                            <CheckCircle className="w-4 h-4" />
                                                            {confirmingId === order.id ? 'Confirmando...' : 'Confirmar Recebimento'}
                                                        </button>
                                                    )}

                                                    {order.store_phone && (
                                                        <a
                                                            href={`https://wa.me/55${order.store_phone.replace(/\D/g, '')}`}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="w-full flex items-center justify-center gap-2 bg-white border border-gray-200 text-gray-700 hover:border-emerald-200 hover:text-emerald-700 hover:bg-emerald-50 px-4 py-3 rounded-xl font-bold transition-all text-sm"
                                                        >
                                                            <MessageCircle className="w-4 h-4" />
                                                            Falar com a Loja
                                                        </a>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                )}
            </div>
        </div>
    )
}
