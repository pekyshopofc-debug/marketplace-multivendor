'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Switch } from '@/components/ui/switch'
import { Separator } from '@/components/ui/separator'
import { toast } from 'sonner'
import { Truck, MapPin, Box, Save, Info, Package, ArrowRight } from 'lucide-react'

interface ShippingSettings {
    local_delivery_active: boolean
    local_fixed_price: number // Deprecated visually but kept for compatibility
    local_base_price: number
    local_base_km: number
    local_price_per_km: number
    max_delivery_radius?: number
    local_free_shipping_threshold: number | null
    local_free_shipping_active: boolean
    national_free_shipping_threshold: number | null
    national_free_shipping_active: boolean
    free_shipping_threshold: number | null // Keep for legacy
    national_delivery_active: boolean
    combine_delivery_active: boolean // New Option
    melhor_envio_token: string
    melhor_envio_app_name: string
    melhor_envio_email: string
    melhor_envio_sandbox: boolean
}

export default function ShippingPage() {
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [settings, setSettings] = useState<ShippingSettings>({
        local_delivery_active: false,
        local_fixed_price: 0,
        local_base_price: 0,
        local_base_km: 0,
        local_price_per_km: 0,
        max_delivery_radius: 50,
        local_free_shipping_threshold: null,
        local_free_shipping_active: false,
        national_free_shipping_threshold: null,
        national_free_shipping_active: false,
        free_shipping_threshold: null,
        national_delivery_active: false,
        combine_delivery_active: false,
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
                    combine_delivery_active: !!data.combine_delivery_active,
                    local_free_shipping_active: !!data.local_free_shipping_active,
                    national_free_shipping_active: !!data.national_free_shipping_active,
                    melhor_envio_sandbox: !!data.melhor_envio_sandbox,
                    // Ensure threshold fields are present (fallback to old threshold if new ones are empty, optional)
                    local_free_shipping_threshold: data.local_free_shipping_threshold || data.free_shipping_threshold || null,
                    national_free_shipping_threshold: data.national_free_shipping_threshold || null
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
                const data = await res.json().catch(() => ({}))
                toast.error(`Erro: ${data.details || data.error || 'Falha ao salvar'}`)
            }
        } catch (error) {
            toast.error('Erro de conexão ao salvar')
        } finally {
            setSaving(false)
        }
    }

    if (loading) return (
        <div className="flex items-center justify-center min-h-[60vh] text-gray-400 animate-pulse">
            <Truck className="w-8 h-8 mr-2" /> Carregando...
        </div>
    )

    return (
        <div className="space-y-8 max-w-[1400px] mx-auto pb-12">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-4xl font-extrabold text-[#1a1a1a] tracking-tight">Entregas</h1>
                    <p className="text-lg text-gray-500 mt-2">Gerencie a logística e o alcance dos seus produtos</p>
                </div>
                <Button
                    onClick={handleSave}
                    disabled={saving}
                    className="h-12 px-8 rounded-2xl bg-[#57BCA5] hover:bg-[#4aa892] text-white shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5 font-bold"
                >
                    {saving ? 'Salvando...' : 'Salvar Alterações'}
                </Button>
            </div>

            <Tabs defaultValue="local" className="space-y-8">
                <TabsList className="bg-transparent p-0 gap-4 flex-wrap justify-start h-auto w-full">
                    <TabsTrigger
                        value="local"
                        className="flex-1 max-w-[200px] bg-white data-[state=active]:bg-[#1a1a1a] data-[state=active]:text-white text-gray-500 py-4 rounded-2xl shadow-sm border border-gray-100 transition-all data-[state=active]:scale-105 data-[state=active]:shadow-lg gap-2"
                    >
                        <MapPin className="w-5 h-5" /> Entrega Local
                    </TabsTrigger>
                    <TabsTrigger
                        value="nacional"
                        className="flex-1 max-w-[200px] bg-white data-[state=active]:bg-[#1a1a1a] data-[state=active]:text-white text-gray-500 py-4 rounded-2xl shadow-sm border border-gray-100 transition-all data-[state=active]:scale-105 data-[state=active]:shadow-lg gap-2"
                    >
                        <Truck className="w-5 h-5" /> Entrega Nacional
                    </TabsTrigger>
                    <TabsTrigger
                        value="outras"
                        className="flex-1 max-w-[200px] bg-white data-[state=active]:bg-[#1a1a1a] data-[state=active]:text-white text-gray-500 py-4 rounded-2xl shadow-sm border border-gray-100 transition-all data-[state=active]:scale-105 data-[state=active]:shadow-lg gap-2"
                    >
                        <Package className="w-5 h-5" /> Outras Opções
                    </TabsTrigger>
                </TabsList>

                {/* Tab: Entrega Local */}
                <TabsContent value="local">
                    <Card className="border-none shadow-xl bg-white/50 backdrop-blur rounded-[2.5rem] overflow-hidden">
                        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-8 md:p-10 border-b border-blue-100/50">
                            <div className="flex items-start gap-4">
                                <div className="p-4 bg-white rounded-2xl shadow-sm text-blue-600">
                                    <MapPin className="w-8 h-8" />
                                </div>
                                <div className="space-y-1">
                                    <h2 className="text-2xl font-bold text-blue-900">Entrega Local (Raio X)</h2>
                                    <p className="text-blue-700/80 max-w-2xl text-lg">
                                        Configure entregas rápidas via Motoboy ou motorista próprio para clientes na sua cidade ou região próxima.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <CardContent className="p-8 md:p-10 space-y-10 bg-white">
                            {/* Activation Toggle */}
                            <div className="flex items-center justify-between p-6 bg-gray-50 rounded-[1.5rem] border border-gray-100">
                                <div className="space-y-1">
                                    <h3 className="font-bold text-lg text-gray-900">Ativar Entrega Local</h3>
                                    <p className="text-gray-500">Habilitar cálculo automático baseado na distância (Google Maps)</p>
                                </div>
                                <Switch
                                    checked={settings.local_delivery_active}
                                    onCheckedChange={(checked) => setSettings({ ...settings, local_delivery_active: checked })}
                                    className="data-[state=checked]:bg-[#57BCA5] scale-125"
                                />
                            </div>

                            <div className={`space-y-10 transition-all duration-500 ${settings.local_delivery_active ? 'opacity-100 translate-y-0' : 'opacity-40 translate-y-2 pointer-events-none grayscale'}`}>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                                    <div className="space-y-3">
                                        <Label className="text-base font-semibold text-gray-700 pl-1">Taxa Mínima</Label>
                                        <div className="relative group">
                                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-medium group-focus-within:text-[#57BCA5] transition-colors">R$</span>
                                            <Input
                                                type="number"
                                                step="0.01"
                                                className="pl-12 h-14 rounded-2xl bg-gray-50 border-gray-200 focus:bg-white focus:border-[#57BCA5] focus:ring-4 focus:ring-[#57BCA5]/10 transition-all text-lg font-medium shadow-sm"
                                                value={settings.local_base_price || ''}
                                                onChange={(e) => setSettings({ ...settings, local_base_price: Number(e.target.value) })}
                                                placeholder="0.00"
                                            />
                                        </div>
                                        <p className="text-sm text-gray-500 pl-1">Valor fixo de partida da entrega</p>
                                    </div>

                                    <div className="space-y-3">
                                        <Label className="text-base font-semibold text-gray-700 pl-1">Raio Base</Label>
                                        <div className="relative group">
                                            <Input
                                                type="number"
                                                step="0.1"
                                                className="pr-12 h-14 rounded-2xl bg-gray-50 border-gray-200 focus:bg-white focus:border-[#57BCA5] focus:ring-4 focus:ring-[#57BCA5]/10 transition-all text-lg font-medium shadow-sm"
                                                value={settings.local_base_km || ''}
                                                onChange={(e) => setSettings({ ...settings, local_base_km: Number(e.target.value) })}
                                                placeholder="0"
                                            />
                                            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 font-medium group-focus-within:text-[#57BCA5] transition-colors">KM</span>
                                        </div>
                                        <p className="text-sm text-gray-500 pl-1">Distância inclusa na taxa mínima</p>
                                    </div>

                                    <div className="space-y-3">
                                        <Label className="text-base font-semibold text-gray-700 pl-1">Preço por KM Extra</Label>
                                        <div className="relative group">
                                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-medium group-focus-within:text-[#57BCA5] transition-colors">R$</span>
                                            <Input
                                                type="number"
                                                step="0.01"
                                                className="pl-12 h-14 rounded-2xl bg-gray-50 border-gray-200 focus:bg-white focus:border-[#57BCA5] focus:ring-4 focus:ring-[#57BCA5]/10 transition-all text-lg font-medium shadow-sm"
                                                value={settings.local_price_per_km || ''}
                                                onChange={(e) => setSettings({ ...settings, local_price_per_km: Number(e.target.value) })}
                                                placeholder="0.00"
                                            />
                                        </div>
                                        <p className="text-sm text-gray-500 pl-1">Valor somado a cada novo KM</p>
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <Label className="text-base font-semibold text-gray-700 pl-1">Raio Máximo de Entrega (km)</Label>
                                    <div className="relative group max-w-md">
                                        <Input
                                            type="number"
                                            step="1"
                                            className="pr-12 h-14 rounded-2xl bg-gray-50 border-gray-200 focus:bg-white focus:border-[#57BCA5] focus:ring-4 focus:ring-[#57BCA5]/10 transition-all text-lg font-medium shadow-sm"
                                            value={settings.max_delivery_radius || ''}
                                            onChange={(e) => setSettings({ ...settings, max_delivery_radius: Number(e.target.value) })}
                                            placeholder="Ex: 35"
                                        />
                                        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 font-medium group-focus-within:text-[#57BCA5] transition-colors">KM</span>
                                    </div>
                                    <p className="text-sm text-gray-500 pl-1">Distância máxima que seu motoboy atende. Acima disso, a opção não aparecerá.</p>
                                </div>

                                <div className="p-6 bg-green-50 rounded-[1.5rem] border border-green-100 space-y-4">
                                    <div className="flex items-center justify-between">
                                        <div className="space-y-1">
                                            <Label className="text-base font-bold text-green-800">Frete Grátis Local</Label>
                                            <p className="text-sm text-green-700/80">Oferecer entrega gratuita para pedidos acima de um valor.</p>
                                        </div>
                                        <Switch
                                            checked={settings.local_free_shipping_active}
                                            onCheckedChange={(checked) => setSettings({ ...settings, local_free_shipping_active: checked })}
                                            className="data-[state=checked]:bg-green-600"
                                        />
                                    </div>

                                    {settings.local_free_shipping_active && (
                                        <div className="pt-2 animate-in slide-in-from-top-2 fade-in duration-300">
                                            <Label className="text-sm font-semibold text-green-700 pl-1 mb-2 block">Valor Mínimo do Pedido</Label>
                                            <div className="relative group max-w-md">
                                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-green-600 font-medium group-focus-within:text-green-700 transition-colors">R$</span>
                                                <Input
                                                    type="number"
                                                    step="0.01"
                                                    className="pl-12 h-14 rounded-2xl bg-white border-green-200 focus:bg-white focus:border-green-500 focus:ring-4 focus:ring-green-500/10 transition-all text-lg font-medium shadow-sm text-green-900"
                                                    value={settings.local_free_shipping_threshold || ''}
                                                    onChange={(e) => setSettings({ ...settings, local_free_shipping_threshold: Number(e.target.value) })}
                                                    placeholder="Ex: 100.00"
                                                />
                                            </div>
                                        </div>
                                    )}
                                </div>


                                <Separator className="bg-gray-100" />

                                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-8 rounded-[2rem] border border-blue-100 relative overflow-hidden">
                                    <div className="absolute top-0 right-0 p-8 opacity-10">
                                        <Truck className="w-32 h-32 text-blue-600" />
                                    </div>
                                    <div className="relative z-10 flex gap-6">
                                        <div className="hidden md:flex bg-white w-12 h-12 rounded-full items-center justify-center text-blue-600 shadow-sm flex-shrink-0">
                                            <Info className="w-6 h-6" />
                                        </div>
                                        <div className="space-y-3">
                                            <h4 className="text-xl font-bold text-blue-900">Como funciona o cálculo?</h4>
                                            <p className="text-blue-800/80 leading-relaxed max-w-2xl">
                                                O sistema calcula a distância entre sua loja e o cliente. Se for até <strong>{settings.local_base_km || 0} km</strong>, cobra <strong>R$ {settings.local_base_price?.toFixed(2) || '0.00'}</strong>.
                                                <br />
                                                Se passar disso, cobraremos a taxa mínima + <strong>R$ {settings.local_price_per_km?.toFixed(2) || '0.00'}</strong> por cada quilômetro adicional.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Tab: Entrega Nacional */}
                <TabsContent value="nacional">
                    <Card className="border-none shadow-xl bg-white/50 backdrop-blur rounded-[2.5rem] overflow-hidden">
                        <div className="bg-gradient-to-r from-purple-50 to-fuchsia-50 p-8 md:p-10 border-b border-purple-100/50">
                            <div className="flex items-start gap-4">
                                <div className="p-4 bg-white rounded-2xl shadow-sm text-purple-600">
                                    <Box className="w-8 h-8" />
                                </div>
                                <div className="space-y-1">
                                    <h2 className="text-2xl font-bold text-purple-900">Integração Melhor Envio</h2>
                                    <p className="text-purple-700/80 max-w-2xl text-lg">
                                        Conecte-se com Correios, Jadlog, Azul Cargo e Latam Cargo para enviar seus produtos para todo o Brasil.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <CardContent className="p-8 md:p-10 space-y-10 bg-white">
                            {/* Activation Toggle */}
                            <div className="flex items-center justify-between p-6 bg-gray-50 rounded-[1.5rem] border border-gray-100">
                                <div className="space-y-1">
                                    <h3 className="font-bold text-lg text-gray-900">Ativar Integração Nacional</h3>
                                    <p className="text-gray-500">Permitir envios via transportadoras parceiras</p>
                                </div>
                                <Switch
                                    checked={settings.national_delivery_active}
                                    onCheckedChange={(checked) => setSettings({ ...settings, national_delivery_active: checked })}
                                    className="data-[state=checked]:bg-[#57BCA5] scale-125"
                                />
                            </div>

                            <div className={`space-y-8 transition-all duration-500 ${settings.national_delivery_active ? 'opacity-100 translate-y-0' : 'opacity-40 translate-y-2 pointer-events-none grayscale'}`}>
                                <div className="space-y-3">
                                    <Label className="text-base font-semibold text-gray-700 pl-1">Token de Integração</Label>
                                    <div className="relative group">
                                        <Input
                                            type="password"
                                            className="pr-4 pl-4 h-14 rounded-2xl bg-gray-50 border-gray-200 focus:bg-white focus:border-[#57BCA5] focus:ring-4 focus:ring-[#57BCA5]/10 transition-all text-lg font-medium shadow-sm font-mono"
                                            value={settings.melhor_envio_token || ''}
                                            onChange={(e) => setSettings({ ...settings, melhor_envio_token: e.target.value })}
                                            placeholder="eyJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiJ9..."
                                        />
                                    </div>
                                    <p className="text-sm text-gray-500 pl-1 flex items-center gap-1">
                                        Gerado no painel do Melhor Envio em <span className="font-mono bg-gray-100 px-1 rounded text-xs">Integrações API</span>
                                    </p>
                                </div>

                                <div className="p-6 bg-green-50/50 rounded-[1.5rem] border border-green-100 space-y-4">
                                    <div className="flex items-center justify-between">
                                        <div className="space-y-1">
                                            <Label className="text-base font-bold text-green-800">Frete Grátis Nacional</Label>
                                            <p className="text-sm text-green-700/80">Oferecer envio PAC gratuito para pedidos acima de um valor.</p>
                                        </div>
                                        <Switch
                                            checked={settings.national_free_shipping_active}
                                            onCheckedChange={(checked) => setSettings({ ...settings, national_free_shipping_active: checked })}
                                            className="data-[state=checked]:bg-green-600"
                                        />
                                    </div>

                                    {settings.national_free_shipping_active && (
                                        <div className="pt-2 animate-in slide-in-from-top-2 fade-in duration-300">
                                            <Label className="text-sm font-semibold text-green-700 pl-1 mb-2 block">Valor Mínimo do Pedido</Label>
                                            <div className="relative group max-w-md">
                                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-green-600 font-medium group-focus-within:text-green-700 transition-colors">R$</span>
                                                <Input
                                                    type="number"
                                                    step="0.01"
                                                    className="pl-12 h-14 rounded-2xl bg-white border-green-200 focus:bg-white focus:border-green-500 focus:ring-4 focus:ring-green-500/10 transition-all text-lg font-medium shadow-sm text-green-900"
                                                    value={settings.national_free_shipping_threshold || ''}
                                                    onChange={(e) => setSettings({ ...settings, national_free_shipping_threshold: Number(e.target.value) })}
                                                    placeholder="Ex: 300.00"
                                                />
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div className="space-y-3">
                                        <Label className="text-base font-semibold text-gray-700 pl-1">E-mail da Conta</Label>
                                        <Input
                                            className="h-14 rounded-2xl bg-gray-50 border-gray-200 focus:bg-white focus:border-[#57BCA5] focus:ring-4 focus:ring-[#57BCA5]/10 transition-all text-lg font-medium shadow-sm"
                                            value={settings.melhor_envio_email || ''}
                                            onChange={(e) => setSettings({ ...settings, melhor_envio_email: e.target.value })}
                                            placeholder="seuemail@loja.com"
                                        />
                                    </div>
                                    <div className="space-y-3">
                                        <Label className="text-base font-semibold text-gray-700 pl-1">Nome da Aplicação</Label>
                                        <Input
                                            className="h-14 rounded-2xl bg-gray-50 border-gray-200 focus:bg-white focus:border-[#57BCA5] focus:ring-4 focus:ring-[#57BCA5]/10 transition-all text-lg font-medium shadow-sm"
                                            value={settings.melhor_envio_app_name || ''}
                                            onChange={(e) => setSettings({ ...settings, melhor_envio_app_name: e.target.value })}
                                            placeholder="Ex: Minha Loja 01"
                                        />
                                    </div>
                                </div>

                                <div className="flex items-center justify-between p-6 bg-amber-50 rounded-[1.5rem] border border-amber-100/50">
                                    <div className="space-y-1">
                                        <h3 className="font-bold text-lg text-amber-900">Modo Sandbox (Testes)</h3>
                                        <p className="text-amber-700/80">
                                            Ative para simular fretes sem gerar etiquetas reais ou cobranças.
                                        </p>
                                    </div>
                                    <Switch
                                        checked={settings.melhor_envio_sandbox}
                                        onCheckedChange={(checked) => setSettings({ ...settings, melhor_envio_sandbox: checked })}
                                        className="data-[state=checked]:bg-amber-500"
                                    />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Tab: Outras Opções */}
                <TabsContent value="outras">
                    <Card className="border-none shadow-xl bg-white/50 backdrop-blur rounded-[2.5rem] overflow-hidden">
                        <div className="bg-gradient-to-r from-gray-50 to-slate-100 p-8 md:p-10 border-b border-gray-200/50">
                            <div className="flex items-start gap-4">
                                <div className="p-4 bg-white rounded-2xl shadow-sm text-gray-600">
                                    <Package className="w-8 h-8" />
                                </div>
                                <div className="space-y-1">
                                    <h2 className="text-2xl font-bold text-gray-900">Outras Opções de Entrega</h2>
                                    <p className="text-gray-600 max-w-2xl text-lg">
                                        Métodos alternativos de entrega ou retirada para seus clientes.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <CardContent className="p-8 md:p-10 space-y-10 bg-white">
                            {/* Combine with Seller Toggle */}
                            <div className="flex items-center justify-between p-6 bg-gray-50 rounded-[1.5rem] border border-gray-100">
                                <div className="space-y-1">
                                    <h3 className="font-bold text-lg text-gray-900">Combinar com Vendedor</h3>
                                    <p className="text-gray-500">Permite que o cliente finalize a compra sem pagar frete e combine a entrega/retirada diretamente com você (ex: WhatsApp).</p>
                                </div>
                                <Switch
                                    checked={settings.combine_delivery_active}
                                    onCheckedChange={(checked) => setSettings({ ...settings, combine_delivery_active: checked })}
                                    className="data-[state=checked]:bg-[#57BCA5] scale-125"
                                />
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    )
}
