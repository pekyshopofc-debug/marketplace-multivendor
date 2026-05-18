"use client"

import { Card } from '@/components/ui/card'
import { useEffect, useState } from 'react'
import { TrendingUp, Calendar, Clock, BarChart3, Wallet } from 'lucide-react'

interface Stats {
    today: number;
    week: number;
    month: number;
    year: number;
}

export default function FinancePage() {
    const [stats, setStats] = useState<Stats | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true)
            try {
                const res = await fetch('/api/seller/finance/stats')
                if (res.ok) {
                    const data = await res.json()
                    setStats(data)
                }
            } catch (e) {
                console.error('finance fetch', e)
            } finally {
                setLoading(false)
            }
        }

        fetchData()
    }, [])

    const StatCard = ({ title, value, icon: Icon, description, gradient }: any) => (
        <Card className={`p-8 rounded-[2.5rem] bg-gradient-to-br ${gradient} text-white border-none shadow-xl relative overflow-hidden group transition-all duration-300 hover:scale-[1.02]`}>
            <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform duration-500">
                <Icon size={96} strokeWidth={1} />
            </div>
            <div className="relative z-10">
                <h3 className="text-white/70 font-medium mb-2 uppercase tracking-wider text-xs">{title}</h3>
                <div className="text-3xl font-extrabold mb-4">
                    {loading ? (
                        <div className="h-9 w-32 bg-white/20 animate-pulse rounded-lg"></div>
                    ) : (
                        `R$ ${Number(value || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`
                    )}
                </div>
                <p className="text-sm text-white/60 leading-relaxed max-w-[80%]">
                    {description}
                </p>
            </div>
        </Card>
    )

    return (
        <div className="space-y-8 max-w-[1400px] mx-auto pb-12">
            <div>
                <h1 className="text-4xl font-extrabold text-[#1a1a1a] tracking-tight flex items-center gap-3">
                    <Wallet className="text-emerald-600" size={36} />
                    Financeiro
                </h1>
                <p className="text-lg text-gray-500 mt-2">Visão geral do seu desempenho em vendas por período.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="Hoje"
                    value={stats?.today}
                    icon={Clock}
                    description="Vendas processadas desde a meia-noite."
                    gradient="from-[#1B3326] to-[#162a1f]"
                />
                <StatCard
                    title="Esta Semana"
                    value={stats?.week}
                    icon={Calendar}
                    description="Acumulado nos últimos 7 dias."
                    gradient="from-blue-900 to-blue-950"
                />
                <StatCard
                    title="Este Mês"
                    value={stats?.month}
                    icon={TrendingUp}
                    description="Desempenho total do mês vigente."
                    gradient="from-emerald-800 to-emerald-900"
                />
                <StatCard
                    title="Este Ano"
                    value={stats?.year}
                    icon={BarChart3}
                    description="Consolidado anual de vendas."
                    gradient="from-slate-800 to-slate-900"
                />
            </div>

            <Card className="p-8 rounded-[2.5rem] bg-white border border-gray-100 shadow-sm flex items-center justify-center text-center">
                <div className="max-w-md">
                    <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-6 text-3xl">
                        📈
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">Mais relatórios em breve</h3>
                    <p className="text-gray-500">Estamos trabalhando em gráficos interativos e detalhamento por produto para ajudar você a crescer.</p>
                </div>
            </Card>
        </div>
    )
}
