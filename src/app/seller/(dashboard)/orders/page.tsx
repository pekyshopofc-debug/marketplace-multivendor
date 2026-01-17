"use client"

import { useEffect, useState } from 'react'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

export default function OrdersPage() {
    const [query, setQuery] = useState('')
    const [orders, setOrders] = useState<any[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const res = await fetch('/api/seller/orders')
                if (res.ok) {
                    const data = await res.json()
                    setOrders(data)
                }
            } catch (e) {
                console.error('fetch orders', e)
            } finally {
                setLoading(false)
            }
        }
        fetchOrders()
    }, [])

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-extrabold text-gray-900">Pedidos</h1>
                    <p className="text-gray-500 mt-1">Gerencie todos os pedidos da sua loja</p>
                </div>

                <div className="flex items-center gap-3">
                    <Button variant="outline">Imprimir Relatório</Button>
                    <Button>Auto-Imprimir</Button>
                </div>
            </div>

            <Card className="p-4">
                <div className="flex gap-4 items-center">
                    <Input placeholder="Buscar por cliente, telefone ou ID..." value={query} onChange={e => setQuery(e.target.value)} />
                    <div className="flex gap-2">
                        <Input placeholder="Início" />
                        <Input placeholder="Fim" />
                    </div>
                </div>
            </Card>

            <Card className="p-6">
                {loading ? (
                    <p>Carregando...</p>
                ) : (
                    <div>
                        <h3 className="font-semibold text-gray-900 mb-4">Lista de Pedidos</h3>
                        {orders.length === 0 ? (
                            <div className="py-12 text-center text-gray-500">Nenhum pedido encontrado</div>
                        ) : (
                            <div className="space-y-4">
                                {orders.map(o => (
                                    <div key={o.id} className="p-4 bg-white rounded-lg shadow-sm border flex items-center justify-between">
                                        <div>
                                            <div className="font-medium">Pedido #{o.id}</div>
                                            <div className="text-sm text-gray-500">{o.customer_name || o.customer}</div>
                                        </div>
                                        <div className="text-right">
                                            <div className="font-bold">R$ {o.total?.toFixed?.(2) ?? '0.00'}</div>
                                            <div className="text-sm text-gray-500">{o.status}</div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </Card>
        </div>
    )
}
