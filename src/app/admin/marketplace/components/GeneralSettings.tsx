'use client'

import { useState, useEffect, useRef } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Settings, Upload, Loader2 } from 'lucide-react'
import { toast } from 'sonner'

export default function GeneralSettings() {
    const [marketplaceLogo, setMarketplaceLogo] = useState('')
    const [systemLogo, setSystemLogo] = useState('')
    const [themeColor, setThemeColor] = useState('#007BFF')
    const [recentStoresDays, setRecentStoresDays] = useState(30)
    const [popularStoresLimit, setPopularStoresLimit] = useState(10)
    const [maxDistance, setMaxDistance] = useState(50)
    const [showDistance, setShowDistance] = useState(true)
    const [showDeliveryTime, setShowDeliveryTime] = useState(true)
    const [uploading, setUploading] = useState<'marketplace' | 'system' | null>(null)
    const [loading, setLoading] = useState(true)

    const marketplaceInputRef = useRef<HTMLInputElement>(null)
    const systemInputRef = useRef<HTMLInputElement>(null)

    useEffect(() => {
        fetchSettings()
    }, [])

    const fetchSettings = async () => {
        try {
            const res = await fetch('/api/admin/marketplace/settings')
            const data = await res.json()

            if (Array.isArray(data)) {
                // Convert array to object
                const settings: any = {}
                data.forEach((item: any) => {
                    settings[item.key] = item.value
                })

                setMarketplaceLogo(settings.marketplace_logo || '')
                setSystemLogo(settings.system_logo || '')
                setThemeColor(settings.theme_color || '#007BFF')
                setRecentStoresDays(parseInt(settings.recent_stores_days) || 30)
                setPopularStoresLimit(parseInt(settings.popular_stores_limit) || 10)
                setMaxDistance(parseInt(settings.max_distance) || 50)
                setShowDistance(settings.show_distance === 'true')
                setShowDeliveryTime(settings.show_delivery_time === 'true')
            }
        } catch (error) {
            console.error('Failed to fetch settings', error)
        } finally {
            setLoading(false)
        }
    }

    const handleUpload = async (file: File, type: 'marketplace' | 'system') => {
        if (!file.type.startsWith('image/')) {
            toast.error('Por favor, selecione apenas arquivos de imagem')
            return
        }

        if (file.size > 2 * 1024 * 1024) {
            toast.error('Imagem muito grande. Tamanho máximo: 2MB')
            return
        }

        setUploading(type)

        try {
            const formData = new FormData()
            formData.append('file', file)

            const response = await fetch('/api/admin/marketplace/upload', {
                method: 'POST',
                body: formData
            })

            if (!response.ok) throw new Error('Falha no upload')

            const data = await response.json()

            if (type === 'marketplace') {
                setMarketplaceLogo(data.url)
            } else {
                setSystemLogo(data.url)
            }

            toast.success('Logo enviado com sucesso!')
        } catch (error) {
            console.error('Upload error:', error)
            toast.error('Erro ao fazer upload do logo')
        } finally {
            setUploading(null)
        }
    }

    const handleSave = async () => {
        setLoading(true)

        try {
            const settings = {
                marketplace_logo: marketplaceLogo,
                system_logo: systemLogo,
                theme_color: themeColor,
                recent_stores_days: recentStoresDays.toString(),
                popular_stores_limit: popularStoresLimit.toString(),
                max_distance: maxDistance.toString(),
                show_distance: showDistance.toString(),
                show_delivery_time: showDeliveryTime.toString()
            }

            const res = await fetch('/api/admin/marketplace/settings', {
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
            toast.error('Erro ao salvar configurações')
        } finally {
            setLoading(false)
        }
    }

    if (loading && !marketplaceLogo) {
        return (
            <div className="flex items-center justify-center p-12">
                <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
            </div>
        )
    }

    return (
        <Card>
            <CardHeader>
                <div className="flex items-center space-x-2">
                    <Settings className="w-5 h-5" />
                    <CardTitle>Configurações do Marketplace</CardTitle>
                </div>
            </CardHeader>
            <CardContent className="space-y-6">
                {/* Logo do Marketplace */}
                <div className="space-y-2">
                    <Label className="text-base font-semibold">Logo do Marketplace</Label>
                    <p className="text-sm text-gray-500">Este logo aparecerá no cabeçalho do marketplace público</p>
                    <p className="text-xs text-blue-600">📐 Tamanho recomendado: 300x80px (formato horizontal) ou 200x200px (formato quadrado)</p>
                    <div className="border-2 border-dashed rounded-lg p-4 text-center">
                        {marketplaceLogo ? (
                            <div className="space-y-2">
                                <img src={marketplaceLogo} alt="Logo Marketplace" className="max-h-20 mx-auto" />
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => marketplaceInputRef.current?.click()}
                                    disabled={uploading === 'marketplace'}
                                >
                                    {uploading === 'marketplace' ? (
                                        <>
                                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                            Enviando...
                                        </>
                                    ) : (
                                        <>
                                            <Upload className="w-4 h-4 mr-2" />
                                            Alterar Logo
                                        </>
                                    )}
                                </Button>
                            </div>
                        ) : (
                            <Button
                                variant="outline"
                                onClick={() => marketplaceInputRef.current?.click()}
                                disabled={uploading === 'marketplace'}
                            >
                                {uploading === 'marketplace' ? (
                                    <>
                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                        Enviando...
                                    </>
                                ) : (
                                    <>
                                        <Upload className="w-4 h-4 mr-2" />
                                        Upload do Logo
                                    </>
                                )}
                            </Button>
                        )}
                        <input
                            ref={marketplaceInputRef}
                            type="file"
                            accept="image/*"
                            onChange={(e) => e.target.files?.[0] && handleUpload(e.target.files[0], 'marketplace')}
                            className="hidden"
                        />
                    </div>
                </div>

                {/* Logo do Sistema */}
                <div className="space-y-2">
                    <Label className="text-base font-semibold">Logo do Sistema (Painéis)</Label>
                    <p className="text-sm text-gray-500">Este logo aparecerá nos painéis de admin e lojista</p>
                    <p className="text-xs text-blue-600">📐 Tamanho recomendado: 240x60px (formato horizontal) ou 180x180px (formato quadrado)</p>
                    <div className="border-2 border-dashed rounded-lg p-4 text-center">
                        {systemLogo ? (
                            <div className="space-y-2">
                                <img src={systemLogo} alt="Logo Sistema" className="max-h-16 mx-auto" />
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => systemInputRef.current?.click()}
                                    disabled={uploading === 'system'}
                                >
                                    {uploading === 'system' ? (
                                        <>
                                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                            Enviando...
                                        </>
                                    ) : (
                                        <>
                                            <Upload className="w-4 h-4 mr-2" />
                                            Alterar Logo
                                        </>
                                    )}
                                </Button>
                            </div>
                        ) : (
                            <Button
                                variant="outline"
                                onClick={() => systemInputRef.current?.click()}
                                disabled={uploading === 'system'}
                            >
                                {uploading === 'system' ? (
                                    <>
                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                        Enviando...
                                    </>
                                ) : (
                                    <>
                                        <Upload className="w-4 h-4 mr-2" />
                                        Upload do Logo
                                    </>
                                )}
                            </Button>
                        )}
                        <input
                            ref={systemInputRef}
                            type="file"
                            accept="image/*"
                            onChange={(e) => e.target.files?.[0] && handleUpload(e.target.files[0], 'system')}
                            className="hidden"
                        />
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                    {/* Cor do Tema */}
                    <div className="space-y-2">
                        <Label htmlFor="theme-color">Cor do Tema</Label>
                        <div className="flex space-x-2">
                            <div
                                className="w-12 h-10 rounded border cursor-pointer"
                                style={{ backgroundColor: themeColor }}
                                onClick={() => document.getElementById('theme-color')?.click()}
                            />
                            <Input
                                id="theme-color"
                                type="color"
                                value={themeColor}
                                onChange={(e) => setThemeColor(e.target.value)}
                                className="w-24"
                            />
                            <Input
                                type="text"
                                value={themeColor}
                                onChange={(e) => setThemeColor(e.target.value)}
                                className="flex-1"
                                placeholder="#007BFF"
                            />
                        </div>
                    </div>

                    {/* Dias para Lojas Recentes */}
                    <div className="space-y-2">
                        <Label htmlFor="recent-days">Dias para Lojas Recentes</Label>
                        <Input
                            id="recent-days"
                            type="number"
                            value={recentStoresDays}
                            onChange={(e) => setRecentStoresDays(Number(e.target.value))}
                            min="1"
                        />
                    </div>

                    {/* Limite de Lojas Populares */}
                    <div className="space-y-2">
                        <Label htmlFor="popular-limit">Limite de Lojas Populares</Label>
                        <Input
                            id="popular-limit"
                            type="number"
                            value={popularStoresLimit}
                            onChange={(e) => setPopularStoresLimit(Number(e.target.value))}
                            min="1"
                        />
                    </div>

                    {/* Distância Máxima Padrão */}
                    <div className="space-y-2">
                        <Label htmlFor="max-distance">Distância Máxima Padrão (km)</Label>
                        <Input
                            id="max-distance"
                            type="number"
                            value={maxDistance}
                            onChange={(e) => setMaxDistance(Number(e.target.value))}
                            placeholder="Ex: 50"
                            min="1"
                        />
                        <p className="text-xs text-gray-500">
                            Limita quais lojas aparecem no marketplace com base na distância do usuário (deixe vazio para sem limite)
                        </p>
                    </div>
                </div>

                {/* Switches */}
                <div className="space-y-4">
                    <div className="border border-green-200 bg-green-50 rounded-lg p-4 flex items-center justify-between">
                        <div>
                            <p className="font-medium text-green-900">Mostrar Distância</p>
                            <p className="text-sm text-green-700">Exibir distância entre cliente e loja nos cards</p>
                        </div>
                        <Switch
                            checked={showDistance}
                            onCheckedChange={setShowDistance}
                        />
                    </div>

                    <div className="border border-green-200 bg-green-50 rounded-lg p-4 flex items-center justify-between">
                        <div>
                            <p className="font-medium text-green-900">Mostrar Tempo de Entrega</p>
                            <p className="text-sm text-green-700">Exibir tempo estimado de entrega nos cards das lojas</p>
                        </div>
                        <Switch
                            checked={showDeliveryTime}
                            onCheckedChange={setShowDeliveryTime}
                        />
                    </div>
                </div>

                {/* Botão Salvar */}
                <Button
                    onClick={handleSave}
                    disabled={loading}
                    className="w-full bg-green-600 hover:bg-green-700 text-white h-12"
                >
                    {loading ? (
                        <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Salvando...
                        </>
                    ) : (
                        'Salvar Configurações'
                    )}
                </Button>
            </CardContent>
        </Card>
    )
}
