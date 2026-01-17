'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
    BarChart3,
    TrendingUp,
    Users,
    Store,
    ShoppingCart,
    DollarSign,
    Download,
    Calendar,
    ArrowUp,
    ArrowDown
} from 'lucide-react'

const monthlyData = [
    { month: 'Jan', vendas: 12500, pedidos: 145, novosLojistas: 8 },
    { month: 'Fev', vendas: 15200, pedidos: 178, novosLojistas: 12 },
    { month: 'Mar', vendas: 18900, pedidos: 210, novosLojistas: 15 },
    { month: 'Abr', vendas: 16400, pedidos: 195, novosLojistas: 10 },
    { month: 'Mai', vendas: 21000, pedidos: 245, novosLojistas: 18 },
    { month: 'Jun', vendas: 24500, pedidos: 290, novosLojistas: 22 },
]

const topStores = [
    { name: 'Loja Tech Pro', vendas: 45600, pedidos: 234, crescimento: 12.5 },
    { name: 'Moda Fashion', vendas: 38200, pedidos: 189, crescimento: 8.3 },
    { name: 'Casa & Lar', vendas: 29800, pedidos: 156, crescimento: -2.1 },
    { name: 'Sports Center', vendas: 24500, pedidos: 128, crescimento: 15.7 },
    { name: 'Pet Shop Plus', vendas: 18900, pedidos: 98, crescimento: 5.2 },
]

const topProducts = [
    { name: 'iPhone 15 Pro Max', vendas: 125, receita: 187500 },
    { name: 'MacBook Air M3', vendas: 89, receita: 133500 },
    { name: 'AirPods Pro 2', vendas: 234, receita: 58500 },
    { name: 'Samsung Galaxy S24', vendas: 178, receita: 142400 },
    { name: 'Sony WH-1000XM5', vendas: 156, receita: 62400 },
]

export default function ReportsPage() {
    const [period, setPeriod] = useState('30d')

    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        }).format(value)
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Relatórios</h1>
                    <p className="text-gray-500 mt-1">Análises e métricas detalhadas da plataforma</p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="flex bg-white border rounded-lg">
                        {['7d', '30d', '90d', '1a'].map((p) => (
                            <button
                                key={p}
                                onClick={() => setPeriod(p)}
                                className={`px-4 py-2 text-sm font-medium transition-colors ${period === p
                                        ? 'bg-primary text-white'
                                        : 'text-gray-600 hover:bg-gray-50'
                                    } ${p === '7d' ? 'rounded-l-lg' : ''} ${p === '1a' ? 'rounded-r-lg' : ''}`}
                            >
                                {p === '7d' ? '7 dias' : p === '30d' ? '30 dias' : p === '90d' ? '90 dias' : '1 ano'}
                            </button>
                        ))}
                    </div>
                    <Button variant="outline">
                        <Download className="w-4 h-4 mr-2" />
                        Exportar
                    </Button>
                </div>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">Receita Total</p>
                                <p className="text-2xl font-bold">{formatCurrency(108500)}</p>
                                <p className="text-xs text-green-600 flex items-center mt-1">
                                    <ArrowUp className="w-3 h-3 mr-1" /> +15.3% vs período anterior
                                </p>
                            </div>
                            <div className="p-3 bg-green-50 rounded-lg">
                                <DollarSign className="w-6 h-6 text-green-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">Total de Pedidos</p>
                                <p className="text-2xl font-bold">1.263</p>
                                <p className="text-xs text-green-600 flex items-center mt-1">
                                    <ArrowUp className="w-3 h-3 mr-1" /> +8.7% vs período anterior
                                </p>
                            </div>
                            <div className="p-3 bg-blue-50 rounded-lg">
                                <ShoppingCart className="w-6 h-6 text-blue-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">Novos Lojistas</p>
                                <p className="text-2xl font-bold">85</p>
                                <p className="text-xs text-green-600 flex items-center mt-1">
                                    <ArrowUp className="w-3 h-3 mr-1" /> +22.4% vs período anterior
                                </p>
                            </div>
                            <div className="p-3 bg-purple-50 rounded-lg">
                                <Store className="w-6 h-6 text-purple-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">Taxa de Conversão</p>
                                <p className="text-2xl font-bold">3.8%</p>
                                <p className="text-xs text-red-600 flex items-center mt-1">
                                    <ArrowDown className="w-3 h-3 mr-1" /> -0.5% vs período anterior
                                </p>
                            </div>
                            <div className="p-3 bg-orange-50 rounded-lg">
                                <TrendingUp className="w-6 h-6 text-orange-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Tabs for detailed reports */}
            <Tabs defaultValue="vendas" className="space-y-6">
                <TabsList className="bg-white border">
                    <TabsTrigger value="vendas">Vendas</TabsTrigger>
                    <TabsTrigger value="lojas">Top Lojas</TabsTrigger>
                    <TabsTrigger value="produtos">Top Produtos</TabsTrigger>
                </TabsList>

                <TabsContent value="vendas">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <BarChart3 className="w-5 h-5 text-blue-600" />
                                Evolução de Vendas
                            </CardTitle>
                            <CardDescription>Vendas mensais nos últimos 6 meses</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="h-[300px] flex items-end justify-between gap-4 px-4">
                                {monthlyData.map((data, index) => (
                                    <div key={index} className="flex-1 flex flex-col items-center gap-2">
                                        <div
                                            className="w-full bg-primary/80 rounded-t-lg transition-all hover:bg-primary"
                                            style={{ height: `${(data.vendas / 25000) * 250}px` }}
                                        />
                                        <span className="text-xs text-gray-500">{data.month}</span>
                                        <span className="text-xs font-medium">{formatCurrency(data.vendas)}</span>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="lojas">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Store className="w-5 h-5 text-purple-600" />
                                Melhores Lojas
                            </CardTitle>
                            <CardDescription>Ranking por volume de vendas</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {topStores.map((store, index) => (
                                    <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                                        <div className="flex items-center gap-4">
                                            <span className="text-lg font-bold text-gray-400 w-6">#{index + 1}</span>
                                            <div>
                                                <p className="font-medium text-gray-900">{store.name}</p>
                                                <p className="text-sm text-gray-500">{store.pedidos} pedidos</p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="font-semibold text-gray-900">{formatCurrency(store.vendas)}</p>
                                            <p className={`text-xs flex items-center justify-end ${store.crescimento >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                                {store.crescimento >= 0 ? <ArrowUp className="w-3 h-3 mr-1" /> : <ArrowDown className="w-3 h-3 mr-1" />}
                                                {Math.abs(store.crescimento)}%
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="produtos">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <ShoppingCart className="w-5 h-5 text-green-600" />
                                Produtos Mais Vendidos
                            </CardTitle>
                            <CardDescription>Ranking por volume de vendas</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {topProducts.map((product, index) => (
                                    <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                                        <div className="flex items-center gap-4">
                                            <span className="text-lg font-bold text-gray-400 w-6">#{index + 1}</span>
                                            <div>
                                                <p className="font-medium text-gray-900">{product.name}</p>
                                                <p className="text-sm text-gray-500">{product.vendas} unidades vendidas</p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="font-semibold text-gray-900">{formatCurrency(product.receita)}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    )
}
