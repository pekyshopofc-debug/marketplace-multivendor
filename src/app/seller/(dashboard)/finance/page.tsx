"use client"

import { Card } from '@/components/ui/card'
import { useEffect, useState } from 'react'

export default function FinancePage() {
    const [revenue, setRevenue] = useState<number | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true)
            try {
                const res = await fetch('/api/seller/products')
                if (res.ok) {
                    const products = await res.json()
                    // Calculate revenue from product.sales * price if available
                    const total = Array.isArray(products)
                        ? products.reduce((acc: number, p: any) => acc + ((p.sales || 0) * (p.price || 0)), 0)
                        : 0
                    setRevenue(total)
                }
            } catch (e) {
                console.error('finance fetch', e)
            } finally {
                setLoading(false)
            }
        }

        fetchData()
    }, [])

    return (
        <div className="space-y-8 max-w-[1400px] mx-auto pb-12">
            <div>
                <h1 className="text-4xl font-extrabold text-[#1a1a1a] tracking-tight">Financeiro</h1>
                <p className="text-lg text-gray-500 mt-2">Relatórios de vendas, comissões e movimentações financeiras.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <Card className="p-8 rounded-[2.5rem] bg-gradient-to-br from-[#1B3326] to-[#162a1f] text-white border-none shadow-xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform duration-500">
                        <div className="text-9xl font-serif">$</div>
                    </div>
                    <div className="relative z-10">
                        <h3 className="text-emerald-200 font-medium mb-2 uppercase tracking-wider text-xs">Receita Estimada</h3>
                        <div className="text-4xl font-extrabold mb-4">{loading ? '—' : `R$ ${Number(revenue || 0).toFixed(2)}`}</div>
                        <p className="text-sm text-emerald-100/60 leading-relaxed max-w-[80%]">
                            Calculado a partir das vendas confirmadas dos seus produtos ativos.
                        </p>
                    </div>
                </Card>

                <Card className="p-8 rounded-[2.5rem] bg-white border border-gray-100 shadow-sm md:col-span-2 flex items-center justify-center text-center">
                    <div className="max-w-md">
                        <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-6 text-3xl">
                            📊
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 mb-2">Relatórios Detalhados em Breve</h3>
                        <p className="text-gray-500">Estamos preparando gráficos avançados de fluxo de caixa e comissões para você acompanhar cada centavo.</p>
                    </div>
                </Card>
            </div>
        </div>
    )
}
