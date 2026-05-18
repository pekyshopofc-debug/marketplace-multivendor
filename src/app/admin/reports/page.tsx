'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { BarChart3, TrendingUp, Store, ShoppingCart, DollarSign } from 'lucide-react'

export default function ReportsPage() {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-gray-900">Relatórios</h1>
                <p className="text-gray-500 mt-1">Análises e métricas detalhadas da plataforma</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {[
                    { label: 'Receita Total', icon: DollarSign, color: 'text-green-600', bg: 'bg-green-50', value: 'R$ 0,00' },
                    { label: 'Total de Pedidos', icon: ShoppingCart, color: 'text-blue-600', bg: 'bg-blue-50', value: '0' },
                    { label: 'Novos Lojistas', icon: Store, color: 'text-purple-600', bg: 'bg-purple-50', value: '0' },
                    { label: 'Taxa de Conversão', icon: TrendingUp, color: 'text-orange-600', bg: 'bg-orange-50', value: '—' },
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
                        <BarChart3 className="w-5 h-5 text-blue-600" />
                        Evolução da Plataforma
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="h-64 flex flex-col items-center justify-center text-center bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
                        <BarChart3 className="w-12 h-12 mb-4 text-gray-300" />
                        <p className="font-semibold text-gray-500">Nenhum dado disponível ainda</p>
                        <p className="text-sm mt-1 text-gray-400">Os relatórios serão populados conforme os lojistas começarem a operar.</p>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
