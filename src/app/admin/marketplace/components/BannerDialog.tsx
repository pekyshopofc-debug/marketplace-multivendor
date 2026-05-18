'use client'

import { useState, useRef } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Upload, Loader2 } from 'lucide-react'
import { toast } from 'sonner'

interface BannerDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    banner?: any
    onSave: (data: any) => void
}

export default function BannerDialog({ open, onOpenChange, banner, onSave }: BannerDialogProps) {
    const [title, setTitle] = useState(banner?.title || '')
    const [imageUrl, setImageUrl] = useState(banner?.image_url || '')
    const [linkUrl, setLinkUrl] = useState(banner?.link_url || '')
    const [width, setWidth] = useState(banner?.width || 800)
    const [height, setHeight] = useState(banner?.height || 400)
    const [position, setPosition] = useState(banner?.position || 'home_slider')
    const [order, setOrder] = useState(banner?.display_order || 0)
    const [duration, setDuration] = useState(banner?.duration || 5)
    const [active, setActive] = useState(banner ? (banner.is_active ? 'active' : 'inactive') : 'active')
    const [uploading, setUploading] = useState(false)
    const fileInputRef = useRef<HTMLInputElement>(null)

    const handleUploadClick = () => {
        fileInputRef.current?.click()
    }

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        // Validate file type
        if (!file.type.startsWith('image/')) {
            toast.error('Por favor, selecione apenas arquivos de imagem')
            return
        }

        // Validate file size (max 5MB)
        if (file.size > 5 * 1024 * 1024) {
            toast.error('Imagem muito grande. Tamanho máximo: 5MB')
            return
        }

        setUploading(true)

        try {
            const formData = new FormData()
            formData.append('file', file)

            const response = await fetch('/api/admin/marketplace/upload', {
                method: 'POST',
                body: formData
            })

            if (!response.ok) {
                throw new Error('Falha no upload')
            }

            const data = await response.json()
            setImageUrl(data.url)
            toast.success('Imagem enviada com sucesso!')
        } catch (error) {
            console.error('Upload error:', error)
            toast.error('Erro ao fazer upload da imagem')
        } finally {
            setUploading(false)
        }
    }

    const handleSave = () => {
        if (!title.trim()) {
            toast.error('Por favor, preencha o título do banner')
            return
        }

        if (!imageUrl.trim()) {
            toast.error('Por favor, selecione uma imagem')
            return
        }

        onSave({
            ...banner,
            title,
            media_type: 'image',
            image_url: imageUrl,
            link_url: linkUrl,
            width: Number(width),
            height: Number(height),
            position,
            display_order: Number(order),
            duration: Number(duration),
            is_active: active === 'active'
        })
        onOpenChange(false)
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl overflow-y-auto max-h-[90vh]">
                <DialogHeader>
                    <DialogTitle>{banner ? 'Editar Banner' : 'Novo Banner'}</DialogTitle>
                </DialogHeader>

                <div className="space-y-4 py-4">
                    <div className="space-y-2">
                        <Label>Título do Banner</Label>
                        <Input
                            placeholder="Ex: Promoção de Verão"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                        />
                    </div>

                    <div className="space-y-2">
                        <Label>Imagem do Banner</Label>
                        <div className="flex space-x-2">
                            <Input
                                placeholder="URL da imagem ou faça upload"
                                value={imageUrl}
                                onChange={(e) => setImageUrl(e.target.value)}
                            />
                            <Button
                                type="button"
                                variant="outline"
                                onClick={handleUploadClick}
                                disabled={uploading}
                            >
                                {uploading ? (
                                    <>
                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                        Enviando...
                                    </>
                                ) : (
                                    <>
                                        <Upload className="w-4 h-4 mr-2" />
                                        Upload
                                    </>
                                )}
                            </Button>
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                onChange={handleFileChange}
                                className="hidden"
                            />
                        </div>
                        {imageUrl && (
                            <div className="mt-2 border rounded-lg p-2 bg-gray-50">
                                <img
                                    src={imageUrl}
                                    alt="Preview"
                                    className="max-h-32 mx-auto object-contain"
                                />
                            </div>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label>Link de Destino (Opcional)</Label>
                        <Input
                            placeholder="https://exemplo.com"
                            value={linkUrl}
                            onChange={(e) => setLinkUrl(e.target.value)}
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Largura (px)</Label>
                            <Input
                                type="number"
                                value={width}
                                onChange={(e) => setWidth(Number(e.target.value))}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Altura (px)</Label>
                            <Input
                                type="number"
                                value={height}
                                onChange={(e) => setHeight(Number(e.target.value))}
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                        <div className="space-y-2">
                            <Label>Posição</Label>
                            <Select value={position} onValueChange={setPosition}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="home_slider">Topo (Home)</SelectItem>
                                    <SelectItem value="category_sidebar">Sidebar</SelectItem>
                                    <SelectItem value="footer_promo">Rodapé</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label>Ordem</Label>
                            <Input
                                type="number"
                                value={order}
                                onChange={(e) => setOrder(Number(e.target.value))}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Duração (segundos)</Label>
                            <Input
                                type="number"
                                value={duration}
                                onChange={(e) => setDuration(Number(e.target.value))}
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label>Status</Label>
                        <Select value={active} onValueChange={setActive}>
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="active">Ativo</SelectItem>
                                <SelectItem value="inactive">Inativo</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
                    <Button onClick={handleSave} className="bg-blue-600 hover:bg-blue-700">Salvar</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
