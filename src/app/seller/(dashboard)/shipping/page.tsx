"use client"

import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

export default function ShippingPage() {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-extrabold text-gray-900">Entregas</h1>
                <p className="text-gray-500 mt-1">Configurações de frete, parceiros e regras de entrega.</p>
            </div>

            <Card className="p-6">
                <div className="text-gray-600">Aqui você pode configurar métodos de envio, regiões e integrações com transportadoras.</div>
                <div className="mt-4">
                    <Button variant="outline">Adicionar Método de Entrega</Button>
                </div>
            </Card>
        </div>
    )
}
