"use client"

import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'

export default function BaseItemsPage() {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-extrabold text-gray-900">Itens Base</h1>
                <p className="text-gray-500 mt-1">Gerencie itens base reutilizáveis para seu catálogo.</p>
            </div>

            <Card className="p-4">
                <Input placeholder="Buscar itens base..." />
                <div className="py-12 text-center text-gray-500">Nenhum item base cadastrado</div>
            </Card>
        </div>
    )
}
