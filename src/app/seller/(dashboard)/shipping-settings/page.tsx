'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Switch } from '@/components/ui/switch'
import { Separator } from '@/components/ui/separator'
import { toast } from 'sonner'
import { Truck, MapPin, Box, Save, Info } from 'lucide-react'

interface ShippingSettings {
    local_delivery_active: boolean
    local_fixed_price: number // Deprecated visually but kept for compatibility
    local_base_price: number
    local_base_km: number
    local_price_per_km: number
    free_shipping_threshold: number | null
    national_delivery_active: boolean
    melhor_envio_token: string
    melhor_envio_app_name: string
    melhor_envio_email: string
    melhor_envio_sandbox: boolean
}

export default function ShippingSettingsPage() {
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [settings, setSettings] = useState<ShippingSettings>({
        local_delivery_active: false,
        local_fixed_price: 0,
        local_base_price: 0,
        local_base_km: 0,
        local_price_per_km: 0,
        free_shipping_threshold: null,
        national_delivery_active: false,
        melhor_envio_token: '',
        melhor_envio_app_name: '',
        melhor_envio_email: '',
        melhor_envio_sandbox: true
    })

    useEffect(() => {
        fetchSettings()
    }, [])

    const fetchSettings = async () => {
        try {
            const res = await fetch('/api/seller/shipping-settings')
            if (res.ok) {
                const data = await res.json()
                setSettings({
                    ...data,
                    local_delivery_active: !!data.local_delivery_active,
                    national_delivery_active: !!data.national_delivery_active,
                    melhor_envio_sandbox: !!data.melhor_envio_sandbox
                })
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
            const res = await fetch('/api/seller/shipping-settings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(settings)
            })

            if (res.ok) {
                toast.success('Configurações salvas com sucesso!')
            } else {
                toast.error('Erro ao salvar configurações')
            }
        } catch (error) {
            toast.error('Erro ao salvar')
        } finally {
            setSaving(false)
        }
    }

    if (loading) return <div className="p-8 text-center">Carregando...</div>

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Configurações de Frete</h1>
                    <p className="text-sm text-gray-500 mt-1">Gerencie como seus produtos chegam aos clientes</p>
                </div>
                <Button onClick={handleSave} disabled={saving} className="gap-2 bg-blue-600 hover:bg-blue-700">
                    <Save className="w-4 h-4" />
                    {saving ? 'Salvando...' : 'Salvar Configurações'}
                </Button>
            </div>

            <Tabs defaultValue="local" className="space-y-6">
                <TabsList className="bg-white border p-1 rounded-xl h-auto w-full justify-start">
                    <TabsTrigger value="local" className="flex-1 data-[state=active]:bg-blue-50 data-[state=active]:text-blue-600 py-3 rounded-lg gap-2">
                        <MapPin className="w-4 h-4" /> Entrega Local (Motoboy/Uber)
                    </TabsTrigger>
                    <TabsTrigger value="nacional" className="flex-1 data-[state=active]:bg-blue-50 data-[state=active]:text-blue-600 py-3 rounded-lg gap-2">
                        <Box className="w-4 h-4" /> Entrega Nacional (Correios/Transp.)
                    </TabsTrigger>
                </TabsList>

                {/* Tab: Entrega Local */}
                <TabsContent value="local">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Truck className="w-5 h-5 text-blue-600" />
                                Configuração de Entrega Local (Por KM)
                            </CardTitle>
                            <CardDescription>
                                Configure o valor base e o adicional por quilômetro para cobrir custos de Motoboy ou Uber Flash.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border">
                                <div>
                                    <h3 className="font-semibold text-gray-900">Ativar Entrega Local</h3>
                                    <p className="text-sm text-gray-500">Habilitar cálculo por distância (KM) para clientes da mesma cidade.</p>
                                </div>
                                <Switch
                                    checked={settings.local_delivery_active}
                                    onCheckedChange={(checked) => setSettings({ ...settings, local_delivery_active: checked })}
                                />
                            </div>

                            <div className={`space-y-6 transition-opacity ${settings.local_delivery_active ? 'opacity-100' : 'opacity-40 pointer-events-none'}`}>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    <div className="space-y-2">
                                        <Label>Taxa Mínima (R$)</Label>
                                        <div className="relative">
                                            <span className="absolute left-3 top-2.5 text-gray-500">R$</span>
                                            <Input
                                                type="number"
                                                step="0.01"
                                                className="pl-10"
                                                value={settings.local_base_price || ''}
                                                onChange={(e) => setSettings({ ...settings, local_base_price: Number(e.target.value) })}
                                            />
                                        </div>
                                        <p className="text-xs text-gray-500">Valor inicial da corrida.</p>
                                    </div>

                                    <div className="space-y-2">
                                        <Label>KM Incluso (Raio Base)</Label>
                                        <div className="relative">
                                            <Input
                                                type="number"
                                                step="0.1"
                                                className="pr-10"
                                                value={settings.local_base_km || ''}
                                                onChange={(e) => setSettings({ ...settings, local_base_km: Number(e.target.value) })}
                                            />
                                            <span className="absolute right-3 top-2.5 text-gray-500">KM</span>
                                        </div>
                                        <p className="text-xs text-gray-500">Distância coberta pela taxa mínima.</p>
                                    </div>

                                    <div className="space-y-2">
                                        <Label>Preço por KM Extra (R$)</Label>
                                        <div className="relative">
                                            <span className="absolute left-3 top-2.5 text-gray-500">R$</span>
                                            <Input
                                                type="number"
                                                step="0.01"
                                                className="pl-10"
                                                value={settings.local_price_per_km || ''}
                                                onChange={(e) => setSettings({ ...settings, local_price_per_km: Number(e.target.value) })}
                                            />
                                        </div>
                                        <p className="text-xs text-gray-500">Valor cobrado por KM excedente.</p>
                                    </div>
                                </div>

                                <Separator />

                                <div className="space-y-2">
                                    <Label>Frete Grátis acima de (R$)</Label>
                                    <div className="relative">
                                        <span className="absolute left-3 top-2.5 text-gray-500">R$</span>
                                        <Input
                                            type="number"
                                            step="0.01"
                                            className="pl-10"
                                            value={settings.free_shipping_threshold || ''}
                                            onChange={(e) => setSettings({ ...settings, free_shipping_threshold: e.target.value ? Number(e.target.value) : null })}
                                            placeholder="Opcional"
                                        />
                                    </div>
                                    <p className="text-xs text-gray-500">Deixe em branco para cobrar frete sempre.</p>
                                </div>

                                <div className="bg-blue-50 p-4 rounded-lg flex gap-3 text-blue-700 text-sm">
                                    <Info className="w-5 h-5 flex-shrink-0" />
                                    <div>
                                        <p className="font-semibold mb-1">Simulação:</p>
                                        <p>
                                            Se a Taxa Mínima for <strong>R$ {settings.local_base_price}</strong> até <strong>{settings.local_base_km} KM</strong> e KM Extra for <strong>R$ {settings.local_price_per_km}</strong>:
                                        </p>
                                        <ul className="list-disc ml-4 mt-1">
                                            <li>Uma entrega de {settings.local_base_km}km custará R$ {settings.local_base_price.toFixed(2)}.</li>
                                            <li>Uma entrega de {settings.local_base_km + 5}km custará R$ {(settings.local_base_price + (5 * settings.local_price_per_km)).toFixed(2)}.</li>
                                        </ul>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Tab: Entrega Nacional */}
                <TabsContent value="nacional">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Box className="w-5 h-5 text-purple-600" />
                                Integração com Melhor Envio
                            </CardTitle>
                            <CardDescription>
                                Conecte sua conta do Melhor Envio para oferecer frete calculado (Correios, Jadlog, Azul Cargo, etc).
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border">
                                <div>
                                    <h3 className="font-semibold text-gray-900">Ativar Integração Nacional</h3>
                                    <p className="text-sm text-gray-500">Permitir cálculo de frete para todo o Brasil.</p>
                                </div>
                                <Switch
                                    checked={settings.national_delivery_active}
                                    onCheckedChange={(checked) => setSettings({ ...settings, national_delivery_active: checked })}
                                />
                            </div>

                            <div className={`space-y-6 transition-opacity ${settings.national_delivery_active ? 'opacity-100' : 'opacity-40 pointer-events-none'}`}>
                                <div className="space-y-2">
                                    <Label>Token de API (Melhor Envio)</Label>
                                    <Input
                                        type="password"
                                        value={settings.melhor_envio_token || ''}
                                        onChange={(e) => setSettings({ ...settings, melhor_envio_token: e.target.value })}
                                        placeholder="Cole seu token aqui"
                                    />
                                    <p className="text-xs text-gray-500">
                                        Você pode gerar este token no painel do Melhor Envio em "Integrações".
                                    </p>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <Label>E-mail de Cadastro</Label>
                                        <Input
                                            value={settings.melhor_envio_email || ''}
                                            onChange={(e) => setSettings({ ...settings, melhor_envio_email: e.target.value })}
                                            placeholder="seu@email.com"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Nome da Aplicação (Opcional)</Label>
                                        <Input
                                            value={settings.melhor_envio_app_name || ''}
                                            onChange={(e) => setSettings({ ...settings, melhor_envio_app_name: e.target.value })}
                                            placeholder="Minha Loja App"
                                        />
                                    </div>
                                </div>

                                <div className="flex items-center justify-between pt-4 border-t">
                                    <div className="flex items-center gap-2">
                                        <Label>Modo Sandbox (Testes)</Label>
                                    </div>
                                    <Switch
                                        checked={settings.melhor_envio_sandbox}
                                        onCheckedChange={(checked) => setSettings({ ...settings, melhor_envio_sandbox: checked })}
                                    />
                                </div>
                                <p className="text-xs text-gray-500 -mt-2">
                                    Ative o modo Sandbox para testar sem cobrar fretes reais. Desative quando for para produção.
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    )
}
