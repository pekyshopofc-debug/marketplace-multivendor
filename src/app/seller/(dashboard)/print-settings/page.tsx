"use client"

import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

export default function PrintSettingsPage() {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-extrabold text-gray-900">Config. Impressão</h1>
                <p className="text-gray-500 mt-1">Preferências de impressão, templates e formatos.</p>
            </div>

            <Card className="p-6">
                <div className="text-gray-600">Escolha templates de recibos e layout de impressão.</div>
                <div className="mt-4"><Button>Configurar Impressão</Button></div>
            </Card>
        </div>
    )
}
