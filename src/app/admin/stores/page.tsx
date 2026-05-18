'use client'

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Search, Users, CheckCircle2, Ban, ExternalLink, ChevronDown, PlayCircle, Clock } from 'lucide-react'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import ActivateStoreDialog from './components/ActivateStoreDialog'

interface Store {
    id: string
    name: string
    owner_name: string
    owner_email: string
    phone?: string
    status: string
    created_at: string
    plan_name?: string
    plan_expires?: string
}

export default function StoresPage() {
    const [stores, setStores] = useState<Store[]>([])
    const [searchQuery, setSearchQuery] = useState('')
    const [loading, setLoading] = useState(true)
    const [activateDialogOpen, setActivateDialogOpen] = useState(false)
    const [selectedStore, setSelectedStore] = useState<{ id: string, name: string } | null>(null)

    useEffect(() => {
        fetchStores()
    }, [])

    const fetchStores = async () => {
        try {
            const res = await fetch('/api/admin/stores')
            const data = await res.json()
            setStores(Array.isArray(data) ? data : [])
        } catch (error) {
            console.error('Failed to fetch stores', error)
        } finally {
            setLoading(false)
        }
    }

    const filteredStores = stores.filter(store =>
        store.owner_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        store.owner_email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        store.name?.toLowerCase().includes(searchQuery.toLowerCase())
    )

    const stats = {
        total: stores.length,
        active: stores.filter(s => s.status === 'active').length,
        pending: stores.filter(s => s.status === 'pending_approval').length,
        suspended: stores.filter(s => s.status === 'suspended').length,
    }

    const getInitials = (name: string) => {
        return name
            .split(' ')
            .map(n => n[0])
            .slice(0, 2)
            .join('')
            .toUpperCase()
    }

    const getAvatarColor = (name: string) => {
        const colors = [
            'bg-blue-500',
            'bg-green-500',
            'bg-purple-500',
            'bg-pink-500',
            'bg-orange-500',
        ]
        const index = name.charCodeAt(0) % colors.length
        return colors[index]
    }

    return (
        <div className="space-y-8 animate-in fade-in duration-700">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-4xl font-extrabold tracking-tight text-[#1a1a1a]">
                        Gerenciar <span className="text-[#57BCA5]">Lojistas</span>
                    </h1>
                    <p className="text-gray-500 mt-2 text-lg">Controle e administração central de toda a base de vendedores</p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="relative group">
                        <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 group-focus-within:text-[#57BCA5] transition-colors" />
                        <Input
                            placeholder="Buscar lojista ou email..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-12 h-14 w-[300px] rounded-2xl bg-white border-gray-100 shadow-sm focus:ring-[#57BCA5] transition-all"
                        />
                    </div>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {[
                    { title: 'Total de Lojistas', value: stats.total, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
                    { title: 'Ativos', value: stats.active, icon: CheckCircle2, color: 'text-[#57BCA5]', bg: 'bg-emerald-50' },
                    { title: 'Aguardando Aprovação', value: stats.pending, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' },
                    { title: 'Suspensos', value: stats.suspended, icon: Ban, color: 'text-red-600', bg: 'bg-red-50' },
                ].map((stat, i) => (
                    <div key={i} className="bg-white p-8 rounded-[2rem] shadow-sm border border-gray-100 flex items-center justify-between hover:shadow-md transition-all">
                        <div>
                            <p className="text-sm font-bold text-gray-500 uppercase tracking-widest">{stat.title}</p>
                            <p className={`text-4xl font-black mt-2 ${stat.color}`}>{stat.value}</p>
                        </div>
                        <div className={`w-16 h-16 ${stat.bg} rounded-2xl flex items-center justify-center`}>
                            <stat.icon className={`w-8 h-8 ${stat.color}`} />
                        </div>
                    </div>
                ))}
            </div>

            {/* Stores List Container */}
            <div className="bg-white/70 backdrop-blur-xl rounded-[2.5rem] p-8 shadow-xl border border-white/20">
                <div className="flex items-center justify-between mb-8">
                    <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
                        <div className="w-2 h-8 bg-[#57BCA5] rounded-full" />
                        Lista de Parceiros
                    </h2>
                </div>

                <div className="overflow-hidden rounded-[1.5rem] border border-gray-50">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="bg-gray-50/50">
                                    <th className="text-left py-5 px-6 text-xs font-black text-gray-400 uppercase tracking-widest">Loja / Proprietário</th>
                                    <th className="text-left py-5 px-6 text-xs font-black text-gray-400 uppercase tracking-widest">E-mail</th>
                                    <th className="text-left py-5 px-6 text-xs font-black text-gray-400 uppercase tracking-widest">Plano</th>
                                    <th className="text-left py-5 px-6 text-xs font-black text-gray-400 uppercase tracking-widest">Status</th>
                                    <th className="text-left py-5 px-6 text-xs font-black text-gray-400 uppercase tracking-widest text-right">Ações</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {filteredStores.map((store) => (
                                    <tr key={store.id} className="hover:bg-gray-50/50 transition-colors group">
                                        <td className="py-5 px-6">
                                            <div className="flex items-center gap-4">
                                                <div className={`w-12 h-12 rounded-2xl ${getAvatarColor(store.owner_name || 'U')} flex items-center justify-center text-white text-lg font-black shadow-lg`}>
                                                    {getInitials(store.owner_name || 'Usuario')}
                                                </div>
                                                <div>
                                                    <div className="font-bold text-gray-900">{store.owner_name}</div>
                                                    <div className="text-sm text-[#57BCA5] font-semibold">{store.name}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="py-5 px-6">
                                            <div className="text-sm font-medium text-gray-600">{store.owner_email}</div>
                                            <div className="text-[10px] text-gray-400 mt-1 uppercase tracking-tighter">Desde {new Date(store.created_at).toLocaleDateString('pt-BR')}</div>
                                        </td>
                                        <td className="py-5 px-6">
                                            <div className="flex flex-col gap-1">
                                                <span className={`inline-flex items-center px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${store.plan_name === 'Anual' ? 'bg-indigo-50 text-indigo-600' :
                                                    store.plan_name === 'Mensal' ? 'bg-amber-50 text-amber-600' :
                                                        'bg-slate-50 text-slate-600'
                                                    }`}>
                                                    {store.plan_name || 'GRATUITO'}
                                                </span>
                                                {store.plan_expires && (
                                                    <span className="text-[10px] text-gray-400 font-medium ml-1">
                                                        Exp: {new Date(store.plan_expires).toLocaleDateString('pt-BR')}
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="py-5 px-6">
                                            {(() => {
                                                const statusMap: Record<string, { label: string, dot: string, badge: string }> = {
                                                    active: { label: 'Ativo', dot: 'bg-emerald-500', badge: 'bg-emerald-50 text-emerald-600' },
                                                    trial: { label: 'Trial', dot: 'bg-blue-400', badge: 'bg-blue-50 text-blue-600' },
                                                    suspended: { label: 'Suspenso', dot: 'bg-red-500', badge: 'bg-red-50 text-red-600' },
                                                    pending_approval: { label: 'Pendente', dot: 'bg-amber-400', badge: 'bg-amber-50 text-amber-600' },
                                                }
                                                const s = statusMap[store.status] ?? statusMap['pending_approval']
                                                return (
                                                    <span className={`inline-flex items-center px-4 py-1.5 rounded-xl text-xs font-bold ${s.badge}`}>
                                                        <div className={`w-2 h-2 rounded-full mr-2 ${s.dot}`} />
                                                        {s.label}
                                                    </span>
                                                )
                                            })()}
                                        </td>
                                        <td className="py-5 px-6 text-right">
                                            {store.status === 'pending_approval' ? (
                                                <Button
                                                    size="sm"
                                                    className="bg-[#57BCA5] hover:bg-[#45a48e] text-white rounded-xl font-bold shadow-lg shadow-[#57BCA5]/20 px-6"
                                                    onClick={() => {
                                                        setSelectedStore({ id: store.id, name: store.name })
                                                        setActivateDialogOpen(true)
                                                    }}
                                                >
                                                    <PlayCircle className="w-4 h-4 mr-2" />
                                                    Ativar
                                                </Button>
                                            ) : (
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl hover:bg-gray-100">
                                                            <ChevronDown className="w-5 h-5 text-gray-400" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end" className="rounded-2xl border-gray-100 shadow-xl p-2 w-48">
                                                        <DropdownMenuItem className="rounded-xl font-semibold gap-3 text-gray-600 focus:text-[#57BCA5] focus:bg-emerald-50">
                                                            <ExternalLink className="w-4 h-4" />
                                                            Acessar Loja
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem className="rounded-xl font-semibold gap-3 text-gray-600">
                                                            Editar Perfil
                                                        </DropdownMenuItem>
                                                        {store.status === 'active' ? (
                                                            <DropdownMenuItem className="rounded-xl font-semibold gap-3 text-red-600 focus:bg-red-50 focus:text-red-700">
                                                                Suspender Acesso
                                                            </DropdownMenuItem>
                                                        ) : (
                                                            <DropdownMenuItem className="rounded-xl font-semibold gap-3 text-emerald-600 focus:bg-emerald-50 focus:text-emerald-700">
                                                                Reativar Loja
                                                            </DropdownMenuItem>
                                                        )}
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        {filteredStores.length === 0 && (
                            <div className="text-center py-20">
                                <div className="bg-gray-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                                    <Search className="w-10 h-10 text-gray-300" />
                                </div>
                                <h3 className="text-xl font-bold text-gray-900">Nenhum resultado</h3>
                                <p className="text-gray-500 mt-2">
                                    {searchQuery ? `Não encontramos lojistas para "${searchQuery}"` : 'A base de lojistas está vazia no momento.'}
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Activation Dialog */}
            {selectedStore && (
                <ActivateStoreDialog
                    open={activateDialogOpen}
                    onOpenChange={setActivateDialogOpen}
                    storeId={selectedStore.id}
                    storeName={selectedStore.name}
                    onSuccess={() => {
                        fetchStores()
                    }}
                />
            )}
        </div>
    )
}
