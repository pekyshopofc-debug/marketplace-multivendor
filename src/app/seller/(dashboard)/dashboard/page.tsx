'use client'

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
    DollarSign,
    Users,
    RefreshCcw,
    ShoppingCart,
    TrendingUp,
    MoreHorizontal,
    AlertTriangle
} from 'lucide-react'
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer
} from 'recharts'

// Dados Mockados para o Gráfico
const data = [
    { name: '10 Jan', total: 1000 },
    { name: '11 Jan', total: 1000 },
    { name: '12 Jan', total: 3500 },
    { name: '13 Jan', total: 2200 },
    { name: '14 Jan', total: 1500 },
    { name: '15 Jan', total: 1800 },
    { name: '16 Jan', total: 1400 },
]

// Produtos Mais Vendidos Mock
const topProducts = [
    { name: 'Microfone de Capacete B08', sales: 0, revenue: 0, image: '🎧' },
    { name: 'Garrafa BeerPint 600ml', sales: 0, revenue: 0, image: '🏺' },
    { name: 'Copo 1200ml Tampa Branca', sales: 0, revenue: 0, image: '🥤' },
    { name: 'Caixa de Ferramentas EL-1709', sales: 0, revenue: 0, image: '🧰' },
    { name: 'Parafusadeira sem Fio 21V', sales: 0, revenue: 0, image: '🔩' },
]

export default function SellerDashboard() {
    const [userName, setUserName] = useState<string>('Lojista')

    useEffect(() => {
        fetch('/api/auth/me')
            .then(res => res.json())
            .then(data => {
                if (data.user?.full_name) {
                    // Pegar apenas o primeiro nome
                    const firstName = data.user.full_name.split(' ')[0]
                    setUserName(firstName)
                }
            })
            .catch(console.error)
    }, [])

    return (
        <div className="space-y-8">
            {/* Header Texto */}
            <div>
                <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Olá, {userName}!</h1>
                <p className="text-gray-500 mt-1">Aqui está o que está acontecendo com sua loja hoje.</p>
            </div>

            {/* Top Cards Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                {/* Card 1 - Receita (Laranja) */}
                <div className="bg-orange-500 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden group hover:-translate-y-1 transition-all duration-300">
                    <div className="flex justify-between items-start mb-4">
                        <div>
                            <p className="text-orange-100 text-sm font-medium mb-1">Receita do E-commerce</p>
                            <h3 className="text-2xl font-bold">R$ 0.0k</h3>
                        </div>
                        <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center backdrop-blur-sm">
                            <DollarSign className="w-5 h-5 text-white" />
                        </div>
                    </div>
                    <div className="flex items-center gap-1 text-sm font-medium text-orange-100">
                        <span>↗ +15.9%</span>
                    </div>
                </div>

                {/* Card 2 - Clientes (Verde) */}
                <div className="bg-green-500 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden group hover:-translate-y-1 transition-all duration-300">
                    <div className="flex justify-between items-start mb-4">
                        <div>
                            <p className="text-green-100 text-sm font-medium mb-1">Novos Clientes</p>
                            <h3 className="text-2xl font-bold">0</h3>
                        </div>
                        <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center backdrop-blur-sm">
                            <Users className="w-5 h-5 text-white" />
                        </div>
                    </div>
                    <div className="flex items-center gap-1 text-sm font-medium text-green-100">
                        <span>↘ -28.4%</span>
                    </div>
                </div>

                {/* Card 3 - Recompra (Azul) */}
                <div className="bg-blue-500 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden group hover:-translate-y-1 transition-all duration-300">
                    <div className="flex justify-between items-start mb-4">
                        <div>
                            <p className="text-blue-100 text-sm font-medium mb-1">Taxa de Recompra</p>
                            <h3 className="text-2xl font-bold">0%</h3>
                        </div>
                        <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center backdrop-blur-sm">
                            <TrendingUp className="w-5 h-5 text-white" />
                        </div>
                    </div>
                    <div className="flex items-center gap-1 text-sm font-medium text-blue-100">
                        <span>↗ +23.6%</span>
                    </div>
                </div>

                {/* Card 4 - Ticket Médio (Roxo) */}
                <div className="bg-purple-500 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden group hover:-translate-y-1 transition-all duration-300">
                    <div className="flex justify-between items-start mb-4">
                        <div>
                            <p className="text-purple-100 text-sm font-medium mb-1">Valor Médio do Pedido</p>
                            <h3 className="text-2xl font-bold">R$ 0.00</h3>
                        </div>
                        <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center backdrop-blur-sm">
                            <ShoppingCart className="w-5 h-5 text-white" />
                        </div>
                    </div>
                    <div className="flex items-center gap-1 text-sm font-medium text-purple-100">
                        <span>↗ (+ R$ 124)</span>
                    </div>
                </div>

                {/* Card 5 - Conversão (Rosa) */}
                <div className="bg-pink-500 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden group hover:-translate-y-1 transition-all duration-300">
                    <div className="flex justify-between items-start mb-4">
                        <div>
                            <p className="text-pink-100 text-sm font-medium mb-1">Taxa de Conversão</p>
                            <h3 className="text-2xl font-bold">0.00%</h3>
                        </div>
                        <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center backdrop-blur-sm">
                            <RefreshCcw className="w-5 h-5 text-white" />
                        </div>
                    </div>
                    <div className="flex items-center gap-1 text-sm font-medium text-pink-100">
                        <span>↘ -15.82%</span>
                    </div>
                </div>
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Chart Section - 2/3 width */}
                <div className="lg:col-span-2 space-y-8">
                    <Card className="p-6 rounded-3xl shadow-sm border-gray-100">
                        <div className="flex items-center justify-between mb-8">
                            <h3 className="text-lg font-bold text-gray-900">Resumo</h3>
                            <div className="flex items-center gap-4">
                                <div className="flex items-center gap-2 text-sm">
                                    <span className="w-3 h-3 rounded-full bg-blue-500"></span>
                                    <span className="text-gray-600">Pedidos</span>
                                </div>
                                <div className="flex items-center gap-2 text-sm">
                                    <span className="w-3 h-3 rounded-full bg-green-500"></span>
                                    <span className="text-gray-600">Receita</span>
                                </div>
                                <select className="bg-gray-50 border border-gray-200 text-gray-700 text-sm rounded-lg p-2 outline-none focus:ring-2 focus:ring-blue-100">
                                    <option>Últimos 7 dias</option>
                                    <option>Últimos 30 dias</option>
                                </select>
                            </div>
                        </div>

                        <div className="h-[300px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={data} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                                    <defs>
                                        <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#10B981" stopOpacity={0.1} />
                                            <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                                    <XAxis
                                        dataKey="name"
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fill: '#9CA3AF', fontSize: 12 }}
                                        dy={10}
                                    />
                                    <YAxis
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fill: '#9CA3AF', fontSize: 12 }}
                                    />
                                    <Tooltip
                                        contentStyle={{ backgroundColor: '#fff', borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                    />
                                    <Area
                                        type="monotone"
                                        dataKey="total"
                                        stroke="#10B981"
                                        strokeWidth={3}
                                        fillOpacity={1}
                                        fill="url(#colorTotal)"
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </Card>

                    {/* Low Stock Alert */}
                    <Card className="p-6 rounded-3xl shadow-sm border-gray-100">
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-2 text-orange-500">
                                <AlertTriangle className="w-5 h-5" />
                                <h3 className="font-bold text-gray-900">Produtos com Estoque Baixo</h3>
                            </div>
                            <button className="text-sm text-blue-600 hover:text-blue-700 font-medium">Ver Todos</button>
                        </div>

                        <div className="space-y-4">
                            <div className="flex items-center gap-4 bg-gray-50 p-3 rounded-xl">
                                <div className="w-10 h-10 rounded-lg bg-white flex items-center justify-center text-xl shadow-sm">
                                    🔌
                                </div>
                                <div className="flex-1">
                                    <h4 className="text-sm font-semibold text-gray-900">Cabo V8 5A OR-C024/M</h4>
                                    <p className="text-xs text-gray-500">R$ 7,00</p>
                                </div>
                                <Badge className="bg-red-500 hover:bg-red-600 border-none">0 un.</Badge>
                            </div>
                        </div>
                    </Card>
                </div>

                {/* Right Column - Top Products */}
                <div className="space-y-8">
                    <Card className="p-6 rounded-3xl shadow-sm border-gray-100 h-full">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-lg font-bold text-gray-900">Produtos Mais Vendidos</h3>
                            <MoreHorizontal className="w-5 h-5 text-gray-400 cursor-pointer" />
                        </div>

                        <div className="space-y-6">
                            {topProducts.map((product, i) => (
                                <div key={i} className="flex items-center gap-4 group cursor-pointer">
                                    <div className="w-12 h-12 rounded-xl bg-gray-50 flex items-center justify-center text-2xl group-hover:scale-105 transition-transform">
                                        {product.image}
                                    </div>
                                    <div className="flex-1">
                                        <h4 className="text-sm font-medium text-gray-900 line-clamp-1 group-hover:text-blue-600 transition-colors">
                                            {product.name}
                                        </h4>
                                        <p className="text-xs text-gray-500">{product.sales} unidades</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-sm font-bold text-green-600">R$ {product.revenue.toFixed(2)}</p>
                                        <p className="text-[10px] text-gray-400">faturamento</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </Card>

                    {/* Stats secundarios (Receita Frete) - Opcional baseado na imagem, mas vou por */}
                    <Card className="p-6 rounded-3xl shadow-sm border-gray-100">
                        <div className="flex items-center justify-between">
                            <div>
                                <h3 className="text-lg font-bold text-gray-900">Receita de Frete</h3>
                                <p className="text-sm text-green-600 font-bold mt-1">Total: R$ 0.00</p>
                            </div>
                            <select className="bg-gray-50 border border-gray-200 text-gray-700 text-xs rounded-lg p-1 outline-none">
                                <option>7 dias</option>
                            </select>
                        </div>
                        <div className="h-20 mt-4 flex items-end gap-1">
                            {/* Mock tiny chart bars */}
                            {[40, 60, 30, 80, 50, 90, 40].map((h, i) => (
                                <div key={i} className="flex-1 bg-green-100 rounded-t-sm hover:bg-green-200 transition-colors" style={{ height: `${h}%` }}></div>
                            ))}
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    )
}
