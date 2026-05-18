"use client"

import { useEffect, useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
    Package,
    Search,
    Truck,
    CheckCircle,
    Clock,
    User,
    Phone,
    MapPin,
    ExternalLink,
    AlertCircle,
    RefreshCw
} from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

const TABS = [
    {
        id: 'pending',
        label: 'Aguardando',
        icon: Clock,
        color: 'text-yellow-600',
        bg: 'bg-yellow-50',
        activeBorder: 'border-yellow-200',
        activeText: 'text-yellow-700',
        ring: 'ring-yellow-100'
    },
    {
        id: 'processing',
        label: 'Preparando',
        icon: Package,
        color: 'text-blue-600',
        bg: 'bg-blue-50',
        activeBorder: 'border-blue-200',
        activeText: 'text-blue-700',
        ring: 'ring-blue-100'
    },
    {
        id: 'shipped',
        label: 'Enviado',
        icon: Truck,
        color: 'text-purple-600',
        bg: 'bg-purple-50',
        activeBorder: 'border-purple-200',
        activeText: 'text-purple-700',
        ring: 'ring-purple-100'
    },
    {
        id: 'delivered',
        label: 'Entregue',
        icon: MapPin,
        color: 'text-emerald-600',
        bg: 'bg-emerald-50',
        activeBorder: 'border-emerald-200',
        activeText: 'text-emerald-700',
        ring: 'ring-emerald-100'
    },
    {
        id: 'completed',
        label: 'Confirmado',
        icon: CheckCircle,
        color: 'text-green-600',
        bg: 'bg-green-50',
        activeBorder: 'border-green-200',
        activeText: 'text-green-700',
        ring: 'ring-green-100'
    },
    {
        id: 'cancelled',
        label: 'Cancelado',
        icon: AlertCircle,
        color: 'text-red-500',
        bg: 'bg-red-50',
        activeBorder: 'border-red-200',
        activeText: 'text-red-700',
        ring: 'ring-red-100'
    },
]

export default function OrdersPage() {
    const [activeTab, setActiveTab] = useState('pending')
    const [query, setQuery] = useState('')
    const [orders, setOrders] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [updatingId, setUpdatingId] = useState<string | null>(null)

    const fetchOrders = async () => {
        setLoading(true)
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
        const loadingId = toast.loading('Atualizando status...')
        try {
            const res = await fetch('/api/seller/orders', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ orderId, delivery_status: newStatus })
            })

            if (res.ok) {
                toast.success(`Pedido movido para ${TABS.find(t => t.id === newStatus)?.label || newStatus}`, { id: loadingId })
                // Optimistic update or refetch
                fetchOrders()
            } else {
                const data = await res.json()
                toast.error(data.error || 'Erro ao atualizar status', { id: loadingId })
            }
        } catch (e) {
            toast.error('Erro de conexão', { id: loadingId })
        } finally {
            setUpdatingId(null)
        }
    }

    const filteredOrders = orders.filter(o => {
        const matchesQuery =
            o.id.toLowerCase().includes(query.toLowerCase()) ||
            o.customer_name?.toLowerCase().includes(query.toLowerCase()) ||
            o.customer_phone?.includes(query)

        const matchesTab = o.delivery_status === activeTab
        return matchesQuery && matchesTab
    })

    const formatCurrency = (val: number) => {
        return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val)
    }

    // Determine counts for badges
    const getCount = (status: string) => orders.filter(o => o.delivery_status === status).length

    return (
        <div className="space-y-8 max-w-[1400px] mx-auto pb-12">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-4xl font-extrabold text-[#1a1a1a] tracking-tight">Gestão de Pedidos</h1>
                    <p className="text-lg text-gray-500 mt-2">Acompanhe o fluxo de vendas da sua loja</p>
                </div>

                <div className="flex items-center gap-3">
                    <Button
                        variant="outline"
                        onClick={fetchOrders}
                        className="h-12 px-4 rounded-xl border-gray-200 text-gray-700 hover:bg-gray-50"
                    >
                        <RefreshCw className={cn("w-5 h-5", loading && "animate-spin")} />
                    </Button>
                </div>
            </div>

            {/* Custom Tabs Navigation */}
            <div className="flex overflow-x-auto pb-2 scrollbar-hide gap-2">
                {TABS.map((tab) => {
                    const isActive = activeTab === tab.id
                    const count = getCount(tab.id)
                    const Icon = tab.icon

                    return (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={cn(
                                "flex items-center gap-2 px-5 py-3 rounded-xl font-bold whitespace-nowrap transition-all duration-200 border",
                                isActive
                                    ? `bg-white ${tab.activeBorder} ${tab.activeText} shadow-md ring-1 ${tab.ring}`
                                    : "bg-white border-transparent text-gray-500 hover:bg-gray-50 hover:text-gray-700"
                            )}
                        >
                            <Icon className={cn("w-5 h-5", isActive ? tab.color : "text-gray-400")} />
                            {tab.label}
                            {count > 0 && (
                                <span className={cn(
                                    "ml-1 px-2 py-0.5 rounded-full text-xs",
                                    isActive ? tab.bg + " " + tab.color : "bg-gray-100 text-gray-500"
                                )}>
                                    {count}
                                </span>
                            )}
                        </button>
                    )
                })}
            </div>

            {/* Content Area */}
            <div className="grid grid-cols-1 gap-6">
                {/* Search Bar - Sticky or standard */}
                <Card className="border-none shadow-sm bg-white rounded-[1.5rem] p-1">
                    <CardContent className="p-3">
                        <div className="relative group">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-[#57BCA5] transition-colors" />
                            <Input
                                placeholder={`Buscar em ${TABS.find(t => t.id === activeTab)?.label}...`}
                                value={query}
                                onChange={e => setQuery(e.target.value)}
                                className="pl-12 h-12 rounded-xl bg-gray-50 border-gray-100 focus:bg-white focus:border-[#57BCA5] text-base"
                            />
                        </div>
                    </CardContent>
                </Card>

                {loading ? (
                    <div className="flex flex-col items-center justify-center py-20 space-y-4">
                        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#57BCA5]"></div>
                        <p className="text-gray-400 font-medium">Carregando...</p>
                    </div>
                ) : filteredOrders.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
                        <div className={cn("w-24 h-24 rounded-full flex items-center justify-center", TABS.find(t => t.id === activeTab)?.bg)}>
                            {(() => {
                                const Icon = TABS.find(t => t.id === activeTab)?.icon || Package
                                return <Icon className={cn("w-12 h-12", TABS.find(t => t.id === activeTab)?.color)} />
                            })()}
                        </div>
                        <div>
                            <p className="text-xl font-bold text-gray-900">Nenhum pedido nessa etapa</p>
                            <p className="text-gray-500">Não há pedidos marcados como "{TABS.find(t => t.id === activeTab)?.label}" no momento.</p>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {filteredOrders.map(o => (
                            <Card key={o.id} className="overflow-hidden border-none shadow-sm hover:shadow-md transition-all duration-300 rounded-[2rem] bg-white ring-1 ring-gray-100">
                                <div className="p-6">
                                    <div className="flex flex-col lg:flex-row gap-6">
                                        {/* Left Info */}
                                        <div className="flex-1 space-y-5">
                                            <div className="flex flex-wrap items-center gap-3">
                                                <Badge variant="outline" className="px-3 py-1 bg-gray-50 text-gray-600 font-mono">
                                                    #{o.id.substring(0, 8)}
                                                </Badge>
                                                <div className="flex items-center gap-2 text-sm text-gray-400">
                                                    <Clock className="w-4 h-4" />
                                                    {new Date(o.created_at).toLocaleString('pt-BR')}
                                                </div>
                                            </div>

                                            <div className="flex items-start gap-4">
                                                <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 flex-shrink-0">
                                                    <User className="w-6 h-6" />
                                                </div>
                                                <div>
                                                    <h3 className="font-bold text-gray-900 text-lg">{o.customer_name}</h3>
                                                    <div className="flex flex-col sm:flex-row gap-2 sm:items-center text-sm text-gray-500">
                                                        <span className="flex items-center gap-1">
                                                            <Phone className="w-3 h-3" /> {o.customer_phone}
                                                        </span>
                                                        <span className="hidden sm:inline">•</span>
                                                        <span>{o.address_city}/{o.address_state}</span>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Collapsible/Scrollable Items */}
                                            <div className="bg-gray-50/80 rounded-2xl p-4 border border-gray-100">
                                                <div className="space-y-2">
                                                    {o.items?.map((item: any, idx: number) => (
                                                        <div key={idx} className="flex justify-between items-center text-sm">
                                                            <div className="flex items-center gap-3">
                                                                <span className="font-bold text-gray-500">{item.quantity}x</span>
                                                                <span className="text-gray-700 truncate max-w-[200px] sm:max-w-xs">{item.product_title}</span>
                                                            </div>
                                                            <span className="font-semibold text-gray-900">{formatCurrency(item.total_price)}</span>
                                                        </div>
                                                    ))}
                                                </div>
                                                <div className="mt-3 pt-3 border-t border-gray-200 flex justify-between items-center">
                                                    <span className="text-xs font-bold text-gray-400 uppercase">Total</span>
                                                    <span className="text-xl font-bold text-[#57BCA5]">{formatCurrency(o.grand_total)}</span>
                                                </div>
                                            </div>

                                            {o.notes && (
                                                <div className="bg-amber-50 p-3 rounded-xl text-sm text-amber-900 border border-amber-100 flex gap-2">
                                                    <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                                                    {o.notes}
                                                </div>
                                            )}
                                        </div>

                                        {/* Right Actions */}
                                        <div className="lg:w-72 lg:border-l lg:pl-6 flex flex-col justify-between gap-4">
                                            <div>
                                                {/* Action Buttons based on Active Tab */}
                                                {activeTab === 'pending' && (
                                                    <Button
                                                        className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow-sm shadow-blue-200 mb-3"
                                                        onClick={() => handleUpdateStatus(o.id, 'processing')}
                                                        disabled={!!updatingId}
                                                    >
                                                        Aceitar e Preparar
                                                    </Button>
                                                )}

                                                {activeTab === 'processing' && (
                                                    <div className="space-y-3">
                                                        {/* Show Label Gen Button Only Here */}
                                                        {o.shipping_service_id && (
                                                            <Button
                                                                className="w-full h-12 bg-[#FFCB05] hover:bg-[#E5B600] text-[#1D3075] font-bold rounded-xl shadow-sm flex items-center justify-center gap-2"
                                                                onClick={async () => {
                                                                    const tId = toast.loading('Enviando para o carrinho...')
                                                                    try {
                                                                        const res = await fetch('/api/shipping/generate-label', {
                                                                            method: 'POST',
                                                                            headers: { 'Content-Type': 'application/json' },
                                                                            body: JSON.stringify({ orderId: o.id })
                                                                        })
                                                                        const data = await res.json()
                                                                        if (res.ok) {
                                                                            toast.success('Etiqueta enviada!', { id: tId })
                                                                        } else {
                                                                            // Show detailed error for debugging
                                                                            const details = data.details ? ': ' + JSON.stringify(data.details) : ''
                                                                            toast.error((data.error || 'Erro') + details, { id: tId })
                                                                        }
                                                                    } catch (e) {
                                                                        toast.error('Erro de conexão', { id: tId })
                                                                    }
                                                                }}
                                                            >
                                                                <Truck className="w-5 h-5" />
                                                                Gerar Etiqueta
                                                            </Button>
                                                        )}

                                                        <Button
                                                            className="w-full h-12 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-bold shadow-sm shadow-purple-200"
                                                            onClick={() => handleUpdateStatus(o.id, 'shipped')}
                                                            disabled={!!updatingId}
                                                        >
                                                            Marcar como Enviado
                                                        </Button>
                                                    </div>
                                                )}

                                                {activeTab === 'shipped' && (
                                                    <Button
                                                        className="w-full h-12 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold shadow-sm shadow-emerald-200"
                                                        onClick={() => handleUpdateStatus(o.id, 'delivered')}
                                                        disabled={!!updatingId}
                                                    >
                                                        Confirmar Entrega
                                                    </Button>
                                                )}

                                                {/* For Delivered, usually customer confirms, but seller can force 'Completed' */}
                                                {activeTab === 'delivered' && (
                                                    <p className="text-sm text-center text-gray-500 italic">
                                                        Aguardando confirmação do cliente.
                                                    </p>
                                                )}
                                            </div>

                                            <div className="pt-4 border-t border-gray-100 space-y-2">
                                                <a
                                                    href={`https://wa.me/55${o.customer_phone?.replace(/\D/g, '')}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="flex items-center justify-center gap-2 w-full h-10 bg-green-50 text-green-700 hover:bg-green-100 rounded-lg font-bold text-sm transition-colors"
                                                >
                                                    <Phone className="w-4 h-4" /> WhatsApp
                                                </a>

                                                {/* Cancel Option (always available unless cancelled/completed) */}
                                                {!['cancelled', 'completed'].includes(activeTab) && (
                                                    <Button
                                                        variant="ghost"
                                                        className="w-full h-10 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg text-xs"
                                                        onClick={() => {
                                                            if (confirm('Tem certeza que deseja cancelar este pedido?')) {
                                                                handleUpdateStatus(o.id, 'cancelled')
                                                            }
                                                        }}
                                                    >
                                                        Cancelar Pedido
                                                    </Button>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </Card>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}
