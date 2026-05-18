'use client'

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Filter, Eye, UserPlus, Store, Target } from 'lucide-react'

export default function FunnelsPage() {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-gray-900">Funil de Captação</h1>
                <p className="text-gray-500 mt-1">Acompanhe a jornada de conversão de lojistas</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {[
                    { label: 'Visitantes', icon: Eye, color: 'text-blue-600', bg: 'bg-blue-50', value: '—' },
                    { label: 'Novos Cadastros', icon: UserPlus, color: 'text-purple-600', bg: 'bg-purple-50', value: '0' },
                    { label: 'Lojistas Ativos', icon: Store, color: 'text-green-600', bg: 'bg-green-50', value: '0' },
                    { label: 'Taxa de Conversão', icon: Target, color: 'text-orange-600', bg: 'bg-orange-50', value: '—' },
                ].map((stat) => (
                    <Card key={stat.label}>
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-500">{stat.label}</p>
                                    <p className="text-2xl font-bold mt-1">{stat.value}</p>
                                </div>
                                <div className={`p-3 ${stat.bg} rounded-lg`}>
                                    <stat.icon className={`w-6 h-6 ${stat.color}`} />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Filter className="w-5 h-5" />
                        Funil de Conversão
                    </CardTitle>
                    <CardDescription>Visualização do fluxo de captação de lojistas</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="h-48 flex flex-col items-center justify-center text-center bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
                        <Filter className="w-10 h-10 mb-3 text-gray-300" />
                        <p className="font-semibold text-gray-500">Dados serão exibidos após o início do recrutamento</p>
                        <p className="text-sm mt-1 text-gray-400">Visitantes, cadastros e conversões aparecerão aqui.</p>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
