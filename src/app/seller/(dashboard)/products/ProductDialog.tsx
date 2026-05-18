"use client"

import { useEffect, useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import { toast } from 'sonner'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Upload, Link, Sparkles, Hash, Package, Truck, ShoppingCart, Youtube } from 'lucide-react'
import Image from 'next/image'

interface Props {
    open: boolean
    onOpenChange: (open: boolean) => void
    product?: any
    onSaved?: () => void
}

export default function ProductDialog({ open, onOpenChange, product, onSaved }: Props) {
    // Basic Info
    const [code, setCode] = useState('')
    const [title, setTitle] = useState('')
    const [description, setDescription] = useState('')
    const [imageUrl, setImageUrl] = useState('')
    const [videoUrl, setVideoUrl] = useState('')
    const [price, setPrice] = useState(0)
    const [stock, setStock] = useState(0)
    const [pixDiscount, setPixDiscount] = useState(0)
    const [installments, setInstallments] = useState(1)
    const [categoryId, setCategoryId] = useState('')
    const [brandId, setBrandId] = useState('')
    const [supplierId, setSupplierId] = useState('')

    // Shipping dimensions
    const [weight, setWeight] = useState('')
    const [height, setHeight] = useState('')
    const [width, setWidth] = useState('')
    const [length, setLength] = useState('')

    // Dropshipping
    const [isDropshipping, setIsDropshipping] = useState(false)

    // Categories
    const [categories, setCategories] = useState<any[]>([])

    // States
    const [saving, setSaving] = useState(false)
    const [fileUploading, setFileUploading] = useState(false)
    const [imageInputType, setImageInputType] = useState<'upload' | 'url'>('upload')
    const [videoInputType, setVideoInputType] = useState<'upload' | 'url'>('url')
    const [activeTab, setActiveTab] = useState('basic')

    // Fetch categories
    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const res = await fetch('/api/seller/product-categories')
                if (res.ok) {
                    const data = await res.json()
                    setCategories(data)
                }
            } catch (e) {
                console.error('fetch categories', e)
            }
        }
        if (open) fetchCategories()
    }, [open])

    // Reset form when product changes
    useEffect(() => {
        if (open) {
            setCode(product?.code || product?.sku || '')
            setTitle(product?.title || product?.name || '')
            setDescription(product?.description || '')
            setImageUrl(product?.image_url || product?.image || '')
            setVideoUrl(product?.video_url || '')
            setPrice(product?.price || 0)
            setStock(product?.stock_quantity || product?.stock || 0)
            setPixDiscount(product?.pix_discount || 0)
            setInstallments(product?.installments || 1)
            setCategoryId(product?.category_id?.toString() || '')
            setBrandId(product?.brand_id?.toString() || '')
            setSupplierId(product?.supplier_id?.toString() || '')
            setWeight(product?.weight || '')
            setHeight(product?.height || '')
            setWidth(product?.width || '')
            setLength(product?.length || '')
            setIsDropshipping(product?.is_dropshipping || false)
            setActiveTab('basic')
        }
    }, [product, open])

    const generateCode = () => {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
        let result = ''
        for (let i = 0; i < 8; i++) {
            result += chars.charAt(Math.floor(Math.random() * chars.length))
        }
        setCode(result)
    }

    const handleFile = async (e: React.ChangeEvent<HTMLInputElement>, type: 'image' | 'video') => {
        const file = e.target.files?.[0]
        if (!file) return

        const MAX_SIZE = type === 'image' ? 6 * 1024 * 1024 : 50 * 1024 * 1024
        if (file.size > MAX_SIZE) {
            toast.error(`Arquivo grande demais (máx ${type === 'image' ? '6MB' : '50MB'})`)
            return
        }

        if (type === 'image' && !file.type.startsWith('image/')) {
            toast.error('Apenas imagens são permitidas')
            return
        }

        setFileUploading(true)
        try {
            let uploadBlob: Blob | File = file

            // Compress image
            if (type === 'image') {
                const compressImage = async (file: File, maxWidth = 1600, quality = 0.8) => {
                    try {
                        const imgBitmap = await createImageBitmap(file)
                        const ratio = imgBitmap.width / imgBitmap.height
                        const newWidth = Math.min(imgBitmap.width, maxWidth)
                        const newHeight = Math.round(newWidth / ratio)

                        const canvas = document.createElement('canvas')
                        canvas.width = newWidth
                        canvas.height = newHeight
                        const ctx = canvas.getContext('2d')
                        if (!ctx) throw new Error('Canvas not supported')
                        ctx.drawImage(imgBitmap, 0, 0, newWidth, newHeight)

                        return await new Promise<Blob | null>((resolve) => {
                            canvas.toBlob((blob) => resolve(blob), 'image/jpeg', quality)
                        })
                    } catch (e) {
                        console.warn('compress error', e)
                        return null
                    }
                }

                const compressed = await compressImage(file)
                if (compressed && compressed.size < file.size) {
                    uploadBlob = compressed
                }
            }

            const form = new FormData()
            form.append('file', uploadBlob, file.name)

            const res = await fetch('/api/seller/upload', { method: 'POST', body: form })
            const data = await res.json()
            if (res.ok && data.url) {
                if (type === 'image') {
                    setImageUrl(data.url)
                } else {
                    setVideoUrl(data.url)
                }
                toast.success(`${type === 'image' ? 'Imagem' : 'Vídeo'} enviado`)
            } else {
                toast.error(data?.error || 'Erro no upload')
            }
        } catch (err) {
            console.error(err)
            toast.error('Erro no upload')
        } finally {
            setFileUploading(false)
        }
    }

    const handleSave = async () => {
        if (!title.trim()) {
            toast.error('Nome do produto é obrigatório')
            return
        }

        setSaving(true)
        try {
            const res = await fetch('/api/seller/products', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    id: product?.id,
                    title,
                    description,
                    price,
                    sku: code,
                    code,
                    category_id: categoryId || null,
                    stock_quantity: stock,
                    image_url: imageUrl,
                    video_url: videoUrl,
                    pix_discount: pixDiscount,
                    installments,
                    brand_id: brandId || null,
                    supplier_id: supplierId || null,
                    weight: weight || null,
                    height: height || null,
                    width: width || null,
                    length: length || null,
                    is_dropshipping: isDropshipping
                })
            })

            if (res.ok) {
                toast.success(product ? 'Produto atualizado!' : 'Produto criado!')
                onOpenChange(false)
                onSaved?.()
            } else {
                const data = await res.json()
                toast.error(data?.error || 'Erro ao salvar produto')
            }
        } catch (e) {
            console.error(e)
            toast.error('Erro ao salvar produto')
        } finally {
            setSaving(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
                <DialogHeader className="flex-shrink-0">
                    <DialogTitle>{product ? 'Editar Produto' : 'Novo Produto'}</DialogTitle>
                </DialogHeader>

                <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 overflow-hidden flex flex-col">
                    <TabsList className="grid w-full grid-cols-3 flex-shrink-0">
                        <TabsTrigger value="basic">Informações Básicas</TabsTrigger>
                        <TabsTrigger value="variations" disabled={!product}>
                            Variações {!product && '(Salve o produto primeiro)'}
                        </TabsTrigger>
                        <TabsTrigger value="preview">Preview</TabsTrigger>
                    </TabsList>

                    {/* Tab: Basic Info */}
                    <TabsContent value="basic" className="flex-1 overflow-y-auto mt-4 pr-2">
                        <div className="grid grid-cols-3 gap-6">
                            {/* Left Column - Form */}
                            <div className="col-span-2 space-y-6">
                                {/* Product Code */}
                                <div className="space-y-2">
                                    <Label className="flex items-center gap-2">
                                        <Hash className="w-4 h-4" />
                                        Código do Produto
                                    </Label>
                                    <div className="flex gap-2">
                                        <Input
                                            placeholder="Deixe vazio para gerar automaticamente"
                                            value={code}
                                            onChange={e => setCode(e.target.value)}
                                        />
                                        <Button variant="outline" onClick={generateCode}>
                                            Gerar
                                        </Button>
                                    </div>
                                    <p className="text-xs text-muted-foreground">Código único para busca rápida no PDV</p>
                                </div>

                                {/* Product Name */}
                                <div className="space-y-2">
                                    <Label>Nome do Produto *</Label>
                                    <Input
                                        placeholder="Digite o nome do produto..."
                                        value={title}
                                        onChange={e => setTitle(e.target.value)}
                                    />
                                </div>

                                {/* Description */}
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <Label>Descrição</Label>
                                        <Button variant="ghost" size="sm" className="text-xs gap-1">
                                            <Sparkles className="w-3 h-3" />
                                            Gerar com IA
                                        </Button>
                                    </div>
                                    <Textarea
                                        placeholder="Descreva seu produto..."
                                        value={description}
                                        onChange={e => setDescription(e.target.value)}
                                        rows={4}
                                    />
                                </div>

                                {/* Product Image */}
                                <div className="space-y-2">
                                    <Label>Imagem do Produto *</Label>
                                    <p className="text-xs text-muted-foreground">
                                        Para melhor visualização, use imagens na proporção 16:9 (paisagem). Exemplo: 1920x1080 ou 1280x720 pixels.
                                    </p>
                                    <div className="flex gap-2">
                                        <Button
                                            variant={imageInputType === 'upload' ? 'default' : 'outline'}
                                            size="sm"
                                            onClick={() => setImageInputType('upload')}
                                            className="gap-1"
                                        >
                                            <Upload className="w-4 h-4" />
                                            Upload
                                        </Button>
                                        <Button
                                            variant={imageInputType === 'url' ? 'default' : 'outline'}
                                            size="sm"
                                            onClick={() => setImageInputType('url')}
                                            className="gap-1"
                                        >
                                            <Link className="w-4 h-4" />
                                            URL
                                        </Button>
                                    </div>
                                    {imageInputType === 'upload' ? (
                                        <div className="flex items-center gap-4">
                                            <input
                                                type="file"
                                                accept="image/*"
                                                onChange={e => handleFile(e, 'image')}
                                                className="text-sm"
                                            />
                                            {fileUploading && <span className="text-sm text-muted-foreground">Enviando...</span>}
                                        </div>
                                    ) : (
                                        <Input
                                            placeholder="https://exemplo.com/imagem.jpg"
                                            value={imageUrl}
                                            onChange={e => setImageUrl(e.target.value)}
                                        />
                                    )}
                                    {imageUrl && (
                                        <div className="relative w-32 h-20 rounded-lg overflow-hidden border">
                                            <Image src={imageUrl} alt="Preview" fill className="object-cover" />
                                        </div>
                                    )}
                                </div>

                                {/* Video */}
                                <div className="space-y-2">
                                    <Label>Vídeo do Produto (Opcional)</Label>
                                    <div className="flex gap-2">
                                        <Button
                                            variant={videoInputType === 'upload' ? 'default' : 'outline'}
                                            size="sm"
                                            onClick={() => setVideoInputType('upload')}
                                            className="gap-1"
                                        >
                                            <Upload className="w-4 h-4" />
                                            Upload
                                        </Button>
                                        <Button
                                            variant={videoInputType === 'url' ? 'default' : 'outline'}
                                            size="sm"
                                            onClick={() => setVideoInputType('url')}
                                            className="gap-1"
                                        >
                                            <Youtube className="w-4 h-4" />
                                            YouTube/URL
                                        </Button>
                                    </div>
                                    {videoInputType === 'upload' ? (
                                        <input
                                            type="file"
                                            accept="video/*"
                                            onChange={e => handleFile(e, 'video')}
                                            className="text-sm"
                                        />
                                    ) : (
                                        <Input
                                            placeholder="https://youtube.com/watch?v=..."
                                            value={videoUrl}
                                            onChange={e => setVideoUrl(e.target.value)}
                                        />
                                    )}
                                </div>

                                {/* Price & Stock */}
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label>Preço (R$) *</Label>
                                        <Input
                                            type="number"
                                            step="0.01"
                                            placeholder="0.00"
                                            value={price || ''}
                                            onChange={e => setPrice(Number(e.target.value))}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Estoque *</Label>
                                        <Input
                                            type="number"
                                            placeholder="0"
                                            value={stock || ''}
                                            onChange={e => setStock(Number(e.target.value))}
                                        />
                                    </div>
                                </div>

                                {/* PIX Discount & Installments */}
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label>Desconto PIX (%)</Label>
                                        <Input
                                            type="number"
                                            placeholder="0"
                                            value={pixDiscount || ''}
                                            onChange={e => setPixDiscount(Number(e.target.value))}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Parcelamento</Label>
                                        <Input
                                            type="number"
                                            placeholder="1"
                                            value={installments || ''}
                                            onChange={e => setInstallments(Number(e.target.value))}
                                        />
                                    </div>
                                </div>

                                {/* Category */}
                                <div className="space-y-2">
                                    <Label>Categoria</Label>
                                    <Select value={categoryId} onValueChange={setCategoryId}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Selecione uma categoria" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {categories.map(cat => (
                                                <SelectItem key={cat.id} value={cat.id.toString()}>
                                                    {cat.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                {/* Brand & Supplier */}
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label>Marca</Label>
                                        <Select value={brandId} onValueChange={setBrandId}>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Selecione a marca" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="none">Nenhuma</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Fornecedor</Label>
                                        <Select value={supplierId} onValueChange={setSupplierId}>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Selecione o fornecedor" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="none">Nenhum</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                {/* Shipping Dimensions */}
                                <div className="space-y-4 p-4 bg-gray-50 rounded-lg border">
                                    <div className="flex items-center gap-2">
                                        <Truck className="w-4 h-4 text-blue-600" />
                                        <Package className="w-4 h-4 text-blue-600" />
                                        <span className="font-medium">Dimensões para Cálculo de Frete</span>
                                    </div>
                                    <p className="text-xs text-muted-foreground">
                                        Essas informações são usadas para calcular o frete automaticamente via SuperFrete (Correios, Jadlog, etc)
                                    </p>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label className="text-blue-600">Peso (kg)</Label>
                                            <Input
                                                placeholder="Ex: 0.5"
                                                value={weight}
                                                onChange={e => setWeight(e.target.value)}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-blue-600">Altura (cm)</Label>
                                            <Input
                                                placeholder="Ex: 10"
                                                value={height}
                                                onChange={e => setHeight(e.target.value)}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-blue-600">Largura (cm)</Label>
                                            <Input
                                                placeholder="Ex: 15"
                                                value={width}
                                                onChange={e => setWidth(e.target.value)}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-blue-600">Comprimento (cm)</Label>
                                            <Input
                                                placeholder="Ex: 20"
                                                value={length}
                                                onChange={e => setLength(e.target.value)}
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Dropshipping */}
                                <div className="p-4 bg-orange-50 rounded-lg border border-orange-200">
                                    <div className="flex items-start gap-3">
                                        <Checkbox
                                            checked={isDropshipping}
                                            onCheckedChange={(checked) => setIsDropshipping(checked === true)}
                                        />
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <span className="text-lg">📦</span>
                                                <span className="font-medium">Produto Dropshipping / Afiliado</span>
                                            </div>
                                            <p className="text-sm text-muted-foreground mt-1">
                                                Ative se este produto está em outro site/vitrine. O cliente será redirecionado para o link externo ao clicar em comprar.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Right Column - Tips */}
                            <div className="space-y-4">
                                <div className="p-4 bg-amber-50 rounded-lg border border-amber-200">
                                    <div className="flex items-start gap-2">
                                        <span className="text-amber-500">💡</span>
                                        <div>
                                            <h4 className="font-medium text-amber-800">Dica sobre Variações</h4>
                                            <p className="text-sm text-amber-700 mt-1">
                                                Após salvar o produto, você poderá adicionar variações como sabores, tamanhos e personalizações na aba "Variações".
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </TabsContent>

                    {/* Tab: Variations */}
                    <TabsContent value="variations" className="flex-1 overflow-y-auto mt-4">
                        <div className="flex items-center justify-center h-64 text-muted-foreground">
                            <div className="text-center">
                                <Package className="w-12 h-12 mx-auto text-gray-300 mb-4" />
                                <p>Gerencie as variações do produto aqui</p>
                                <p className="text-sm">Cores, tamanhos, sabores, etc.</p>
                            </div>
                        </div>
                    </TabsContent>

                    {/* Tab: Preview */}
                    <TabsContent value="preview" className="flex-1 overflow-y-auto mt-4">
                        <div className="flex items-center justify-center">
                            {/* Phone Mockup */}
                            <div className="relative w-[280px] h-[560px] bg-gray-900 rounded-[40px] p-3 shadow-2xl">
                                {/* Notch */}
                                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-gray-900 rounded-b-2xl z-10"></div>

                                {/* Screen */}
                                <div className="w-full h-full bg-white rounded-[32px] overflow-hidden">
                                    {/* Product Image */}
                                    <div className="relative h-[320px] bg-gray-200">
                                        {imageUrl ? (
                                            <Image src={imageUrl} alt="Preview" fill className="object-cover" />
                                        ) : (
                                            <div className="flex items-center justify-center h-full text-gray-400">
                                                <Package className="w-16 h-16" />
                                            </div>
                                        )}

                                        {/* Action Buttons */}
                                        <div className="absolute right-3 top-1/2 -translate-y-1/2 space-y-3">
                                            <div className="w-10 h-10 bg-white/80 backdrop-blur rounded-full flex items-center justify-center shadow">
                                                <span className="text-gray-600">♡</span>
                                            </div>
                                            <div className="w-10 h-10 bg-white/80 backdrop-blur rounded-full flex items-center justify-center shadow text-xs">
                                                0
                                            </div>
                                            <div className="w-10 h-10 bg-white/80 backdrop-blur rounded-full flex items-center justify-center shadow">
                                                <span className="text-gray-600">👁</span>
                                            </div>
                                            <div className="w-10 h-10 bg-white/80 backdrop-blur rounded-full flex items-center justify-center shadow text-xs">
                                                1
                                            </div>
                                        </div>

                                        {/* Chat Button */}
                                        <div className="absolute bottom-4 right-4 w-12 h-12 bg-green-500 rounded-full flex items-center justify-center shadow-lg">
                                            <span className="text-white text-lg">💬</span>
                                        </div>
                                    </div>

                                    {/* Product Info */}
                                    <div className="p-4 space-y-3">
                                        <h3 className="font-semibold text-gray-900 text-lg">
                                            {title || 'Nome do Produto'}
                                        </h3>
                                        <div className="inline-block px-3 py-1 bg-blue-900 text-white rounded-full text-sm font-medium">
                                            R$ {price.toFixed(2)}
                                        </div>
                                        <Button className="w-full bg-blue-900 hover:bg-blue-800 gap-2">
                                            <ShoppingCart className="w-4 h-4" />
                                            Comprar Agora
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </TabsContent>
                </Tabs>

                {/* Footer */}
                <div className="flex-shrink-0 pt-4 border-t mt-4">
                    <Button
                        onClick={handleSave}
                        disabled={saving}
                        className="w-full bg-blue-600 hover:bg-blue-700"
                    >
                        {saving ? 'Salvando...' : product ? 'Salvar Alterações' : 'Criar Produto'}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    )
}
