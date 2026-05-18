"use client"

import { Card } from '@/components/ui/card'

export default function LegalSettingsPage() {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-extrabold text-gray-900">Config. Legais</h1>
                <p className="text-gray-500 mt-1">Políticas, termos e documentos legais da loja.</p>
            </div>

            <Card className="p-6">
                <div className="text-gray-600">Insira política de privacidade, termos de uso e trocas.</div>
            </Card>
        </div>
    )
}
