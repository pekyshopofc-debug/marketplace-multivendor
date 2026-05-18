"use client"

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { toast } from 'sonner'
import { Video, Eye, Save, ExternalLink, MessageSquare, Plus, Music, Trash2 } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'

interface LiveShopSettings {
    is_active: boolean
    youtube_url: string
    pix_discount: number
    notification_sound_url: string
    fake_viewers_min: number
    fake_viewers_max: number
}

interface Product {
    id: string
    title: string
    price: number
    image_url: string
    is_live_shop: number
}

export default function LiveShopPage() {
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [storeSlug, setStoreSlug] = useState('')
    const [settings, setSettings] = useState<LiveShopSettings>({
        is_active: false,
        youtube_url: '',
        pix_discount: 0,
        notification_sound_url: '',
        fake_viewers_min: 50,
        fake_viewers_max: 500
    })
    const [products, setProducts] = useState<Product[]>([])
    const [allProducts, setAllProducts] = useState<Product[]>([])

    useEffect(() => {
        fetchData()
        fetchAllProducts()
    }, [])

    const fetchData = async () => {
        try {
            const res = await fetch('/api/seller/live-shop')
            if (res.ok) {
                const data = await res.json()
                setSettings({
                    is_active: !!data.settings.is_active,
                    youtube_url: data.settings.youtube_url || '',
                    pix_discount: data.settings.pix_discount || 0,
                    notification_sound_url: data.settings.notification_sound_url || '',
                    fake_viewers_min: data.settings.fake_viewers_min || 50,
                    fake_viewers_max: data.settings.fake_viewers_max || 500
                })
                setProducts(data.products || [])
                setStoreSlug(data.storeSlug || '')
            }
        } catch (e) {
            console.error('Error fetching live shop data:', e)
        } finally {
            setLoading(false)
        }
    }

    const fetchAllProducts = async () => {
        try {
            const res = await fetch('/api/seller/products')
            if (res.ok) {
                const data = await res.json()
                setAllProducts(data)
            }
        } catch (e) {
            console.error('Error fetching products:', e)
        }
    }

    const handleSave = async () => {
        setSaving(true)
        try {
            const res = await fetch('/api/seller/live-shop', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(settings)
            })

            const data = await res.json()

            if (res.ok) {
                toast.success('Configurações salvas com sucesso!')
            } else {
                console.error('Save error:', data)
                toast.error(data.error || 'Erro ao salvar configurações')
            }
        } catch (e) {
            console.error(e)
            toast.error('Erro ao salvar configurações. Verifique sua conexão.')
        } finally {
            setSaving(false)
        }
    }

    const toggleProductLiveShop = async (productId: string, currentStatus: number) => {
        try {
            const res = await fetch('/api/seller/live-shop/products', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ productId, isLiveShop: !currentStatus })
            })

            if (res.ok) {
                toast.success(currentStatus ? 'Produto removido da Live' : 'Produto adicionado à Live')
                fetchData()
                fetchAllProducts()
            }
        } catch (e) {
            toast.error('Erro ao atualizar produto')
        }
    }

    // Extrair ID do YouTube da URL
    const getYouTubeId = (url: string) => {
        if (!url) return null
        const match = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|live\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/)
        return match ? match[1] : null
    }

    const youtubeId = getYouTubeId(settings.youtube_url)

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
        )
    }

    return (
        <div className="space-y-8 max-w-[1400px] mx-auto pb-12">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-4xl font-extrabold text-[#1a1a1a] tracking-tight flex items-center gap-3">
                        <div className="p-2 bg-red-50 rounded-2xl">
                            <Video className="w-8 h-8 text-red-500" />
                        </div>
                        Configuração da Live Shop
                    </h1>
                    <p className="text-lg text-gray-500 mt-2 ml-14">Configure sua transmissão ao vivo e produtos em destaque</p>
                </div>
                {storeSlug && (
                    <Link href={`/loja/${storeSlug}/live`} target="_blank">
                        <Button variant="outline" className="h-12 px-6 rounded-2xl border-red-200 text-red-600 hover:bg-red-50 gap-2 font-bold shadow-sm">
                            <Eye className="w-5 h-5" />
                            Visualizar Live Shop
                        </Button>
                    </Link>
                )}
            </div>

            {/* Main Settings Card */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Video className="w-5 h-5 text-red-500" />
                        Configuração da Live
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                    {/* Toggle Active */}
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                        <div>
                            <h3 className="font-semibold">Live Shop Ativa</h3>
                            <p className="text-sm text-gray-500">Ative ou desative a transmissão ao vivo na sua loja</p>
                        </div>
                        <Switch
                            checked={settings.is_active}
                            onCheckedChange={(checked) => setSettings({ ...settings, is_active: checked })}
                        />
                    </div>

                    {/* YouTube URL */}
                    <div className="space-y-2">
                        <Label>URL da Live/Vídeo (YouTube ou TikTok)</Label>
                        <Input
                            placeholder="https://www.youtube.com/watch?v=..."
                            value={settings.youtube_url}
                            onChange={(e) => setSettings({ ...settings, youtube_url: e.target.value })}
                        />
                        <p className="text-xs text-gray-500">Aceita YouTube (Live, Shorts, vídeos normais) ou TikTok</p>
                    </div>

                    {/* PIX Discount */}
                    <div className="space-y-2">
                        <Label>Desconto no PIX (%)</Label>
                        <Input
                            type="number"
                            placeholder="0"
                            value={settings.pix_discount || ''}
                            onChange={(e) => setSettings({ ...settings, pix_discount: Number(e.target.value) })}
                        />
                        <p className="text-xs text-gray-500">Defina a porcentagem de desconto no PIX que será exibida na live</p>
                    </div>

                    {/* Notification Sound */}
                    <div className="space-y-2">
                        <Label className="flex items-center gap-2">
                            <Music className="w-4 h-4" />
                            Som de Notificação Personalizado (MP3)
                        </Label>
                        <Input type="file" accept="audio/mp3,audio/mpeg" />
                        <p className="text-xs text-gray-500">Som que tocará quando aparecer uma notificação automática na live</p>
                    </div>

                    {/* Fake Viewers */}
                    <div className="space-y-2">
                        <Label>Contagem de Espectadores (Fake)</Label>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label className="text-xs text-gray-500">Mínimo</Label>
                                <Input
                                    type="number"
                                    placeholder="50"
                                    value={settings.fake_viewers_min || ''}
                                    onChange={(e) => setSettings({ ...settings, fake_viewers_min: Number(e.target.value) })}
                                />
                            </div>
                            <div>
                                <Label className="text-xs text-gray-500">Máximo</Label>
                                <Input
                                    type="number"
                                    placeholder="500"
                                    value={settings.fake_viewers_max || ''}
                                    onChange={(e) => setSettings({ ...settings, fake_viewers_max: Number(e.target.value) })}
                                />
                            </div>
                        </div>
                        <p className="text-xs text-gray-500">O número de espectadores ficará oscilando entre esses valores</p>
                    </div>

                    {/* Preview */}
                    {youtubeId && (
                        <div className="space-y-2">
                            <Label>Preview da Live</Label>
                            <div className="aspect-video rounded-lg overflow-hidden bg-black">
                                <iframe
                                    src={`https://www.youtube.com/embed/${youtubeId}`}
                                    className="w-full h-full"
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                    allowFullScreen
                                />
                            </div>
                            <div className="flex gap-2 mt-2">
                                <Link href={settings.youtube_url} target="_blank" className="text-sm text-blue-600 hover:underline flex items-center gap-1">
                                    <ExternalLink className="w-3 h-3" />
                                    Assistir no YouTube
                                </Link>
                            </div>
                        </div>
                    )}

                    {/* Save Button */}
                    <Button onClick={handleSave} disabled={saving} className="w-full bg-blue-600 hover:bg-blue-700 gap-2">
                        <Save className="w-4 h-4" />
                        {saving ? 'Salvando...' : 'Salvar Configurações'}
                    </Button>
                </CardContent>
            </Card>

            {/* Auto Messages */}
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                        <CardTitle className="flex items-center gap-2">
                            <MessageSquare className="w-5 h-5" />
                            Mensagens Automáticas
                        </CardTitle>
                    </div>
                    <Button variant="outline" size="sm" className="gap-1">
                        <Plus className="w-4 h-4" />
                        Nova Mensagem
                    </Button>
                </CardHeader>
                <CardContent>
                    <div className="text-center py-8 text-gray-500 border rounded-lg">
                        <MessageSquare className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                        <p>Nenhuma mensagem automática configurada.</p>
                        <p className="text-sm">Crie mensagens que aparecerão durante a live!</p>
                    </div>
                </CardContent>
            </Card>

            {/* Products */}
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                        <CardTitle className="flex items-center gap-2">
                            ✨ Produtos na Live Shop
                        </CardTitle>
                        <CardDescription>Produtos habilitados para exibição na Live Shop</CardDescription>
                    </div>
                    <span className="text-sm text-gray-500">{products.length} produtos</span>
                </CardHeader>
                <CardContent>
                    {products.length === 0 ? (
                        <div className="text-center py-8 text-gray-500 border rounded-lg">
                            <p>Nenhum produto habilitado para a Live Shop.</p>
                            <p className="text-sm">Clique em &quot;Live Shop&quot; na lista de produtos para adicionar.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                            {products.map((product) => (
                                <div key={product.id} className="group relative border rounded-lg overflow-hidden hover:shadow-md transition-shadow">
                                    <div className="aspect-square relative bg-gray-100">
                                        {product.image_url ? (
                                            <Image
                                                src={product.image_url}
                                                alt={product.title}
                                                fill
                                                className="object-cover"
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-gray-400">
                                                Sem imagem
                                            </div>
                                        )}
                                        <button
                                            onClick={() => toggleProductLiveShop(product.id, 1)}
                                            className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded opacity-0 group-hover:opacity-100 transition-opacity"
                                        >
                                            <Trash2 className="w-3 h-3" />
                                        </button>
                                    </div>
                                    <div className="p-2">
                                        <p className="text-xs font-medium truncate">{product.title}</p>
                                        <p className="text-sm font-bold text-blue-600">R$ {product.price.toFixed(2)}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    <div className="mt-4 pt-4 border-t">
                        <Link href="/seller/products">
                            <Button variant="outline" className="w-full">
                                Gerenciar Produtos
                            </Button>
                        </Link>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
