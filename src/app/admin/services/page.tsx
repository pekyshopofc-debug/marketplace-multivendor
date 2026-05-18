'use client'

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Package } from 'lucide-react'

export default function ServicesPage() {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-gray-900">Serviços</h1>
                <p className="text-gray-500 mt-1">Gerencie os serviços e add-ons disponíveis para lojistas</p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Package className="w-5 h-5 text-blue-600" />
                        Serviços Disponíveis
                    </CardTitle>
                    <CardDescription>Nenhum serviço cadastrado ainda</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="h-48 flex flex-col items-center justify-center text-center bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
                        <Package className="w-10 h-10 mb-3 text-gray-300" />
                        <p className="font-semibold text-gray-500">Nenhum serviço cadastrado</p>
                        <p className="text-sm mt-1 text-gray-400">Esta seção será ativada em breve.</p>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
