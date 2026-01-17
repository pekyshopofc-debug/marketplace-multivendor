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
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-extrabold text-gray-900">Financeiro</h1>
                <p className="text-gray-500 mt-1">Relatórios de vendas, comissões e movimentações financeiras.</p>
            </div>

            <Card className="p-6">
                <h3 className="text-sm text-gray-500">Receita estimada</h3>
                <div className="text-2xl font-bold mt-2">{loading ? '—' : `R$ ${Number(revenue || 0).toFixed(2)}`}</div>
                <p className="text-sm text-gray-500 mt-2">Calculado a partir das vendas dos produtos (sales * price)</p>
            </Card>
        </div>
    )
}
