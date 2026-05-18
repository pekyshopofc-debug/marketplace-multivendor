'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { toast } from 'sonner'
import { Save, Lock, AlertCircle, Wallet } from 'lucide-react'

export default function PaymentSettingsPage() {
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [settings, setSettings] = useState({
        asaas_api_key: '',
        asaas_mode: 'sandbox',
        asaas_webhook_secret: '',
        marketplace_commission: 10
    })

    useEffect(() => {
        fetchSettings()
    }, [])

    const fetchSettings = async () => {
        try {
            const res = await fetch('/api/admin/marketplace/payments')
            if (res.ok) {
                const data = await res.json()
                setSettings(data)
            }
        } catch (error) {
            toast.error('Erro ao carregar configurações')
        } finally {
            setLoading(false)
        }
    }

    const handleSave = async () => {
        setSaving(true)
        try {
            const res = await fetch('/api/admin/marketplace/payments', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(settings)
            })

            if (res.ok) {
                toast.success('Configurações de pagamento salvas!')
            } else {
                toast.error('Erro ao salvar')
            }
        } catch (error) {
            toast.error('Erro de conexão')
        } finally {
            setSaving(false)
        }
    }

    if (loading) return <div className="p-8">Carregando...</div>

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Configuração de Pagamentos (Asaas)</h1>
                    <p className="text-muted-foreground">Gerencie a integração com o gateway de pagamento e splits.</p>
                </div>
                <Button onClick={handleSave} disabled={saving} className="bg-blue-600 hover:bg-blue-700">
                    <Save className="w-4 h-4 mr-2" />
                    {saving ? 'Salvando...' : 'Salvar Alterações'}
                </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Lock className="w-5 h-5 text-blue-500" />
                            Credenciais da API
                        </CardTitle>
                        <CardDescription>
                            Configure suas chaves de acesso do Asaas.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border">
                            <div className="space-y-0.5">
                                <Label>Modo de Produção</Label>
                                <p className="text-xs text-muted-foreground">
                                    Desative para usar o ambiente de testes (Sandbox).
                                </p>
                            </div>
                            <Switch
                                checked={settings.asaas_mode === 'production'}
                                onCheckedChange={(checked) => setSettings({ ...settings, asaas_mode: checked ? 'production' : 'sandbox' })}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label>Chave de API (API Key)</Label>
                            <Input
                                type="password"
                                value={settings.asaas_api_key}
                                onChange={(e) => setSettings({ ...settings, asaas_api_key: e.target.value })}
                                placeholder={settings.asaas_mode === 'production' ? '$aact_...' : 'sandbox_...'}
                            />
                            <p className="text-xs text-muted-foreground">Disponível em Minha Conta {'>'} Integração.</p>
                        </div>

                        <div className="space-y-2">
                            <Label>Segredo do Webhook (Opcional)</Label>
                            <Input
                                type="text"
                                value={settings.asaas_webhook_secret}
                                onChange={(e) => setSettings({ ...settings, asaas_webhook_secret: e.target.value })}
                            />
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Wallet className="w-5 h-5 text-green-600" />
                            Comissões e Splits
                        </CardTitle>
                        <CardDescription>
                            Defina como o dinheiro será dividido.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex gap-3 text-amber-800 text-sm">
                            <AlertCircle className="w-5 h-5 flex-shrink-0" />
                            <div>
                                <p className="font-bold">Como funciona o Split?</p>
                                <p>O Asaas cobra o cliente e divide o valor automaticamente:</p>
                                <ul className="list-disc ml-4 mt-1">
                                    <li>Sua Conta Mestre recebe a Comissão.</li>
                                    <li>A Conta do Lojista recebe o restante (Valor - Comissão).</li>
                                </ul>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label>Taxa de Comissão Padrão (%)</Label>
                            <div className="relative">
                                <Input
                                    type="number"
                                    value={settings.marketplace_commission}
                                    onChange={(e) => setSettings({ ...settings, marketplace_commission: Number(e.target.value) })}
                                    className="pr-8"
                                />
                                <span className="absolute right-3 top-2.5 text-gray-500">%</span>
                            </div>
                            <p className="text-xs text-muted-foreground">Essa porcentagem será descontada de cada venda dos lojistas.</p>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
