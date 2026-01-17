"use client"

import { Card } from '@/components/ui/card'
import { useEffect, useState } from 'react'

export default function StatsPage() {
    const [productsCount, setProductsCount] = useState<number | null>(null)
    const [employeesCount, setEmployeesCount] = useState<number | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true)
            try {
                const pRes = await fetch('/api/seller/products')
                if (pRes.ok) {
                    const pJson = await pRes.json()
                    setProductsCount(Array.isArray(pJson) ? pJson.length : 0)
                }

                const eRes = await fetch('/api/seller/employees')
                if (eRes.ok) {
                    const eJson = await eRes.json()
                    setEmployeesCount(Array.isArray(eJson) ? eJson.length : 0)
                }
            } catch (e) {
                console.error('stats fetch', e)
            } finally {
                setLoading(false)
            }
        }

        fetchData()
    }, [])

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-extrabold text-gray-900">Estatísticas</h1>
                <p className="text-gray-500 mt-1">Visão geral de métricas: conversão, tráfego e vendas.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="p-6">
                    <h3 className="text-sm text-gray-500">Produtos</h3>
                    <div className="text-2xl font-bold mt-2">{loading ? '—' : productsCount}</div>
                </Card>

                <Card className="p-6">
                    <h3 className="text-sm text-gray-500">Funcionários</h3>
                    <div className="text-2xl font-bold mt-2">{loading ? '—' : employeesCount}</div>
                </Card>

                <Card className="p-6">
                    <h3 className="text-sm text-gray-500">Pedidos (últimas ações)</h3>
                    <div className="text-2xl font-bold mt-2">—</div>
                </Card>
            </div>
        </div>
    )
}
