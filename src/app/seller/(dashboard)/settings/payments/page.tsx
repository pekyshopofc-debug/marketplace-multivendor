'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import { Save, Key, Wallet, AlertTriangle } from 'lucide-react'

// Mock Store ID for MVP - In real app, comes from session/context
const STORE_ID = 'store-1'

export default function SellerPaymentSettingsPage() {
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [apiKey, setApiKey] = useState('')
    const [savedState, setSavedState] = useState({ hasKey: false, maskedKey: '' })

    useEffect(() => {
        fetchSettings()
    }, [])

    const fetchSettings = async () => {
        try {
            const res = await fetch(`/api/seller/settings/payments?storeId=${STORE_ID}`)
            if (res.ok) {
                const data = await res.json()
                setSavedState(data)
            }
        } catch (error) {
            toast.error('Erro ao carregar configurações')
        } finally {
            setLoading(false)
        }
    }

    const handleSave = async () => {
        if (!apiKey) {
            toast.error('Digite sua Chave de API')
            return
        }

        setSaving(true)
        try {
            const res = await fetch('/api/seller/settings/payments', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ storeId: STORE_ID, apiKey })
            })

            if (res.ok) {
                toast.success('Chave Asaas salva com sucesso!')
                setApiKey('')
                fetchSettings()
            } else {
                toast.error('Erro ao salvar chave')
            }
        } catch (error) {
            toast.error('Erro de conexão')
        } finally {
            setSaving(false)
        }
    }

    if (loading) return <div className="p-8">Carregando...</div>

    return (
        <div className="space-y-6 max-w-4xl mx-auto p-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Meus Pagamentos</h1>
                    <p className="text-muted-foreground">Configure sua conta Asaas para receber suas vendas diretamente.</p>
                </div>
            </div>

            {!savedState.hasKey && (
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex gap-3 text-amber-800">
                    <AlertTriangle className="w-5 h-5 flex-shrink-0" />
                    <div>
                        <p className="font-bold">Você ainda não pode receber pagamentos online!</p>
                        <p className="text-sm">Para vender com cartão ou Pix, você precisa conectar sua conta Asaas.</p>
                    </div>
                </div>
            )}

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Wallet className="w-5 h-5 text-blue-600" />
                        Conectar Conta Asaas
                    </CardTitle>
                    <CardDescription>
                        Insira sua Chave de API do Asaas (Produção).
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label>API Key (Chave de Acesso)</Label>
                        <div className="flex gap-2">
                            <Input
                                type="password"
                                value={apiKey}
                                onChange={(e) => setApiKey(e.target.value)}
                                placeholder={savedState.hasKey ? savedState.maskedKey : '$aact_...'}
                                className="font-mono"
                            />
                            <Button onClick={handleSave} disabled={saving} className="bg-blue-600 hover:bg-blue-700 min-w-[120px]">
                                <Save className="w-4 h-4 mr-2" />
                                {saving ? 'Salvando...' : 'Salvar'}
                            </Button>
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Você encontra essa chave no Painel Asaas {'>'} Minha Conta {'>'} Integração.
                        </p>
                    </div>

                    {savedState.hasKey && (
                        <div className="flex items-center gap-2 text-sm text-green-600 font-medium bg-green-50 p-2 rounded">
                            <Key className="w-4 h-4" />
                            Sua conta está conectada e pronta para receber.
                        </div>
                    )}
                </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="bg-gray-50 border-dashed">
                    <CardContent className="p-6 text-center space-y-2">
                        <div className="text-2xl font-bold">Pix</div>
                        <p className="text-xs text-gray-500">Recebimento Instantâneo</p>
                    </CardContent>
                </Card>
                <Card className="bg-gray-50 border-dashed">
                    <CardContent className="p-6 text-center space-y-2">
                        <div className="text-2xl font-bold">Cartão</div>
                        <p className="text-xs text-gray-500">Crédito à vista e parcelado</p>
                    </CardContent>
                </Card>
                <Card className="bg-gray-50 border-dashed">
                    <CardContent className="p-6 text-center space-y-2">
                        <div className="text-2xl font-bold">Boleto</div>
                        <p className="text-xs text-gray-500">Disponível no Asaas</p>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
