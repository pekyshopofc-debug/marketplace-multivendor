'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
    Truck,
    Package,
    MapPin,
    Clock,
    DollarSign,
    Settings,
    Plus,
    Save,
    RefreshCw,
    Check
} from 'lucide-react'

interface ShippingProvider {
    id: string
    name: string
    logo: string
    isActive: boolean
    apiKey?: string
}

const providers: ShippingProvider[] = [
    { id: 'correios', name: 'Correios', logo: '📦', isActive: true },
    { id: 'jadlog', name: 'Jadlog', logo: '🚚', isActive: false },
    { id: 'melhorenvio', name: 'Melhor Envio', logo: '📬', isActive: true },
    { id: 'fedex', name: 'FedEx', logo: '✈️', isActive: false },
]

export default function DeliveryConfigPage() {
    const [loading, setLoading] = useState(false)
    const [saved, setSaved] = useState(false)
    const [shippingProviders, setShippingProviders] = useState(providers)

    const [settings, setSettings] = useState({
        freeShippingThreshold: 299,
        handlingTime: 2,
        defaultWeight: 0.5,
        originZipcode: '01310-100',
        insuranceEnabled: true,
        trackingEnabled: true,
    })

    const toggleProvider = (id: string) => {
        setShippingProviders(shippingProviders.map(p =>
            p.id === id ? { ...p, isActive: !p.isActive } : p
        ))
    }

    const handleSave = async () => {
        setLoading(true)
        await new Promise(resolve => setTimeout(resolve, 1000))
        setLoading(false)
        setSaved(true)
        setTimeout(() => setSaved(false), 3000)
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Configurações de Entregas</h1>
                    <p className="text-gray-500 mt-1">Gerencie integrações de entrega e frete</p>
                </div>
                <Button onClick={handleSave} disabled={loading}>
                    {loading ? (
                        <>
                            <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                            Salvando...
                        </>
                    ) : saved ? (
                        <>
                            <Check className="w-4 h-4 mr-2" />
                            Salvo!
                        </>
                    ) : (
                        <>
                            <Save className="w-4 h-4 mr-2" />
                            Salvar Alterações
                        </>
                    )}
                </Button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">Transportadoras</p>
                                <p className="text-2xl font-bold">{shippingProviders.length}</p>
                            </div>
                            <div className="p-3 bg-blue-50 rounded-lg">
                                <Truck className="w-6 h-6 text-blue-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">Ativas</p>
                                <p className="text-2xl font-bold">{shippingProviders.filter(p => p.isActive).length}</p>
                            </div>
                            <div className="p-3 bg-green-50 rounded-lg">
                                <Check className="w-6 h-6 text-green-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">Frete Grátis Acima de</p>
                                <p className="text-2xl font-bold">R$ {settings.freeShippingThreshold}</p>
                            </div>
                            <div className="p-3 bg-purple-50 rounded-lg">
                                <DollarSign className="w-6 h-6 text-purple-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">Tempo de Preparo</p>
                                <p className="text-2xl font-bold">{settings.handlingTime} dias</p>
                            </div>
                            <div className="p-3 bg-orange-50 rounded-lg">
                                <Clock className="w-6 h-6 text-orange-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <Tabs defaultValue="providers" className="space-y-6">
                <TabsList className="bg-white border">
                    <TabsTrigger value="providers" className="gap-2">
                        <Truck className="w-4 h-4" />
                        Transportadoras
                    </TabsTrigger>
                    <TabsTrigger value="settings" className="gap-2">
                        <Settings className="w-4 h-4" />
                        Configurações
                    </TabsTrigger>
                    <TabsTrigger value="zones" className="gap-2">
                        <MapPin className="w-4 h-4" />
                        Zonas de Entrega
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="providers">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {shippingProviders.map((provider) => (
                            <Card key={provider.id}>
                                <CardContent className="p-6">
                                    <div className="flex items-center justify-between mb-4">
                                        <div className="flex items-center gap-3">
                                            <span className="text-3xl">{provider.logo}</span>
                                            <div>
                                                <h3 className="font-semibold text-gray-900">{provider.name}</h3>
                                                <p className="text-sm text-gray-500">
                                                    {provider.isActive ? 'Integração ativa' : 'Integração inativa'}
                                                </p>
                                            </div>
                                        </div>
                                        <Switch
                                            checked={provider.isActive}
                                            onCheckedChange={() => toggleProvider(provider.id)}
                                        />
                                    </div>
                                    {provider.isActive && (
                                        <div className="space-y-3 pt-4 border-t">
                                            <div className="space-y-2">
                                                <Label>Chave da API</Label>
                                                <Input type="password" placeholder="••••••••••••••••" />
                                            </div>
                                            <Button variant="outline" size="sm" className="w-full">
                                                Testar Conexão
                                            </Button>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        ))}
                        <Card className="border-dashed">
                            <CardContent className="p-6 flex flex-col items-center justify-center h-full min-h-[200px]">
                                <Plus className="w-12 h-12 text-gray-300 mb-3" />
                                <p className="text-gray-500 text-center mb-3">Adicionar nova transportadora</p>
                                <Button variant="outline">Adicionar</Button>
                            </CardContent>
                        </Card>
                    </div>
                </TabsContent>

                <TabsContent value="settings">
                    <Card>
                        <CardHeader>
                            <CardTitle>Configurações Gerais de Frete</CardTitle>
                            <CardDescription>Configure os parâmetros padrão para cálculo de frete</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <Label>Frete Grátis Acima de (R$)</Label>
                                    <Input
                                        type="number"
                                        value={settings.freeShippingThreshold}
                                        onChange={(e) => setSettings({ ...settings, freeShippingThreshold: Number(e.target.value) })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Tempo de Preparo (dias)</Label>
                                    <Input
                                        type="number"
                                        value={settings.handlingTime}
                                        onChange={(e) => setSettings({ ...settings, handlingTime: Number(e.target.value) })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>CEP de Origem</Label>
                                    <Input
                                        value={settings.originZipcode}
                                        onChange={(e) => setSettings({ ...settings, originZipcode: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Peso Padrão (kg)</Label>
                                    <Input
                                        type="number"
                                        step="0.1"
                                        value={settings.defaultWeight}
                                        onChange={(e) => setSettings({ ...settings, defaultWeight: Number(e.target.value) })}
                                    />
                                </div>
                            </div>

                            <div className="pt-6 border-t space-y-4">
                                <h4 className="font-medium text-gray-900">Opções Adicionais</h4>
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="font-medium text-gray-900">Seguro de Envio</p>
                                        <p className="text-sm text-gray-500">Adicionar seguro automaticamente nas entregas</p>
                                    </div>
                                    <Switch
                                        checked={settings.insuranceEnabled}
                                        onCheckedChange={(checked) => setSettings({ ...settings, insuranceEnabled: checked })}
                                    />
                                </div>
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="font-medium text-gray-900">Rastreamento Automático</p>
                                        <p className="text-sm text-gray-500">Enviar atualizações de rastreio por e-mail</p>
                                    </div>
                                    <Switch
                                        checked={settings.trackingEnabled}
                                        onCheckedChange={(checked) => setSettings({ ...settings, trackingEnabled: checked })}
                                    />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="zones">
                    <Card>
                        <CardHeader>
                            <CardTitle>Zonas de Entrega</CardTitle>
                            <CardDescription>Configure regiões e taxas especiais de entrega</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="text-center py-12">
                                <MapPin className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                                <p className="text-gray-500 mb-4">Nenhuma zona de entrega configurada</p>
                                <Button>
                                    <Plus className="w-4 h-4 mr-2" />
                                    Criar Zona
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    )
}
