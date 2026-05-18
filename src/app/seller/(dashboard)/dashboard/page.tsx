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
    AlertTriangle,
    ArrowUpRight,
    ArrowDownRight,
    Sparkles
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
    { name: 'Microfone de Capacete B08', sales: 124, revenue: 1540.00, image: '🎧' },
    { name: 'Garrafa BeerPint 600ml', sales: 98, revenue: 890.00, image: '🏺' },
    { name: 'Copo 1200ml Tampa Branca', sales: 85, revenue: 765.00, image: '🥤' },
    { name: 'Caixa de Ferramentas EL-1709', sales: 54, revenue: 1200.00, image: '🧰' },
    { name: 'Parafusadeira sem Fio 21V', sales: 32, revenue: 980.00, image: '🔩' },
]

export default function SellerDashboard() {
    const [userName, setUserName] = useState<string>('Lojista')
    const [subscriptionStatus, setSubscriptionStatus] = useState<string | null>(null)

    useEffect(() => {
        fetch('/api/auth/me')
            .then(res => res.json())
            .then(data => {
                if (data.user?.full_name) {
                    const firstName = data.user.full_name.split(' ')[0]
                    setUserName(firstName)
                }
            })
            .catch(console.error)

        fetch('/api/seller/subscription')
            .then(res => res.json())
            .then(data => {
                if (data.subscription?.status) {
                    setSubscriptionStatus(data.subscription.status)
                }
            })
            .catch(console.error)
    }, [])

    return (
        <div className="space-y-8 max-w-[1400px] mx-auto pb-12">
            {/* Header Texto */}
            <div className="flex flex-col gap-2">
                <h1 className="text-4xl font-extrabold text-[#1a1a1a] tracking-tight">Olá, {userName}!</h1>
                <p className="text-lg text-gray-500">Aqui está o que está acontecendo com sua loja hoje.</p>
            </div>

            {/* Top Cards Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">

                {/* Card 1 - Receita */}
                <div className="bg-white rounded-[2rem] p-6 shadow-sm border border-gray-100 hover:shadow-md transition-all duration-300 group">
                    <div className="flex justify-between items-start mb-4">
                        <div className="w-12 h-12 bg-orange-50 rounded-2xl flex items-center justify-center group-hover:bg-orange-100 transition-colors">
                            <DollarSign className="w-6 h-6 text-orange-600" />
                        </div>
                        <span className="flex items-center text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">
                            <ArrowUpRight className="w-3 h-3 mr-1" /> 15.9%
                        </span>
                    </div>
                    <div>
                        <p className="text-gray-500 text-sm font-medium mb-1">Receita Total</p>
                        <h3 className="text-2xl font-extrabold text-gray-900">R$ 12.4k</h3>
                    </div>
                </div>

                {/* Card 2 - Clientes */}
                <div className="bg-white rounded-[2rem] p-6 shadow-sm border border-gray-100 hover:shadow-md transition-all duration-300 group">
                    <div className="flex justify-between items-start mb-4">
                        <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center group-hover:bg-emerald-100 transition-colors">
                            <Users className="w-6 h-6 text-emerald-600" />
                        </div>
                        <span className="flex items-center text-xs font-bold text-red-500 bg-red-50 px-2 py-1 rounded-full">
                            <ArrowDownRight className="w-3 h-3 mr-1" /> 2.4%
                        </span>
                    </div>
                    <div>
                        <p className="text-gray-500 text-sm font-medium mb-1">Novos Clientes</p>
                        <h3 className="text-2xl font-extrabold text-gray-900">84</h3>
                    </div>
                </div>

                {/* Card 3 - Recompra */}
                <div className="bg-white rounded-[2rem] p-6 shadow-sm border border-gray-100 hover:shadow-md transition-all duration-300 group">
                    <div className="flex justify-between items-start mb-4">
                        <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center group-hover:bg-blue-100 transition-colors">
                            <TrendingUp className="w-6 h-6 text-blue-600" />
                        </div>
                        <span className="flex items-center text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">
                            <ArrowUpRight className="w-3 h-3 mr-1" /> 4.2%
                        </span>
                    </div>
                    <div>
                        <p className="text-gray-500 text-sm font-medium mb-1">Taxa de Recompra</p>
                        <h3 className="text-2xl font-extrabold text-gray-900">42%</h3>
                    </div>
                </div>

                {/* Card 4 - Ticket Médio */}
                <div className="bg-white rounded-[2rem] p-6 shadow-sm border border-gray-100 hover:shadow-md transition-all duration-300 group">
                    <div className="flex justify-between items-start mb-4">
                        <div className="w-12 h-12 bg-purple-50 rounded-2xl flex items-center justify-center group-hover:bg-purple-100 transition-colors">
                            <ShoppingCart className="w-6 h-6 text-purple-600" />
                        </div>
                        <span className="flex items-center text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">
                            <ArrowUpRight className="w-3 h-3 mr-1" /> R$ 12
                        </span>
                    </div>
                    <div>
                        <p className="text-gray-500 text-sm font-medium mb-1">Ticket Médio</p>
                        <h3 className="text-2xl font-extrabold text-gray-900">R$ 145</h3>
                    </div>
                </div>

                {/* Card 5 - Conversão */}
                <div className="bg-white rounded-[2rem] p-6 shadow-sm border border-gray-100 hover:shadow-md transition-all duration-300 group">
                    <div className="flex justify-between items-start mb-4">
                        <div className="w-12 h-12 bg-pink-50 rounded-2xl flex items-center justify-center group-hover:bg-pink-100 transition-colors">
                            <RefreshCcw className="w-6 h-6 text-pink-600" />
                        </div>
                        <span className="flex items-center text-xs font-bold text-red-500 bg-red-50 px-2 py-1 rounded-full">
                            <ArrowDownRight className="w-3 h-3 mr-1" /> 1.2%
                        </span>
                    </div>
                    <div>
                        <p className="text-gray-500 text-sm font-medium mb-1">Conversão</p>
                        <h3 className="text-2xl font-extrabold text-gray-900">3.2%</h3>
                    </div>
                </div>
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Chart Section - 2/3 width */}
                <div className="lg:col-span-2 space-y-8">
                    <Card className="p-8 rounded-[2.5rem] shadow-sm border-gray-100 bg-white">
                        <div className="flex items-center justify-between mb-8">
                            <h3 className="text-xl font-bold text-gray-900">Resumo de Vendas</h3>
                            <div className="flex items-center gap-4">
                                <div className="flex items-center gap-2 text-sm">
                                    <span className="w-3 h-3 rounded-full bg-emerald-500"></span>
                                    <span className="text-gray-600 font-medium">Receita</span>
                                </div>
                                <div className="flex items-center gap-2 text-sm">
                                    <span className="w-3 h-3 rounded-full bg-blue-500"></span>
                                    <span className="text-gray-600 font-medium">Pedidos</span>
                                </div>
                                <select className="bg-gray-50 border-none text-gray-900 text-sm font-semibold rounded-xl px-4 py-2 outline-none focus:ring-2 focus:ring-emerald-100 cursor-pointer hover:bg-gray-100 transition-colors">
                                    <option>Últimos 7 dias</option>
                                    <option>Últimos 30 dias</option>
                                </select>
                            </div>
                        </div>

                        <div className="h-[350px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={data} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                                    <defs>
                                        <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#10B981" stopOpacity={0.1} />
                                            <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F3F4F6" />
                                    <XAxis
                                        dataKey="name"
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fill: '#9CA3AF', fontSize: 12, fontWeight: 500 }}
                                        dy={15}
                                    />
                                    <YAxis
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fill: '#9CA3AF', fontSize: 12, fontWeight: 500 }}
                                    />
                                    <Tooltip
                                        contentStyle={{ backgroundColor: '#fff', borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', padding: '12px' }}
                                        itemStyle={{ color: '#111827', fontWeight: 600 }}
                                    />
                                    <Area
                                        type="monotone"
                                        dataKey="total"
                                        stroke="#10B981"
                                        strokeWidth={4}
                                        fillOpacity={1}
                                        fill="url(#colorTotal)"
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </Card>

                    {/* Low Stock Alert */}
                    <Card className="p-8 rounded-[2.5rem] shadow-sm border-gray-100 bg-white">
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center">
                                    <AlertTriangle className="w-5 h-5 text-red-500" />
                                </div>
                                <h3 className="text-xl font-bold text-gray-900">Estoque Crítico</h3>
                            </div>
                            <button className="text-sm text-emerald-600 hover:text-emerald-700 font-bold hover:underline">Ver Todos</button>
                        </div>

                        <div className="space-y-4">
                            <div className="flex items-center gap-4 bg-gray-50/50 p-4 rounded-2xl border border-gray-100 hover:border-gray-200 transition-colors">
                                <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center text-2xl shadow-sm border border-gray-50">
                                    🔌
                                </div>
                                <div className="flex-1">
                                    <h4 className="text-base font-bold text-gray-900">Cabo V8 5A OR-C024/M</h4>
                                    <p className="text-sm text-gray-500">SKU: CB-001</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-sm font-semibold text-gray-900">R$ 7,00</p>
                                    <Badge className="bg-red-100 text-red-700 hover:bg-red-200 border-none px-3 py-1 rounded-lg mt-1">0 un.</Badge>
                                </div>
                            </div>
                        </div>
                    </Card>
                </div>

                {/* Right Column - Top Products */}
                <div className="space-y-8">
                    <Card className="p-8 rounded-[2.5rem] shadow-lg border-none bg-[#1B3326] text-white overflow-hidden relative">
                        <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none">
                            <ShoppingCart className="w-64 h-64" />
                        </div>
                        <div className="flex items-center justify-between mb-8 relative z-10">
                            <h3 className="text-xl font-bold">Top Produtos</h3>
                            <button className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors">
                                <MoreHorizontal className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="space-y-6 relative z-10">
                            {topProducts.map((product, i) => (
                                <div key={i} className="flex items-center gap-4 group cursor-pointer hover:bg-white/5 p-2 rounded-xl transition-all -mx-2">
                                    <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center text-2xl group-hover:bg-white/20 transition-colors text-white">
                                        {product.image}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h4 className="text-sm font-semibold text-white truncate">
                                            {product.name}
                                        </h4>
                                        <p className="text-xs text-emerald-200/70">{product.sales} vendas</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-sm font-bold text-emerald-400">R$ {product.revenue.toFixed(2)}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="mt-8 pt-6 border-t border-white/10 relative z-10">
                            <button className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-white font-bold transition-colors shadow-lg shadow-emerald-900/20">
                                Ver Relatório Completo
                            </button>
                        </div>
                    </Card>

                    {/* Status Card */}
                    <Card className="p-6 rounded-[2.5rem] shadow-sm border border-gray-100 bg-white">
                        <div className="flex items-center justify-between">
                            <h3 className="font-bold text-gray-900">Status da Loja</h3>
                            <div className="flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                                <span className="text-xs font-bold text-green-600">ONLINE</span>
                            </div>
                        </div>
                        <p className="text-sm text-gray-500 mt-2">Sua loja está visível para clientes.</p>

                        {subscriptionStatus === 'trial' && (
                            <div className="mt-4 flex items-center gap-3 bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3">
                                <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
                                <div>
                                    <p className="text-xs font-bold text-amber-700">Período de Teste Gratuito</p>
                                    <p className="text-xs text-amber-600 mt-0.5">Aproveite todos os recursos sem custo.</p>
                                </div>
                            </div>
                        )}
                    </Card>
                </div>
            </div>
        </div>
    )
}
