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
        <div className="space-y-8 max-w-[1400px] mx-auto pb-12">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-4xl font-extrabold text-[#1a1a1a] tracking-tight">Pedidos</h1>
                    <p className="text-lg text-gray-500 mt-2">Gerencie e acompanhe as vendas da sua loja</p>
                </div>

                <div className="flex items-center gap-3">
                    <Button variant="outline" className="hidden sm:flex items-center gap-2 h-12 px-6 rounded-2xl border-gray-200 text-gray-700 font-medium hover:bg-gray-50">
                        <ExternalLink className="w-4 h-4" />
                        Relatório Completo
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <Card className="md:col-span-3 border-none shadow-sm bg-white rounded-[2rem] p-2">
                    <CardContent className="p-4 flex flex-col sm:flex-row gap-4">
                        <div className="relative flex-1 group">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-[#57BCA5] transition-colors" />
                            <Input
                                placeholder="Buscar por cliente, ID ou telefone..."
                                value={query}
                                onChange={e => setQuery(e.target.value)}
                                className="pl-12 h-12 rounded-xl bg-gray-50 border-gray-200 focus:bg-white focus:border-[#57BCA5] focus:ring-4 focus:ring-[#57BCA5]/10 text-base"
                            />
                        </div>
                        <div className="flex items-center gap-2 sm:w-64">
                            <div className="relative w-full">
                                <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <select
                                    value={statusFilter}
                                    onChange={e => setStatusFilter(e.target.value)}
                                    className="w-full h-12 pl-10 pr-4 bg-gray-50 border border-gray-200 rounded-xl text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#57BCA5]/20 cursor-pointer appearance-none font-medium"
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
                        </div>
                    </CardContent>
                </Card>

                <Card className="border-none shadow-sm bg-[#57BCA5] text-white rounded-[2rem]">
                    <CardContent className="p-6 flex flex-col justify-center h-full items-center text-center">
                        <div className="text-sm font-medium text-emerald-100 uppercase tracking-widest mb-1">Total de Pedidos</div>
                        <div className="text-4xl font-extrabold">{orders.length}</div>
                    </CardContent>
                </Card>
            </div>

            <div className="space-y-6">
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-24 space-y-4">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#57BCA5]"></div>
                        <p className="text-gray-500 font-medium text-lg">Carregando pedidos...</p>
                    </div>
                ) : filteredOrders.length === 0 ? (
                    <Card className="border-dashed border-2 bg-transparent shadow-none border-gray-200 rounded-[2.5rem]">
                        <CardContent className="flex flex-col items-center justify-center py-24">
                            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6">
                                <Package className="w-10 h-10 text-gray-300" />
                            </div>
                            <p className="text-gray-900 text-xl font-bold mb-2">Nenhum pedido encontrado</p>
                            <p className="text-gray-500">Tente ajustar sua busca ou filtros para encontrar o que procura.</p>
                        </CardContent>
                    </Card>
                ) : (
                    filteredOrders.map(o => {
                        const StatusIcon = statusLabels[o.delivery_status]?.icon || Package
                        return (
                            <Card key={o.id} className="overflow-hidden border-none shadow-sm hover:shadow-lg transition-all duration-300 rounded-[2.5rem] bg-white group ring-1 ring-gray-100">
                                <div className="p-6 sm:p-8">
                                    <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-8">
                                        {/* Order Basic Info */}
                                        <div className="space-y-6 flex-1">
                                            <div className="flex flex-wrap items-center gap-4">
                                                <div className="bg-gray-900 text-white font-mono font-bold px-4 py-2 rounded-xl text-sm shadow-md">
                                                    #{o.id.substring(0, 8)}
                                                </div>
                                                <Badge className={`${statusLabels[o.delivery_status]?.color || 'bg-gray-100 text-gray-800'} border-none px-4 py-2 rounded-xl flex items-center gap-2 text-sm font-bold`}>
                                                    <StatusIcon className="w-4 h-4" />
                                                    {statusLabels[o.delivery_status]?.label || o.delivery_status}
                                                </Badge>
                                                <div className="text-sm text-gray-400 flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100">
                                                    <Clock className="w-4 h-4" />
                                                    {new Date(o.created_at).toLocaleString('pt-BR')}
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                                <div className="space-y-4">
                                                    <div>
                                                        <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Cliente</h4>
                                                        <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100 space-y-3">
                                                            <div className="flex items-center gap-3 text-gray-900 font-bold text-lg">
                                                                <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-gray-400 shadow-sm">
                                                                    <User className="w-5 h-5" />
                                                                </div>
                                                                {o.customer_name}
                                                            </div>
                                                            <div className="flex items-center gap-3 text-sm text-gray-600 pl-1">
                                                                <Phone className="w-4 h-4 text-[#57BCA5]" />
                                                                {o.customer_phone}
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <div className="flex items-start gap-4 text-sm text-gray-600 bg-white p-0 rounded-2xl">
                                                        <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-500 shadow-sm flex-shrink-0">
                                                            <MapPin className="w-5 h-5" />
                                                        </div>
                                                        <div className="pt-1">
                                                            <p className="font-bold text-gray-900 mb-1">Endereço de Entrega</p>
                                                            <p>
                                                                {o.address_street}, {o.address_number}
                                                                {o.address_complement && <span className="block text-gray-500 text-xs mt-0.5">({o.address_complement})</span>}
                                                            </p>
                                                            <p className="text-gray-500 mt-0.5">{o.address_neighborhood}, {o.address_city}/{o.address_state} - {o.address_zipcode}</p>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="bg-gray-50/50 rounded-[2rem] p-6 border border-gray-100">
                                                    <div className="flex justify-between items-center mb-4">
                                                        <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Itens</h4>
                                                        <div className="text-sm font-mono text-gray-400">{o.items?.length || 0} itens</div>
                                                    </div>

                                                    <div className="max-h-40 overflow-y-auto space-y-3 pr-2 scrollbar-thin scrollbar-thumb-gray-200">
                                                        {o.items?.map((item: any, idx: number) => (
                                                            <div key={idx} className="flex justify-between text-sm bg-white p-3 rounded-xl shadow-sm border border-gray-100">
                                                                <div className="flex items-center gap-3">
                                                                    <span className="bg-gray-900 text-white w-6 h-6 rounded-md flex items-center justify-center text-xs font-bold">{item.quantity}</span>
                                                                    <span className="text-gray-700 font-medium line-clamp-1">{item.product_title}</span>
                                                                </div>
                                                                <span className="font-bold text-gray-900">{formatCurrency(item.total_price)}</span>
                                                            </div>
                                                        ))}
                                                    </div>

                                                    <div className="pt-4 mt-2 border-t border-gray-200/60 flex justify-between items-end">
                                                        <span className="text-xs font-bold text-gray-500 uppercase">Total do Pedido</span>
                                                        <span className="text-2xl font-extrabold text-[#57BCA5]">{formatCurrency(o.grand_total)}</span>
                                                    </div>
                                                </div>
                                            </div>

                                            {o.notes && (
                                                <div className="bg-amber-50 text-amber-900 p-4 rounded-xl text-sm border border-amber-100 flex gap-3 items-start">
                                                    <AlertCircle className="w-5 h-5 flex-shrink-0 text-amber-600 mt-0.5" />
                                                    <div>
                                                        <span className="font-bold block text-amber-950 mb-1">Observação do Cliente:</span>
                                                        {o.notes}
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        {/* Actions */}
                                        <div className="lg:w-72 border-t lg:border-t-0 lg:border-l lg:pl-8 pt-6 lg:pt-0 flex flex-col gap-4">
                                            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Atualizar Status</p>

                                            <div className="grid grid-cols-2 lg:grid-cols-1 gap-3">
                                                <Button
                                                    className={`h-10 rounded-xl font-semibold shadow-sm ${o.delivery_status === 'processing' ? 'bg-blue-600 hover:bg-blue-700 text-white ring-2 ring-blue-200' : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'}`}
                                                    onClick={() => handleUpdateStatus(o.id, 'processing')}
                                                    disabled={updatingId === o.id}
                                                >
                                                    Preparando
                                                </Button>
                                                <Button
                                                    className={`h-10 rounded-xl font-semibold shadow-sm ${o.delivery_status === 'shipped' ? 'bg-purple-600 hover:bg-purple-700 text-white ring-2 ring-purple-200' : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'}`}
                                                    onClick={() => handleUpdateStatus(o.id, 'shipped')}
                                                    disabled={updatingId === o.id}
                                                >
                                                    Enviado
                                                </Button>
                                                <Button
                                                    className={`h-10 rounded-xl font-semibold shadow-sm ${o.delivery_status === 'delivered' ? 'bg-emerald-600 hover:bg-emerald-700 text-white ring-2 ring-emerald-200' : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'}`}
                                                    onClick={() => handleUpdateStatus(o.id, 'delivered')}
                                                    disabled={updatingId === o.id}
                                                >
                                                    Entregue
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    className="h-10 rounded-xl font-semibold text-red-500 hover:text-red-700 hover:bg-red-50"
                                                    onClick={() => handleUpdateStatus(o.id, 'cancelled')}
                                                    disabled={updatingId === o.id || o.delivery_status === 'cancelled'}
                                                >
                                                    Cancelar
                                                </Button>
                                            </div>

                                            <div className="pt-6 mt-2 border-t border-gray-100 flex flex-col gap-3">
                                                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Contato</p>
                                                <a
                                                    href={`https://wa.me/55${o.customer_phone?.replace(/\D/g, '')}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="flex items-center justify-center gap-2 h-12 bg-[#25D366] hover:bg-[#128C7E] text-white rounded-xl text-sm font-bold shadow-md hover:shadow-lg transition-all hover:-translate-y-0.5"
                                                >
                                                    <Phone className="w-5 h-5" />
                                                    WhatsApp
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
