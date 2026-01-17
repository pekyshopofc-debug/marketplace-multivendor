'use client'

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Search, Users, CheckCircle2, Ban, ExternalLink, ChevronDown, PlayCircle } from 'lucide-react'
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
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-gray-900">Gerenciar Lojistas</h1>
                <p className="text-gray-500 mt-1">Controle e administre todos os lojistas da plataforma</p>
            </div>

            {/* Search Bar */}
            <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <Input
                    placeholder="Buscar por nome ou email..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 h-12"
                />
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600">Total de Lojistas</p>
                            <p className="text-3xl font-bold mt-1">{stats.total}</p>
                        </div>
                        <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                            <Users className="w-6 h-6 text-blue-600" />
                        </div>
                    </div>
                </Card>

                <Card className="p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600">Lojistas Ativos</p>
                            <p className="text-3xl font-bold mt-1 text-green-600">{stats.active}</p>
                        </div>
                        <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                            <CheckCircle2 className="w-6 h-6 text-green-600" />
                        </div>
                    </div>
                </Card>

                <Card className="p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600">Suspensos</p>
                            <p className="text-3xl font-bold mt-1 text-red-600">{stats.suspended}</p>
                        </div>
                        <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                            <Ban className="w-6 h-6 text-red-600" />
                        </div>
                    </div>
                </Card>
            </div>

            {/* Stores List */}
            <Card className="overflow-hidden">
                <div className="p-6 border-b">
                    <h2 className="text-xl font-semibold">Lista de Lojistas</h2>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Lojista
                                </th>
                                <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Contato
                                </th>
                                <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    WhatsApp Loja
                                </th>
                                <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Plano Ativo
                                </th>
                                <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Status
                                </th>
                                <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Entregas
                                </th>
                                <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Cadastro
                                </th>
                                <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Ações
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {filteredStores.map((store) => (
                                <tr key={store.id} className="hover:bg-gray-50">
                                    <td className="py-4 px-6">
                                        <div className="flex items-center space-x-3">
                                            <div className={`w-10 h-10 rounded-full ${getAvatarColor(store.owner_name || 'U')} flex items-center justify-center text-white font-semibold`}>
                                                {getInitials(store.owner_name || 'Usuario')}
                                            </div>
                                            <div>
                                                <div className="font-medium text-gray-900">{store.owner_name}</div>
                                                <div className="text-sm text-gray-500">Loja: {store.name}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="py-4 px-6">
                                        <div className="flex items-center text-gray-600 text-sm">
                                            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                            </svg>
                                            {store.owner_email}
                                        </div>
                                    </td>
                                    <td className="py-4 px-6">
                                        {store.phone ? (
                                            <div className="flex items-center text-gray-600 text-sm">
                                                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                                </svg>
                                                {store.phone}
                                            </div>
                                        ) : (
                                            <span className="text-sm text-gray-400">Não cadastrado</span>
                                        )}
                                    </td>
                                    <td className="py-4 px-6">
                                        <div className="space-y-1">
                                            <Badge className={
                                                store.plan_name === 'Anual' ? 'bg-green-100 text-green-800' :
                                                    store.plan_name === 'Mensal' ? 'bg-yellow-100 text-yellow-800' :
                                                        'bg-blue-100 text-blue-800'
                                            }>
                                                {store.plan_name || 'ANUAL'}
                                            </Badge>
                                            {store.plan_expires && (
                                                <div className="text-xs text-gray-500">
                                                    Expira: {new Date(store.plan_expires).toLocaleDateString('pt-BR')}
                                                </div>
                                            )}
                                        </div>
                                    </td>
                                    <td className="py-4 px-6">
                                        <Badge className={
                                            store.status === 'active' ? 'bg-green-100 text-green-800 border-green-200' :
                                                store.status === 'suspended' ? 'bg-red-100 text-red-800 border-red-200' :
                                                    'bg-gray-100 text-gray-800 border-gray-200'
                                        }>
                                            <div className="w-2 h-2 rounded-full bg-current mr-1.5" />
                                            {store.status === 'active' ? 'Ativo' : store.status === 'suspended' ? 'Suspenso' : 'Pendente'}
                                        </Badge>
                                    </td>
                                    <td className="py-4 px-6">
                                        <Badge className="bg-green-100 text-green-700 border-green-200">
                                            <CheckCircle2 className="w-3 h-3 mr-1" />
                                            Ativo
                                        </Badge>
                                    </td>
                                    <td className="py-4 px-6 text-sm text-gray-600">
                                        {new Date(store.created_at).toLocaleDateString('pt-BR')}
                                    </td>
                                    <td className="py-4 px-6">
                                        {store.status === 'pending_approval' ? (
                                            <Button
                                                size="sm"
                                                className="bg-green-600 hover:bg-green-700"
                                                onClick={() => {
                                                    setSelectedStore({ id: store.id, name: store.name })
                                                    setActivateDialogOpen(true)
                                                }}
                                            >
                                                <PlayCircle className="w-4 h-4 mr-2" />
                                                Ativar Loja
                                            </Button>
                                        ) : (
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button variant="outline" size="sm" className="h-8">
                                                        Ações
                                                        <ChevronDown className="w-3 h-3 ml-1" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end">
                                                    <DropdownMenuItem>
                                                        <ExternalLink className="w-4 h-4 mr-2" />
                                                        Acessar Loja
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem>
                                                        Editar
                                                    </DropdownMenuItem>
                                                    {store.status === 'active' ? (
                                                        <DropdownMenuItem className="text-red-600">
                                                            Suspender
                                                        </DropdownMenuItem>
                                                    ) : (
                                                        <DropdownMenuItem className="text-green-600">
                                                            Reativar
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
                        <div className="text-center py-12 text-gray-500">
                            {searchQuery ? 'Nenhum lojista encontrado para a busca' : 'Nenhum lojista cadastrado ainda'}
                        </div>
                    )}
                </div>
            </Card>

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
