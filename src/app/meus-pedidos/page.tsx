'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Package, Calendar, ChevronRight, Search, ChevronDown, Clock, Truck, CheckCircle, MapPin, MessageCircle, ShoppingBag, Box, X } from 'lucide-react'
import { toast } from 'sonner'
import { MainHeader } from '@/components/MainHeader'

interface OrderItem {
    id: string
    product_title: string
    quantity: number
    unit_price: number
    total_price: number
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
        borderColor: 'border-amber-200',
        icon: Clock
    },
    processing: {
        label: 'Preparando',
        bgColor: 'bg-blue-50',
        textColor: 'text-blue-700',
        borderColor: 'border-blue-200',
        icon: Box
    },
    shipped: {
        label: 'Enviado',
        bgColor: 'bg-purple-50',
        textColor: 'text-purple-700',
        borderColor: 'border-purple-200',
        icon: Truck
    },
    delivered: {
        label: 'Entregue',
        bgColor: 'bg-emerald-50',
        textColor: 'text-emerald-700',
        borderColor: 'border-emerald-200',
        icon: CheckCircle
    },
    completed: {
        label: 'Concluído',
        bgColor: 'bg-green-50',
        textColor: 'text-green-700',
        borderColor: 'border-green-200',
        icon: CheckCircle
    },
    cancelled: {
        label: 'Cancelado',
        bgColor: 'bg-red-50',
        textColor: 'text-red-600',
        borderColor: 'border-red-200',
        icon: X
    }
}

export default function MeusPedidosPage() {
    const router = useRouter()
    const [orders, setOrders] = useState<Order[]>([])
    const [loading, setLoading] = useState(true)
    const [statusFilter, setStatusFilter] = useState<string>('all')
    const [searchTerm, setSearchTerm] = useState('')
    const [confirmingId, setConfirmingId] = useState<string | null>(null)
    const [expandedOrder, setExpandedOrder] = useState<string | null>(null)

    const fetchOrders = useCallback(async () => {
        try {
            const res = await fetch('/api/auth/me', { credentials: 'include' })
            if (!res.ok) {
                router.push('/login')
                return
            }

            const ordersRes = await fetch('/api/customer/orders', { credentials: 'include' })
            if (ordersRes.ok) {
                const data = await ordersRes.json()
                setOrders(data.orders || [])
            }
        } catch (error) {
            console.error('Error fetching orders:', error)
            router.push('/login')
        } finally {
            setLoading(false)
        }
    }, [router])

    useEffect(() => {
        fetchOrders()
    }, [fetchOrders])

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
                fetchOrders()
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
            <div className="min-h-screen bg-[#F5F0E6]">
                <MainHeader />
                <div className="flex items-center justify-center py-20">
                    <div className="flex flex-col items-center gap-4">
                        <div className="w-16 h-16 rounded-full border-4 border-emerald-100 border-t-emerald-600 animate-spin" />
                        <p className="text-slate-500 font-medium">Carregando pedidos...</p>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-[#F5F0E6]">
            {/* Header Principal PekyShop */}
            <MainHeader />

            {/* Título da Página */}
            <div className="bg-gradient-to-r from-emerald-600 via-emerald-700 to-teal-700 text-white">
                <div className="max-w-4xl mx-auto px-4 py-6">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                            <ShoppingBag className="w-5 h-5" />
                        </div>
                        <div>
                            <h1 className="text-xl font-bold">Meus Pedidos</h1>
                            <p className="text-emerald-100 text-sm">Acompanhe o status dos seus pedidos</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Content */}
            <div className="max-w-4xl mx-auto px-4 py-6">
                {/* Barra de Filtros - Design Moderno */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-4 mb-6">
                    <div className="flex flex-col sm:flex-row gap-3">
                        {/* Search Input */}
                        <div className="flex-1 relative">
                            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
                            <input
                                type="text"
                                placeholder="Buscar por número do pedido..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-12 pr-4 py-3 bg-slate-50 border-0 rounded-xl text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-emerald-500/20 focus:bg-white transition-all"
                            />
                        </div>

                        {/* Status Filter */}
                        <div className="relative min-w-[180px]">
                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                                className="w-full appearance-none px-4 py-3 bg-slate-50 border-0 rounded-xl text-slate-700 focus:ring-2 focus:ring-emerald-500/20 focus:bg-white transition-all cursor-pointer pr-10"
                            >
                                <option value="all">Todos os status</option>
                                <option value="pending">Aguardando</option>
                                <option value="processing">Preparando</option>
                                <option value="shipped">Enviado</option>
                                <option value="delivered">Entregue</option>
                                <option value="completed">Concluído</option>
                            </select>
                            <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
                        </div>
                    </div>
                </div>

                {/* Lista de Pedidos */}
                {filteredOrders.length === 0 ? (
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-12 text-center">
                        <div className="w-20 h-20 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-6">
                            <Package className="w-10 h-10 text-slate-300" />
                        </div>
                        <h2 className="text-xl font-semibold text-slate-900 mb-2">
                            {orders.length === 0 ? 'Nenhum pedido ainda' : 'Nenhum pedido encontrado'}
                        </h2>
                        <p className="text-slate-500 mb-8 max-w-md mx-auto">
                            {orders.length === 0
                                ? 'Você ainda não fez nenhum pedido. Que tal explorar nossos produtos?'
                                : 'Tente ajustar os filtros para encontrar seus pedidos.'
                            }
                        </p>
                        {orders.length === 0 && (
                            <Link
                                href="/"
                                className="inline-flex items-center gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 text-white px-8 py-4 rounded-xl font-medium hover:shadow-lg hover:shadow-emerald-500/25 transition-all duration-300"
                            >
                                Explorar Produtos
                                <ChevronRight className="w-5 h-5" />
                            </Link>
                        )}
                    </div>
                ) : (
                    <div className="space-y-4">
                        {filteredOrders.map((order) => {
                            const status = statusConfig[order.delivery_status] || statusConfig.pending
                            const StatusIcon = status.icon
                            const isExpanded = expandedOrder === order.id

                            return (
                                <div
                                    key={order.id}
                                    className="bg-white rounded-2xl shadow-sm border border-slate-200/60 overflow-hidden hover:shadow-md hover:border-slate-300/60 transition-all duration-300"
                                >
                                    {/* Header do Pedido */}
                                    <div className="p-5 border-b border-slate-100">
                                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                            <div className="flex items-center gap-3">
                                                <span className="text-lg font-bold text-slate-900">
                                                    Pedido #{order.id.slice(0, 8)}
                                                </span>
                                                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${status.bgColor} ${status.textColor} ${status.borderColor}`}>
                                                    <StatusIcon className="w-3.5 h-3.5" />
                                                    {status.label}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-3 text-sm text-slate-500">
                                                <span className="flex items-center gap-1.5">
                                                    <Calendar className="w-4 h-4" />
                                                    {formatDate(order.created_at)}
                                                </span>
                                                <span className="font-medium text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md">
                                                    {order.store_name}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Itens do Pedido */}
                                    <div className="p-5">
                                        <div className="space-y-2 mb-4">
                                            {order.items.slice(0, isExpanded ? undefined : 2).map((item) => (
                                                <div key={item.id} className="flex justify-between items-center py-1">
                                                    <span className="text-slate-600">
                                                        <span className="font-medium text-slate-900">{item.quantity}x</span> {item.product_title}
                                                    </span>
                                                    <span className="font-semibold text-slate-900">
                                                        {formatCurrency(item.total_price)}
                                                    </span>
                                                </div>
                                            ))}
                                            {order.items.length > 2 && !isExpanded && (
                                                <button
                                                    onClick={() => setExpandedOrder(order.id)}
                                                    className="text-sm text-emerald-600 hover:text-emerald-700 font-medium"
                                                >
                                                    + {order.items.length - 2} mais itens
                                                </button>
                                            )}
                                            {isExpanded && order.items.length > 2 && (
                                                <button
                                                    onClick={() => setExpandedOrder(null)}
                                                    className="text-sm text-emerald-600 hover:text-emerald-700 font-medium"
                                                >
                                                    Ver menos
                                                </button>
                                            )}
                                        </div>

                                        {/* Endereço */}
                                        <div className="flex items-start gap-2 p-3 bg-slate-50 rounded-xl text-sm text-slate-600 mb-4">
                                            <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0 text-slate-400" />
                                            <span>
                                                {order.address_street}, {order.address_number}
                                                {order.address_complement && `, ${order.address_complement}`}
                                                {' - '}{order.address_neighborhood}, {order.address_city}/{order.address_state}
                                            </span>
                                        </div>

                                        {/* Footer: Totais e Ações */}
                                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-slate-100">
                                            <div>
                                                <div className="text-sm text-slate-500 mb-1">
                                                    Subtotal: {formatCurrency(order.items_total)} | Frete: {formatCurrency(order.shipping_cost)}
                                                </div>
                                                <div className="text-2xl font-bold text-emerald-600">
                                                    Total: {formatCurrency(order.grand_total)}
                                                </div>
                                            </div>

                                            <div className="flex gap-2">
                                                {/* Botão Confirmar Entrega */}
                                                {order.delivery_status === 'shipped' && (
                                                    <button
                                                        onClick={(e) => handleConfirmDelivery(order.id, e)}
                                                        disabled={confirmingId === order.id}
                                                        className="flex items-center gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 text-white px-5 py-2.5 rounded-xl font-medium hover:shadow-lg hover:shadow-emerald-500/25 transition-all disabled:opacity-50"
                                                    >
                                                        <CheckCircle className="w-4 h-4" />
                                                        {confirmingId === order.id ? 'Confirmando...' : 'Recebi'}
                                                    </button>
                                                )}

                                                {/* Botão WhatsApp */}
                                                {order.store_phone && (
                                                    <a
                                                        href={`https://wa.me/55${order.store_phone.replace(/\D/g, '')}`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="flex items-center gap-2 bg-emerald-50 text-emerald-700 border border-emerald-200 px-5 py-2.5 rounded-xl font-medium hover:bg-emerald-100 hover:border-emerald-300 transition-all"
                                                    >
                                                        <MessageCircle className="w-4 h-4" />
                                                        Falar com Loja
                                                    </a>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                )}

                {/* Voltar para Home */}
                <div className="mt-8 text-center">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-2 text-slate-500 hover:text-emerald-600 transition-colors"
                    >
                        <ChevronRight className="w-4 h-4 rotate-180" />
                        Voltar para a loja
                    </Link>
                </div>
            </div>
        </div>
    )
}
