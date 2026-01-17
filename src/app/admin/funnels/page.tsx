'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
    Filter,
    Users,
    UserPlus,
    Store,
    ArrowRight,
    TrendingUp,
    Eye,
    Target,
    Clock,
    CheckCircle,
    XCircle,
    MoreVertical
} from 'lucide-react'

interface FunnelStage {
    id: string
    name: string
    count: number
    conversionRate: number
    color: string
}

const funnelStages: FunnelStage[] = [
    { id: 'visit', name: 'Visitantes', count: 5420, conversionRate: 100, color: 'bg-blue-500' },
    { id: 'signup', name: 'Cadastros Iniciados', count: 892, conversionRate: 16.5, color: 'bg-indigo-500' },
    { id: 'complete', name: 'Cadastros Completos', count: 456, conversionRate: 51.1, color: 'bg-purple-500' },
    { id: 'trial', name: 'Trial Ativo', count: 234, conversionRate: 51.3, color: 'bg-pink-500' },
    { id: 'paid', name: 'Pagante', count: 89, conversionRate: 38.0, color: 'bg-green-500' },
]

interface Lead {
    id: string
    name: string
    email: string
    stage: string
    createdAt: string
    source: string
}

const recentLeads: Lead[] = [
    { id: '1', name: 'Maria Silva', email: 'maria@email.com', stage: 'trial', createdAt: 'Há 2 horas', source: 'Google Ads' },
    { id: '2', name: 'João Santos', email: 'joao@email.com', stage: 'signup', createdAt: 'Há 4 horas', source: 'Orgânico' },
    { id: '3', name: 'Ana Costa', email: 'ana@email.com', stage: 'complete', createdAt: 'Há 6 horas', source: 'Facebook' },
    { id: '4', name: 'Pedro Lima', email: 'pedro@email.com', stage: 'paid', createdAt: 'Há 12 horas', source: 'Indicação' },
    { id: '5', name: 'Carla Oliveira', email: 'carla@email.com', stage: 'signup', createdAt: 'Há 1 dia', source: 'Google Ads' },
]

const stageLabels: Record<string, { label: string, color: string }> = {
    visit: { label: 'Visitante', color: 'bg-blue-100 text-blue-700' },
    signup: { label: 'Cadastro Iniciado', color: 'bg-indigo-100 text-indigo-700' },
    complete: { label: 'Cadastro Completo', color: 'bg-purple-100 text-purple-700' },
    trial: { label: 'Trial', color: 'bg-pink-100 text-pink-700' },
    paid: { label: 'Pagante', color: 'bg-green-100 text-green-700' },
}

export default function FunnelsPage() {
    const [period, setPeriod] = useState('30d')

    const totalConversion = ((funnelStages[funnelStages.length - 1].count / funnelStages[0].count) * 100).toFixed(2)

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Funil de Captação</h1>
                    <p className="text-gray-500 mt-1">Acompanhe a jornada de conversão de lojistas</p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="flex bg-white border rounded-lg">
                        {['7d', '30d', '90d'].map((p) => (
                            <button
                                key={p}
                                onClick={() => setPeriod(p)}
                                className={`px-4 py-2 text-sm font-medium transition-colors ${period === p
                                    ? 'bg-primary text-white'
                                    : 'text-gray-600 hover:bg-gray-50'
                                    } ${p === '7d' ? 'rounded-l-lg' : ''} ${p === '90d' ? 'rounded-r-lg' : ''}`}
                            >
                                {p === '7d' ? '7 dias' : p === '30d' ? '30 dias' : '90 dias'}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">Visitantes</p>
                                <p className="text-2xl font-bold">5.420</p>
                            </div>
                            <div className="p-3 bg-blue-50 rounded-lg">
                                <Eye className="w-6 h-6 text-blue-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">Novos Cadastros</p>
                                <p className="text-2xl font-bold">456</p>
                            </div>
                            <div className="p-3 bg-purple-50 rounded-lg">
                                <UserPlus className="w-6 h-6 text-purple-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">Lojistas Pagantes</p>
                                <p className="text-2xl font-bold">89</p>
                            </div>
                            <div className="p-3 bg-green-50 rounded-lg">
                                <Store className="w-6 h-6 text-green-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">Taxa de Conversão</p>
                                <p className="text-2xl font-bold">{totalConversion}%</p>
                            </div>
                            <div className="p-3 bg-orange-50 rounded-lg">
                                <Target className="w-6 h-6 text-orange-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Funnel Visualization */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Filter className="w-5 h-5 text-primary" />
                        Funil de Conversão
                    </CardTitle>
                    <CardDescription>Visualização do fluxo de captação de lojistas</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {funnelStages.map((stage, index) => (
                            <div key={stage.id} className="relative">
                                <div className="flex items-center gap-4">
                                    <div className="w-40 text-right">
                                        <p className="font-medium text-gray-900">{stage.name}</p>
                                        <p className="text-sm text-gray-500">{stage.count.toLocaleString()}</p>
                                    </div>
                                    <div className="flex-1 relative">
                                        <div className="h-12 bg-gray-100 rounded-lg overflow-hidden">
                                            <div
                                                className={`h-full ${stage.color} transition-all duration-500 flex items-center justify-end pr-4`}
                                                style={{ width: `${(stage.count / funnelStages[0].count) * 100}%` }}
                                            >
                                                <span className="text-white font-medium text-sm">
                                                    {stage.conversionRate.toFixed(1)}%
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                {index < funnelStages.length - 1 && (
                                    <div className="absolute left-40 ml-4 -bottom-2 text-gray-400">
                                        <ArrowRight className="w-4 h-4 rotate-90" />
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>

            {/* Recent Leads */}
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                        <CardTitle className="flex items-center gap-2">
                            <Users className="w-5 h-5 text-purple-600" />
                            Leads Recentes
                        </CardTitle>
                        <CardDescription>Últimos cadastros na plataforma</CardDescription>
                    </div>
                    <Button variant="outline" size="sm">Ver Todos</Button>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {recentLeads.map((lead) => (
                            <div key={lead.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                                        <span className="text-primary font-medium">{lead.name.charAt(0)}</span>
                                    </div>
                                    <div>
                                        <p className="font-medium text-gray-900">{lead.name}</p>
                                        <p className="text-sm text-gray-500">{lead.email}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4">
                                    <span className={`text-xs px-2 py-1 rounded-full ${stageLabels[lead.stage].color}`}>
                                        {stageLabels[lead.stage].label}
                                    </span>
                                    <div className="text-right">
                                        <p className="text-sm text-gray-500">{lead.createdAt}</p>
                                        <p className="text-xs text-gray-400">{lead.source}</p>
                                    </div>
                                    <Button variant="ghost" size="sm">
                                        <MoreVertical className="w-4 h-4" />
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
