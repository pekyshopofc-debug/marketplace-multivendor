"use client"

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
    Package,
    Search,
    Filter,
    Truck,
    CheckCircle,
    Clock,
    User,
    Phone,
    MapPin,
    ChevronDown,
    ExternalLink,
    AlertCircle
} from 'lucide-react'
import { toast } from 'sonner'

const statusLabels: Record<string, { label: string; color: string; icon: any }> = {
    pending: { label: 'Aguardando', color: 'bg-yellow-100 text-yellow-800', icon: Clock },
    processing: { label: 'Preparando', color: 'bg-blue-100 text-blue-800', icon: Package },
    shipped: { label: 'Enviado', color: 'bg-purple-100 text-purple-800', icon: Truck },
    delivered: { label: 'Entregue', color: 'bg-green-100 text-green-800', icon: CheckCircle },
    completed: { label: 'Concluído', color: 'bg-emerald-100 text-emerald-800', icon: CheckCircle },
    cancelled: { label: 'Cancelado', color: 'bg-red-100 text-red-800', icon: AlertCircle }
}

export default function OrdersPage() {
    const [query, setQuery] = useState('')
    const [orders, setOrders] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [updatingId, setUpdatingId] = useState<string | null>(null)
    const [statusFilter, setStatusFilter] = useState('all')

    const fetchOrders = async () => {
        try {
            const res = await fetch('/api/seller/orders')
            if (res.ok) {
                const data = await res.json()
                setOrders(data.orders || [])
            }
        } catch (e) {
            console.error('fetch orders', e)
            toast.error('Erro ao carregar pedidos')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchOrders()
    }, [])

    const handleUpdateStatus = async (orderId: string, newStatus: string) => {
        setUpdatingId(orderId)
        try {
            const res = await fetch('/api/seller/orders', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ orderId, delivery_status: newStatus })
            })

            if (res.ok) {
                toast.success(`Status atualizado para ${statusLabels[newStatus]?.label || newStatus}`)
                fetchOrders()
            } else {
                const data = await res.json()
                toast.error(data.error || 'Erro ao atualizar status')
            }
        } catch (e) {
            toast.error('Erro de conexão')
        } finally {
            setUpdatingId(null)
        }
    }

    const filteredOrders = orders.filter(o => {
        const matchesQuery =
            o.id.toLowerCase().includes(query.toLowerCase()) ||
            o.customer_name?.toLowerCase().includes(query.toLowerCase()) ||
            o.customer_phone?.includes(query)

        const matchesStatus = statusFilter === 'all' || o.delivery_status === statusFilter

        return matchesQuery && matchesStatus
    })

    const formatCurrency = (val: number) => {
        return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val)
    }

    return (
        <div className="space-y-6 max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Pedidos</h1>
                    <p className="text-gray-500 mt-1">Gerencie e acompanhe as vendas da sua loja</p>
                </div>

                <div className="flex items-center gap-2">
                    <Button variant="outline" className="hidden sm:flex items-center gap-2">
                        <ExternalLink className="w-4 h-4" />
                        Relatório
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card className="md:col-span-3">
                    <CardContent className="p-4 flex flex-col sm:flex-row gap-4">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <Input
                                placeholder="Buscar por cliente, ID ou telefone..."
                                value={query}
                                onChange={e => setQuery(e.target.value)}
                                className="pl-9"
                            />
                        </div>
                        <div className="flex items-center gap-2 sm:w-64">
                            <Filter className="w-4 h-4 text-gray-400" />
                            <select
                                value={statusFilter}
                                onChange={e => setStatusFilter(e.target.value)}
                                className="w-full h-10 px-3 py-2 text-sm border rounded-md focus:ring-2 focus:ring-teal-500 focus:outline-none"
                            >
                                <option value="all">Todos os Status</option>
                                <option value="pending">Aguardando</option>
                                <option value="processing">Preparando</option>
                                <option value="shipped">Enviado</option>
                                <option value="delivered">Entregue</option>
                                <option value="completed">Concluído</option>
                                <option value="cancelled">Cancelado</option>
                            </select>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-4 flex items-center justify-between h-full">
                        <div className="text-sm font-medium text-gray-500">Total de Pedidos</div>
                        <div className="text-2xl font-bold text-teal-600">{orders.length}</div>
                    </CardContent>
                </Card>
            </div>

            <div className="space-y-4">
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-20 space-y-4">
                        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-teal-600"></div>
                        <p className="text-gray-500 font-medium">Carregando pedidos...</p>
                    </div>
                ) : filteredOrders.length === 0 ? (
                    <Card className="border-dashed border-2">
                        <CardContent className="flex flex-col items-center justify-center py-20">
                            <Package className="w-16 h-16 text-gray-200 mb-4" />
                            <p className="text-gray-500 text-lg font-medium">Nenhum pedido encontrado</p>
                            <p className="text-gray-400 text-sm">Tente ajustar sua busca ou filtros</p>
                        </CardContent>
                    </Card>
                ) : (
                    filteredOrders.map(o => {
                        const StatusIcon = statusLabels[o.delivery_status]?.icon || Package
                        return (
                            <Card key={o.id} className="overflow-hidden border-teal-100 hover:border-teal-200 transition-colors">
                                <div className="p-4 sm:p-6">
                                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                                        {/* Order Basic Info */}
                                        <div className="space-y-4 flex-1">
                                            <div className="flex items-center gap-3">
                                                <div className="bg-teal-50 text-teal-700 font-bold px-3 py-1 rounded-lg text-sm">
                                                    #{o.id.substring(0, 8)}
                                                </div>
                                                <Badge className={`${statusLabels[o.delivery_status]?.color || 'bg-gray-100 text-gray-800'} border-none px-3 py-1 flex items-center gap-1.5`}>
                                                    <StatusIcon className="w-3.5 h-3.5" />
                                                    {statusLabels[o.delivery_status]?.label || o.delivery_status}
                                                </Badge>
                                                <div className="text-xs text-gray-400 flex items-center gap-1">
                                                    <Clock className="w-3 h-3" />
                                                    {new Date(o.created_at).toLocaleString('pt-BR')}
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                <div className="space-y-3">
                                                    <div className="flex items-center gap-2 text-gray-900 font-bold">
                                                        <User className="w-4 h-4 text-teal-600" />
                                                        {o.customer_name}
                                                    </div>
                                                    <div className="flex items-center gap-2 text-sm text-gray-600">
                                                        <Phone className="w-4 h-4 text-teal-600" />
                                                        {o.customer_phone}
                                                    </div>
                                                    <div className="flex items-start gap-2 text-sm text-gray-600 bg-gray-50 p-3 rounded-lg border border-gray-100">
                                                        <MapPin className="w-4 h-4 text-teal-600 mt-0.5 flex-shrink-0" />
                                                        <div>
                                                            {o.address_street}, {o.address_number}
                                                            {o.address_complement && <span className="block italic text-xs text-gray-500">Comp: {o.address_complement}</span>}
                                                            <span className="block text-xs">{o.address_neighborhood}, {o.address_city}/{o.address_state} - {o.address_zipcode}</span>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="bg-white border rounded-xl p-3 space-y-2">
                                                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Itens do Pedido</p>
                                                    <div className="max-h-32 overflow-y-auto space-y-2 scrollbar-hide">
                                                        {o.items?.map((item: any, idx: number) => (
                                                            <div key={idx} className="flex justify-between text-sm border-b pb-1 border-gray-50">
                                                                <span className="text-gray-700 line-clamp-1">{item.quantity}x {item.product_title}</span>
                                                                <span className="font-medium">{formatCurrency(item.total_price)}</span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                    <div className="pt-2 border-t flex justify-between items-center">
                                                        <span className="text-xs font-bold text-gray-500">TOTAL</span>
                                                        <span className="text-lg font-black text-teal-700">{formatCurrency(o.grand_total)}</span>
                                                    </div>
                                                </div>
                                            </div>

                                            {o.notes && (
                                                <div className="bg-amber-50 text-amber-800 p-3 rounded-lg text-sm border border-amber-100 flex gap-2">
                                                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                                                    <div>
                                                        <span className="font-bold">Observação: </span>
                                                        {o.notes}
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        {/* Actions */}
                                        <div className="lg:w-64 border-t lg:border-t-0 lg:border-l lg:pl-6 pt-6 lg:pt-0 flex flex-col gap-3">
                                            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Mudar Status</p>
                                            <div className="grid grid-cols-2 lg:grid-cols-1 gap-2">
                                                <Button
                                                    size="sm"
                                                    variant={o.delivery_status === 'processing' ? 'default' : 'outline'}
                                                    className={o.delivery_status === 'processing' ? 'bg-blue-600' : ''}
                                                    onClick={() => handleUpdateStatus(o.id, 'processing')}
                                                    disabled={updatingId === o.id || o.delivery_status === 'processing'}
                                                >
                                                    Preparando
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant={o.delivery_status === 'shipped' ? 'default' : 'outline'}
                                                    className={o.delivery_status === 'shipped' ? 'bg-purple-600' : ''}
                                                    onClick={() => handleUpdateStatus(o.id, 'shipped')}
                                                    disabled={updatingId === o.id || o.delivery_status === 'shipped'}
                                                >
                                                    Enviado
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant={o.delivery_status === 'delivered' ? 'default' : 'outline'}
                                                    className={o.delivery_status === 'delivered' ? 'bg-green-600' : ''}
                                                    onClick={() => handleUpdateStatus(o.id, 'delivered')}
                                                    disabled={updatingId === o.id || o.delivery_status === 'delivered'}
                                                >
                                                    Entregue
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant="ghost"
                                                    className="text-red-500 hover:text-red-600 hover:bg-red-50"
                                                    onClick={() => handleUpdateStatus(o.id, 'cancelled')}
                                                    disabled={updatingId === o.id || o.delivery_status === 'cancelled'}
                                                >
                                                    Cancelar
                                                </Button>
                                            </div>

                                            <div className="pt-4 flex flex-col gap-2">
                                                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Ações Rápidas</p>
                                                <a
                                                    href={`https://wa.me/55${o.customer_phone?.replace(/\D/g, '')}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-md text-sm font-medium transition-colors"
                                                >
                                                    <Phone className="w-4 h-4" />
                                                    Mensagem WhatsApp
                                                </a>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </Card>
                        )
                    })
                )}
            </div>
        </div>
    )
}
