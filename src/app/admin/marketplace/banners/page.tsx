'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { toast } from 'sonner'
import { Plus, Trash2, ArrowUp, ArrowDown, Edit, Image as ImageIcon } from 'lucide-react'
import Image from 'next/image'

interface Banner {
    id: string
    title: string
    subtitle: string
    badge: string
    image_url: string
    link: string
    accent_color: string
    order_index: number
    is_active: boolean
}

export default function HomepageBannersPage() {
    const [banners, setBanners] = useState<Banner[]>([])
    const [loading, setLoading] = useState(true)
    const [editingBanner, setEditingBanner] = useState<Partial<Banner> | null>(null)
    const [isDialogOpen, setIsDialogOpen] = useState(false)

    useEffect(() => {
        fetchBanners()
    }, [])

    const fetchBanners = async () => {
        try {
            const res = await fetch('/api/admin/marketplace/banners')
            if (res.ok) {
                const data = await res.json()
                setBanners(data)
            }
        } catch (error) {
            toast.error('Erro ao carregar banners')
        } finally {
            setLoading(false)
        }
    }

    const handleSave = async () => {
        if (!editingBanner?.title || !editingBanner?.image_url) {
            toast.error('Título e Imagem são obrigatórios')
            return
        }

        try {
            const method = editingBanner.id ? 'PUT' : 'POST'
            const res = await fetch('/api/admin/marketplace/banners', {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(editingBanner)
            })

            if (res.ok) {
                toast.success('Banner salvo com sucesso!')
                setIsDialogOpen(false)
                setEditingBanner(null)
                fetchBanners()
            } else {
                toast.error('Erro ao salvar banner')
            }
        } catch (error) {
            toast.error('Erro ao processar requisição')
        }
    }

    const handleDelete = async (id: string) => {
        if (!confirm('Tem certeza que deseja remover este banner?')) return

        try {
            const res = await fetch(`/api/admin/marketplace/banners?id=${id}`, {
                method: 'DELETE'
            })

            if (res.ok) {
                toast.success('Banner removido')
                fetchBanners()
            }
        } catch (error) {
            toast.error('Erro ao remover')
        }
    }

    const moveBanner = async (index: number, direction: 'up' | 'down') => {
        const newBanners = [...banners]
        const targetIndex = direction === 'up' ? index - 1 : index + 1

        if (targetIndex < 0 || targetIndex >= newBanners.length) return

        // Swap
        const temp = newBanners[index]
        newBanners[index] = newBanners[targetIndex]
        newBanners[targetIndex] = temp

        // Update indices locally
        newBanners.forEach((b, i) => b.order_index = i)
        setBanners(newBanners)

        // Update server
        for (const banner of newBanners) {
            await fetch('/api/admin/marketplace/banners', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(banner)
            })
        }
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Banners da Home (Slides)</h1>
                    <p className="text-gray-500">Gerencie as campanhas e slides principais do site.</p>
                </div>
                <Button onClick={() => {
                    setEditingBanner({
                        title: '',
                        subtitle: '',
                        badge: 'Nova Oferta',
                        image_url: '',
                        link: '/',
                        accent_color: '#000000',
                        is_active: true,
                        order_index: banners.length
                    })
                    setIsDialogOpen(true)
                }} className="bg-[#2E7D32]">
                    <Plus className="w-4 h-4 mr-2" /> Novo Banner
                </Button>
            </div>

            {/* Editor */}
            {isDialogOpen && editingBanner && (
                <Card className="border-2 border-[#2E7D32]/20 shadow-lg">
                    <CardHeader>
                        <CardTitle>{editingBanner.id ? 'Editar Banner' : 'Criar Novo Banner'}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Título (Ex: Volta às Aulas)</Label>
                                <Input
                                    value={editingBanner.title}
                                    onChange={(e) => setEditingBanner({ ...editingBanner, title: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Subtítulo</Label>
                                <Input
                                    value={editingBanner.subtitle || ''}
                                    onChange={(e) => setEditingBanner({ ...editingBanner, subtitle: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label>Badge/Etiqueta (Ex: Oferta Relâmpago)</Label>
                            <Input
                                value={editingBanner.badge || ''}
                                onChange={(e) => setEditingBanner({ ...editingBanner, badge: e.target.value })}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label>URL da Imagem (Recomendado: Unsplash ou Upload Link)</Label>
                            <div className="flex gap-2">
                                <Input
                                    value={editingBanner.image_url}
                                    onChange={(e) => setEditingBanner({ ...editingBanner, image_url: e.target.value })}
                                    placeholder="https://..."
                                />
                            </div>
                            {editingBanner.image_url && (
                                <div className="mt-2 relative h-32 w-full rounded-lg overflow-hidden border">
                                    <img src={editingBanner.image_url} alt="Preview" className="w-full h-full object-cover" />
                                </div>
                            )}
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Link de Destino</Label>
                                <Input
                                    value={editingBanner.link}
                                    onChange={(e) => setEditingBanner({ ...editingBanner, link: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Cor de Destaque (Hex)</Label>
                                <div className="flex items-center gap-2">
                                    <Input
                                        type="color"
                                        className="w-12 h-10 p-1"
                                        value={editingBanner.accent_color}
                                        onChange={(e) => setEditingBanner({ ...editingBanner, accent_color: e.target.value })}
                                    />
                                    <Input
                                        value={editingBanner.accent_color}
                                        onChange={(e) => setEditingBanner({ ...editingBanner, accent_color: e.target.value })}
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-end gap-2 mt-4">
                            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancelar</Button>
                            <Button onClick={handleSave} className="bg-[#2E7D32]">Salvar</Button>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* List */}
            <div className="space-y-4">
                {banners.map((banner, index) => (
                    <Card key={banner.id} className="hover:shadow-md transition-shadow overflow-hidden">
                        <div className="flex">
                            <div className="relative w-48 h-32 hidden md:block">
                                {banner.image_url ? (
                                    <Image src={banner.image_url} alt={banner.title} fill className="object-cover" />
                                ) : (
                                    <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                                        <ImageIcon className="text-gray-400" />
                                    </div>
                                )}
                                <div className="absolute inset-0 bg-black/10"></div>
                            </div>

                            <div className="flex-1 p-4 flex items-center justify-between">
                                <div>
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className="text-xs font-bold px-2 py-0.5 rounded text-white" style={{ backgroundColor: banner.accent_color || '#000' }}>
                                            {banner.badge}
                                        </span>
                                        <h3 className="font-bold text-lg">{banner.title}</h3>
                                    </div>
                                    <p className="text-sm text-gray-500 line-clamp-1">{banner.subtitle}</p>
                                    <p className="text-xs text-gray-400 mt-1">{banner.link}</p>
                                </div>

                                <div className="flex items-center gap-2">
                                    <div className="flex flex-col gap-1 mr-4">
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-6 w-6"
                                            disabled={index === 0}
                                            onClick={() => moveBanner(index, 'up')}
                                        >
                                            <ArrowUp className="w-4 h-4" />
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-6 w-6"
                                            disabled={index === banners.length - 1}
                                            onClick={() => moveBanner(index, 'down')}
                                        >
                                            <ArrowDown className="w-4 h-4" />
                                        </Button>
                                    </div>

                                    <Switch
                                        checked={banner.is_active}
                                        onCheckedChange={async (val) => {
                                            const newBanners = [...banners]
                                            newBanners[index].is_active = val
                                            setBanners(newBanners)
                                            await fetch('/api/admin/marketplace/banners', {
                                                method: 'PUT',
                                                body: JSON.stringify(newBanners[index])
                                            })
                                        }}
                                    />

                                    <Button size="icon" variant="outline" onClick={() => {
                                        setEditingBanner(banner)
                                        setIsDialogOpen(true)
                                    }}>
                                        <Edit className="w-4 h-4" />
                                    </Button>
                                    <Button size="icon" variant="destructive" onClick={() => handleDelete(banner.id)}>
                                        <Trash2 className="w-4 h-4" />
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </Card>
                ))}

                {banners.length === 0 && !loading && (
                    <div className="text-center py-10 text-gray-500">
                        Nenhuma campanha ativa. Adicione o primeiro banner!
                    </div>
                )}
            </div>
        </div>
    )
}
