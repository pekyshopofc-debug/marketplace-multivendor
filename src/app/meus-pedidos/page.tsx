'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Package, Calendar, ChevronRight, Search, Filter, Check, Clock, Truck, CheckCircle, MapPin, Phone } from 'lucide-react'
import { toast } from 'sonner'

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

const statusLabels: Record<string, { label: string; color: string; icon: any }> = {
    pending: { label: 'Aguardando', color: 'bg-yellow-100 text-yellow-800', icon: Clock },
    processing: { label: 'Preparando', color: 'bg-blue-100 text-blue-800', icon: Package },
    shipped: { label: 'Enviado', color: 'bg-purple-100 text-purple-800', icon: Truck },
    delivered: { label: 'Entregue', color: 'bg-green-100 text-green-800', icon: CheckCircle },
    completed: { label: 'Concluído', color: 'bg-emerald-100 text-emerald-800', icon: Check },
    cancelled: { label: 'Cancelado', color: 'bg-red-100 text-red-800', icon: Clock }
}

export default function MeusPedidosPage() {
    const router = useRouter()
    const [orders, setOrders] = useState<Order[]>([])
    const [loading, setLoading] = useState(true)
    const [statusFilter, setStatusFilter] = useState<string>('all')
    const [searchTerm, setSearchTerm] = useState('')
    const [confirmingId, setConfirmingId] = useState<string | null>(null)

    const fetchOrders = async () => {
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
    }

    useEffect(() => {
        fetchOrders()
    }, [router])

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
                fetchOrders() // Recarregar pedidos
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
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600"></div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-gradient-to-r from-teal-600 to-teal-700 text-white py-8">
                <div className="max-w-6xl mx-auto px-4">
                    <h1 className="text-2xl font-bold flex items-center gap-2">
                        <Package className="w-7 h-7" />
                        Meus Pedidos
                    </h1>
                    <p className="text-teal-100 mt-1">Acompanhe o status dos seus pedidos</p>
                </div>
            </div>

            {/* Content */}
            <div className="max-w-6xl mx-auto px-4 py-8">
                {/* Filtros */}
                <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="flex-1 relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Buscar por número do pedido..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                            />
                        </div>
                        <div className="flex items-center gap-2">
                            <Filter className="w-5 h-5 text-gray-400" />
                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                            >
                                <option value="all">Todos os status</option>
                                <option value="pending">Aguardando</option>
                                <option value="processing">Preparando</option>
                                <option value="shipped">Enviado</option>
                                <option value="delivered">Entregue</option>
                                <option value="completed">Concluído</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Lista de Pedidos */}
                {filteredOrders.length === 0 ? (
                    <div className="bg-white rounded-xl shadow-sm p-12 text-center">
                        <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                        <h2 className="text-xl font-semibold text-gray-900 mb-2">
                            {orders.length === 0 ? 'Nenhum pedido ainda' : 'Nenhum pedido encontrado'}
                        </h2>
                        <p className="text-gray-500 mb-6">
                            {orders.length === 0
                                ? 'Você ainda não fez nenhum pedido. Que tal explorar nossos produtos?'
                                : 'Tente ajustar os filtros para encontrar seus pedidos.'
                            }
                        </p>
                        {orders.length === 0 && (
                            <Link
                                href="/"
                                className="inline-flex items-center gap-2 bg-teal-600 text-white px-6 py-3 rounded-lg hover:bg-teal-700 transition-colors"
                            >
                                Ver Produtos
                                <ChevronRight className="w-4 h-4" />
                            </Link>
                        )}
                    </div>
                ) : (
                    <div className="space-y-4">
                        {filteredOrders.map((order) => {
                            const StatusIcon = statusLabels[order.delivery_status]?.icon || Clock
                            return (
                                <div
                                    key={order.id}
                                    className="bg-white rounded-xl shadow-sm overflow-hidden"
                                >
                                    {/* Header do Pedido */}
                                    <div className="p-4 border-b bg-gray-50">
                                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                                            <div className="flex items-center gap-3">
                                                <span className="font-semibold text-gray-900">
                                                    Pedido #{order.id.slice(0, 8)}
                                                </span>
                                                <span className={`px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${statusLabels[order.delivery_status]?.color || 'bg-gray-100 text-gray-800'}`}>
                                                    <StatusIcon className="w-3 h-3" />
                                                    {statusLabels[order.delivery_status]?.label || order.delivery_status}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-4 text-sm text-gray-500">
                                                <span className="flex items-center gap-1">
                                                    <Calendar className="w-4 h-4" />
                                                    {formatDate(order.created_at)}
                                                </span>
                                                <span className="font-medium text-gray-700">
                                                    {order.store_name}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Itens do Pedido */}
                                    <div className="p-4">
                                        <div className="space-y-2 mb-4">
                                            {order.items.map((item) => (
                                                <div key={item.id} className="flex justify-between text-sm">
                                                    <span className="text-gray-600">
                                                        {item.quantity}x {item.product_title}
                                                    </span>
                                                    <span className="font-medium text-gray-900">
                                                        {formatCurrency(item.total_price)}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>

                                        {/* Endereço */}
                                        <div className="text-sm text-gray-500 flex items-start gap-2 mb-4 bg-gray-50 p-3 rounded-lg">
                                            <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
                                            <span>
                                                {order.address_street}, {order.address_number}
                                                {order.address_complement && `, ${order.address_complement}`}
                                                {' - '}{order.address_neighborhood}, {order.address_city}/{order.address_state}
                                            </span>
                                        </div>

                                        {/* Totais e Ações */}
                                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-4 border-t">
                                            <div className="space-y-1">
                                                <div className="text-sm text-gray-500">
                                                    Subtotal: {formatCurrency(order.items_total)} | Frete: {formatCurrency(order.shipping_cost)}
                                                </div>
                                                <div className="text-xl font-bold text-teal-600">
                                                    Total: {formatCurrency(order.grand_total)}
                                                </div>
                                            </div>

                                            <div className="flex gap-2">
                                                {/* Botão Confirmar Entrega - só aparece quando status é 'shipped' */}
                                                {order.delivery_status === 'shipped' && (
                                                    <button
                                                        onClick={(e) => handleConfirmDelivery(order.id, e)}
                                                        disabled={confirmingId === order.id}
                                                        className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
                                                    >
                                                        <CheckCircle className="w-4 h-4" />
                                                        {confirmingId === order.id ? 'Confirmando...' : 'Confirmar Recebimento'}
                                                    </button>
                                                )}

                                                {/* Botão WhatsApp */}
                                                {order.store_phone && (
                                                    <a
                                                        href={`https://wa.me/55${order.store_phone.replace(/\D/g, '')}`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="flex items-center gap-2 border border-green-500 text-green-600 px-4 py-2 rounded-lg hover:bg-green-50 transition-colors"
                                                    >
                                                        <Phone className="w-4 h-4" />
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
            </div>
        </div>
    )
}
