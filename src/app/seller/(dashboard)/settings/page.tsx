'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Checkbox } from '@/components/ui/checkbox'
import { Separator } from '@/components/ui/separator'
import { toast } from 'sonner'
import { Store, Clock, CreditCard, Palette, Share2, Save, Upload, Eye, MapPin } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'

// Types
interface StoreData {
    id: string
    name: string
    description: string
    category_id: string
    delivery_estimate: string
    whatsapp: string
    motoboy_whatsapp: string

    // Pix
    pix_key_type: string
    pix_key: string
    pix_instructions: string

    // Visual
    primary_color: string
    logo_url: string
    marketplace_logo_url: string
    banner_url: string

    // Socials
    facebook_url: string
    instagram_url: string
    twitter_url: string
    tiktok_url: string
    youtube_url: string

    // Payment Methods
    payment_pix: boolean
    payment_link: boolean
    payment_cash: boolean
    payment_card: boolean
    payment_mercadopago_active: boolean

    slug: string
    address_zipcode?: string
    address_street?: string
    address_number?: string
    address_complement?: string
    address_neighborhood?: string
    address_city?: string
    address_state?: string
}

interface StoreHour {
    id: string
    day_of_week: number
    open_time: string
    close_time: string
    is_closed: boolean
}

const CATEGORIES = [
    { id: 'cat-1', name: 'Eletrônicos' },
    { id: 'cat-2', name: 'Moda' },
    { id: 'cat-3', name: 'Casa e Decoração' },
    { id: 'cat-4', name: 'Esportes' },
    { id: 'cat-5', name: 'Livros' },
    { id: 'cat-6', name: 'Beleza' },
    { id: 'cat-7', name: 'Brinquedos' },
    { id: 'cat-8', name: 'Alimentos' }
]

const DAYS_OF_WEEK = [
    'Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'
]

export default function StoreSettingsPage() {
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [store, setStore] = useState<StoreData | null>(null)
    const [hours, setHours] = useState<StoreHour[]>([])

    useEffect(() => {
        fetchSettings()
    }, [])

    const fetchSettings = async () => {
        try {
            const res = await fetch('/api/seller/settings')
            if (res.ok) {
                const data = await res.json()
                // Convert integer booleans to actual booleans for frontend
                const processedStore = {
                    ...data,
                    payment_pix: !!data.payment_pix,
                    payment_link: !!data.payment_link,
                    payment_cash: !!data.payment_cash,
                    payment_card: !!data.payment_card,
                    payment_mercadopago_active: !!data.payment_mercadopago_active
                }
                setStore(processedStore)
                setHours(data.hours || [])
            }
        } catch (error) {
            toast.error('Erro ao carregar configurações')
        } finally {
            setLoading(false)
        }
    }

    const handleSave = async () => {
        if (!store) return
        setSaving(true)

        try {
            const res = await fetch('/api/seller/settings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    storeData: store,
                    hoursData: hours
                })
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

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, field: 'logo_url' | 'marketplace_logo_url' | 'banner_url') => {
        const file = e.target.files?.[0]
        if (!file) return

        const formData = new FormData()
        formData.append('file', file)

        // Map field names to simpler types for filenames
        let type = 'image'
        if (field === 'logo_url') type = 'logo'
        if (field === 'marketplace_logo_url') type = 'marketplace-logo'
        if (field === 'banner_url') type = 'banner'

        formData.append('type', type)

        const loadingToast = toast.loading('Enviando imagem...')

        try {
            const res = await fetch('/api/seller/upload', {
                method: 'POST',
                body: formData
            })

            if (!res.ok) throw new Error('Falha no upload')

            const data = await res.json()
            setStore(prev => prev ? { ...prev, [field]: data.url } : null)
            toast.dismiss(loadingToast)
            toast.success('Imagem enviada com sucesso!')
        } catch (error) {
            toast.dismiss(loadingToast)
            console.error('Upload failed:', error)
            toast.error(error instanceof Error ? error.message : 'Erro ao enviar imagem')
        }
    }

    const handleCepBlur = async (e: React.FocusEvent<HTMLInputElement>) => {
        const cep = e.target.value.replace(/\D/g, '')
        if (cep.length !== 8 || !store) return

        try {
            const loadingToast = toast.loading('Buscando endereço...')
            const res = await fetch(`https://viacep.com.br/ws/${cep}/json/`)
            const data = await res.json()

            if (data.erro) {
                toast.dismiss(loadingToast)
                toast.error('CEP não encontrado')
                return
            }

            setStore(prev => prev ? {
                ...prev,
                address_zipcode: cep,
                address_street: data.logradouro,
                address_neighborhood: data.bairro,
                address_city: data.localidade,
                address_state: data.uf
            } : null)

            toast.dismiss(loadingToast)
            toast.success('Endereço encontrado!')
        } catch (error) {
            toast.error('Erro ao buscar CEP')
        }
    }

    if (loading) return <div className="p-8 text-center">Carregando...</div>
    if (!store) return <div className="p-8 text-center">Loja não encontrada</div>

    return (
        <div className="space-y-8 max-w-[1400px] mx-auto pb-12">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-4xl font-extrabold text-[#1a1a1a] tracking-tight">Minha Loja</h1>
                    <p className="text-lg text-gray-500 mt-2">Configure as informações e visual da sua loja</p>
                </div>
                <div className="flex gap-3">
                    <Link href={`/loja/${store.slug}`} target="_blank">
                        <Button variant="outline" className="h-12 px-6 rounded-2xl border-gray-200 text-gray-700 font-medium hover:bg-gray-50 gap-2">
                            <Eye className="w-5 h-5" />
                            Ver Loja
                        </Button>
                    </Link>

                    <Button onClick={handleSave} disabled={saving} className="h-12 px-8 rounded-2xl bg-[#57BCA5] hover:bg-[#4aa892] text-white shadow-md hover:shadow-lg transition-all hover:-translate-y-0.5 gap-2 font-bold text-base">
                        <Save className="w-5 h-5" />
                        {saving ? 'Salvando...' : 'Salvar Alterações'}
                    </Button>
                </div>
            </div>

            <Tabs defaultValue="dados" className="space-y-8">
                <TabsList className="bg-white/80 backdrop-blur border border-gray-100 p-2 rounded-[2rem] h-auto w-full justify-start overflow-x-auto shadow-sm gap-2">
                    <TabsTrigger value="dados" className="flex-1 data-[state=active]:bg-[#57BCA5] data-[state=active]:text-white data-[state=active]:shadow-md py-4 rounded-2xl gap-2 text-gray-600 font-bold transition-all text-base">
                        <Store className="w-5 h-5" /> Dados da Loja
                    </TabsTrigger>
                    <TabsTrigger value="endereco" className="flex-1 data-[state=active]:bg-[#57BCA5] data-[state=active]:text-white data-[state=active]:shadow-md py-4 rounded-2xl gap-2 text-gray-600 font-bold transition-all text-base">
                        <MapPin className="w-5 h-5" /> Endereço
                    </TabsTrigger>
                    <TabsTrigger value="horarios" className="flex-1 data-[state=active]:bg-[#57BCA5] data-[state=active]:text-white data-[state=active]:shadow-md py-4 rounded-2xl gap-2 text-gray-600 font-bold transition-all text-base">
                        <Clock className="w-5 h-5" /> Horários
                    </TabsTrigger>
                    <TabsTrigger value="pagamentos" className="flex-1 data-[state=active]:bg-[#57BCA5] data-[state=active]:text-white data-[state=active]:shadow-md py-4 rounded-2xl gap-2 text-gray-600 font-bold transition-all text-base">
                        <CreditCard className="w-5 h-5" /> Pagamentos
                    </TabsTrigger>
                    <TabsTrigger value="visual" className="flex-1 data-[state=active]:bg-[#57BCA5] data-[state=active]:text-white data-[state=active]:shadow-md py-4 rounded-2xl gap-2 text-gray-600 font-bold transition-all text-base">
                        <Palette className="w-5 h-5" /> Visual
                    </TabsTrigger>
                    <TabsTrigger value="social" className="flex-1 data-[state=active]:bg-[#57BCA5] data-[state=active]:text-white data-[state=active]:shadow-md py-4 rounded-2xl gap-2 text-gray-600 font-bold transition-all text-base">
                        <Share2 className="w-5 h-5" /> Redes Sociais
                    </TabsTrigger>
                </TabsList>

                {/* Tab: Dados da Loja */}
                <TabsContent value="dados">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <Card className="lg:col-span-2">
                            <CardHeader>
                                <CardTitle>Informações Básicas</CardTitle>
                                <CardDescription>Nome, descrição e dados de contato</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-2">
                                    <Label>Nome da Loja</Label>
                                    <Input value={store.name} onChange={e => setStore({ ...store, name: e.target.value })} />
                                </div>
                                <div className="space-y-2">
                                    <Label>Descrição</Label>
                                    <Textarea
                                        value={store.description || ''}
                                        onChange={e => setStore({ ...store, description: e.target.value })}
                                        placeholder="Conte um pouco sobre sua loja..."
                                        rows={3}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Categoria Principal</Label>
                                    <Select value={store.category_id || ''} onValueChange={v => setStore({ ...store, category_id: v })}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Selecione uma categoria" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {CATEGORIES.map(cat => (
                                                <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label>Estimativa de Entrega</Label>
                                    <Input
                                        value={store.delivery_estimate || ''}
                                        onChange={e => setStore({ ...store, delivery_estimate: e.target.value })}
                                        placeholder="Ex: 30-45 min"
                                    />
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label>WhatsApp da Loja</Label>
                                        <Input
                                            value={store.whatsapp || ''}
                                            onChange={e => setStore({ ...store, whatsapp: e.target.value })}
                                            placeholder="Apenas números"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>WhatsApp do Motoboy</Label>
                                        <Input
                                            value={store.motoboy_whatsapp || ''}
                                            onChange={e => setStore({ ...store, motoboy_whatsapp: e.target.value })}
                                            placeholder="Opcional"
                                        />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Preview Card */}
                        <div className="space-y-4">
                            <div className="bg-white p-4 rounded-xl border shadow-sm">
                                <h3 className="font-semibold mb-3 text-sm">Preview da Loja</h3>
                                <div className="border rounded-lg overflow-hidden bg-gray-50">
                                    <div className="h-24 bg-gray-200 relative">
                                        {store.banner_url && (
                                            <Image src={store.banner_url} alt="Banner" fill className="object-cover" />
                                        )}
                                    </div>
                                    <div className="px-4 pb-4 -mt-8 relative">
                                        <div className="w-16 h-16 rounded-full border-4 border-white bg-white overflow-hidden relative shadow-sm">
                                            {store.logo_url ? (
                                                <Image src={store.logo_url} alt="Logo" fill className="object-cover" />
                                            ) : (
                                                <div className="w-full h-full bg-gray-100 flex items-center justify-center text-xs text-gray-400">Logo</div>
                                            )}
                                        </div>
                                        <div className="mt-2">
                                            <h4 className="font-bold text-gray-900">{store.name || 'Nome da Loja'}</h4>
                                            <p className="text-xs text-gray-500 line-clamp-2">{store.description || 'Descrição da loja...'}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </TabsContent>



                {/* Tab: Endereço */}
                <TabsContent value="endereco">
                    <Card>
                        <CardHeader>
                            <CardTitle>Endereço da Loja</CardTitle>
                            <CardDescription>Endereço utilizado para calcular o frete</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <Label>CEP</Label>
                                    <Input
                                        value={store.address_zipcode || ''}
                                        onChange={e => setStore({ ...store, address_zipcode: e.target.value })}
                                        onBlur={handleCepBlur}
                                        placeholder="00000-000"
                                        maxLength={9}
                                    />
                                    <p className="text-xs text-muted-foreground">Digite para buscar automaticamente</p>
                                </div>
                                <div className="space-y-2">
                                    <Label>Estado (UF)</Label>
                                    <Input
                                        value={store.address_state || ''}
                                        onChange={e => setStore({ ...store, address_state: e.target.value })}
                                        maxLength={2}
                                    />
                                </div>
                                <div className="space-y-2 md:col-span-2">
                                    <Label>Cidade</Label>
                                    <Input
                                        value={store.address_city || ''}
                                        onChange={e => setStore({ ...store, address_city: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2 md:col-span-2">
                                    <Label>Logradouro (Rua, Av...)</Label>
                                    <Input
                                        value={store.address_street || ''}
                                        onChange={e => setStore({ ...store, address_street: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Número</Label>
                                    <Input
                                        value={store.address_number || ''}
                                        onChange={e => setStore({ ...store, address_number: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Bairro</Label>
                                    <Input
                                        value={store.address_neighborhood || ''}
                                        onChange={e => setStore({ ...store, address_neighborhood: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2 md:col-span-2">
                                    <Label>Complemento</Label>
                                    <Input
                                        value={store.address_complement || ''}
                                        onChange={e => setStore({ ...store, address_complement: e.target.value })}
                                        placeholder="Ex: Sala 101, Ao lado do mercado..."
                                    />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Tab: Horários */}
                <TabsContent value="horarios">
                    <Card>
                        <CardHeader>
                            <CardTitle>Horário de Funcionamento</CardTitle>
                            <CardDescription>Configure os dias e horários em que sua loja aceita pedidos</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {hours.map((hour, index) => (
                                <div key={hour.day_of_week} className="flex items-center gap-4 p-3 border rounded-lg hover:bg-gray-50 bg-white">
                                    <div className="w-32 font-medium flex items-center gap-2">
                                        <Checkbox
                                            checked={!hour.is_closed}
                                            onCheckedChange={(checked) => {
                                                const newHours = [...hours]
                                                newHours[index].is_closed = !checked
                                                setHours(newHours)
                                            }}
                                        />
                                        {DAYS_OF_WEEK[index]}
                                    </div>
                                    {hour.is_closed ? (
                                        <div className="text-gray-400 text-sm italic py-2">Fechado</div>
                                    ) : (
                                        <div className="flex items-center gap-2 flex-1">
                                            <span className="text-sm text-gray-500">Abre:</span>
                                            <Input
                                                type="time"
                                                className="w-24"
                                                value={hour.open_time}
                                                onChange={e => {
                                                    const newHours = [...hours]
                                                    newHours[index].open_time = e.target.value
                                                    setHours(newHours)
                                                }}
                                            />
                                            <span className="text-sm text-gray-500 ml-4">Fecha:</span>
                                            <Input
                                                type="time"
                                                className="w-24"
                                                value={hour.close_time}
                                                onChange={e => {
                                                    const newHours = [...hours]
                                                    newHours[index].close_time = e.target.value
                                                    setHours(newHours)
                                                }}
                                            />
                                        </div>
                                    )}
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Tab: Pagamentos */}
                <TabsContent value="pagamentos">
                    <Card>
                        <CardHeader>
                            <CardTitle>Formas de Pagamento</CardTitle>
                            <CardDescription>Selecione as formas de pagamento que você aceita</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="grid grid-cols-2 gap-4">
                                <div className={`border rounded-lg p-4 flex items-center gap-3 cursor-pointer transition-colors ${store.payment_pix ? 'border-primary bg-primary/5' : 'hover:border-gray-300'}`} onClick={() => setStore({ ...store, payment_pix: !store.payment_pix })}>
                                    <Checkbox checked={store.payment_pix} />
                                    <span>PIX</span>
                                </div>
                                <div className={`border rounded-lg p-4 flex items-center gap-3 cursor-pointer transition-colors ${store.payment_link ? 'border-primary bg-primary/5' : 'hover:border-gray-300'}`} onClick={() => setStore({ ...store, payment_link: !store.payment_link })}>
                                    <Checkbox checked={store.payment_link} />
                                    <span>Link de Pagamento</span>
                                </div>
                                <div className={`border rounded-lg p-4 flex items-center gap-3 cursor-pointer transition-colors ${store.payment_cash ? 'border-primary bg-primary/5' : 'hover:border-gray-300'}`} onClick={() => setStore({ ...store, payment_cash: !store.payment_cash })}>
                                    <Checkbox checked={store.payment_cash} />
                                    <span>Dinheiro</span>
                                </div>
                                <div className={`border rounded-lg p-4 flex items-center gap-3 cursor-pointer transition-colors ${store.payment_card ? 'border-primary bg-primary/5' : 'hover:border-gray-300'}`} onClick={() => setStore({ ...store, payment_card: !store.payment_card })}>
                                    <Checkbox checked={store.payment_card} />
                                    <span>Cartão na Entrega</span>
                                </div>
                            </div>

                            <Separator />

                            {/* PIX Config */}
                            <div className="bg-green-50/50 border border-green-100 rounded-xl p-6 space-y-4">
                                <h3 className="font-semibold text-green-800 flex items-center gap-2">
                                    <div className="w-2 h-2 rounded-full bg-green-500" />
                                    Configuração do PIX
                                </h3>

                                <div className="space-y-2">
                                    <Label>Tipo de Chave PIX</Label>
                                    <Select value={store.pix_key_type || 'cpf'} onValueChange={v => setStore({ ...store, pix_key_type: v })}>
                                        <SelectTrigger className="bg-white">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="cpf">CPF</SelectItem>
                                            <SelectItem value="cnpj">CNPJ</SelectItem>
                                            <SelectItem value="email">E-mail</SelectItem>
                                            <SelectItem value="phone">Celular</SelectItem>
                                            <SelectItem value="random">Chave Aleatória</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label>Chave PIX</Label>
                                    <Input
                                        value={store.pix_key || ''}
                                        onChange={e => setStore({ ...store, pix_key: e.target.value })}
                                        className="bg-white"
                                        placeholder="Digite sua chave PIX"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label>Instruções de Pagamento (Opcional)</Label>
                                    <Textarea
                                        value={store.pix_instructions || ''}
                                        onChange={e => setStore({ ...store, pix_instructions: e.target.value })}
                                        className="bg-white"
                                        placeholder="Ex: Envie o comprovante via WhatsApp..."
                                    />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Tab: Visual */}
                <TabsContent value="visual">
                    <Card>
                        <CardHeader>
                            <CardTitle>Personalização Visual</CardTitle>
                            <CardDescription>Logo, banners e cores da sua loja</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="space-y-2">
                                <Label>Cor Principal</Label>
                                <div className="flex gap-2">
                                    <Input
                                        type="color"
                                        value={store.primary_color || '#000000'}
                                        onChange={e => setStore({ ...store, primary_color: e.target.value })}
                                        className="w-12 h-10 p-1 cursor-pointer"
                                    />
                                    <Input
                                        value={store.primary_color || '#000000'}
                                        onChange={e => setStore({ ...store, primary_color: e.target.value })}
                                        className="flex-1 font-mono uppercase"
                                    />
                                </div>
                            </div>

                            <div className="space-y-4">
                                <Label>Logo da Loja</Label>
                                <div className="flex items-center gap-6 p-4 border rounded-xl bg-gray-50/50">
                                    <div className="relative w-24 h-24 border-2 border-dashed border-gray-300 rounded-xl overflow-hidden bg-white flex items-center justify-center group hover:border-blue-500 transition-colors">
                                        {store.logo_url ? (
                                            <Image src={store.logo_url} alt="Logo" fill className="object-cover" />
                                        ) : (
                                            <Store className="w-8 h-8 text-gray-300" />
                                        )}
                                    </div>
                                    <div className="flex-1 space-y-2">
                                        <div className="flex items-center gap-3">
                                            <Label
                                                htmlFor="upload-logo"
                                                className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg font-medium text-sm text-gray-700 hover:bg-gray-50 hover:text-blue-600 transition-all shadow-sm active:scale-95"
                                            >
                                                <Upload className="w-4 h-4" />
                                                Escolher Logo
                                            </Label>
                                            <Input
                                                id="upload-logo"
                                                type="file"
                                                accept="image/png, image/jpeg, image/jpg, image/webp"
                                                className="hidden"
                                                onChange={(e) => handleImageUpload(e, 'logo_url')}
                                            />
                                        </div>
                                        <p className="text-xs text-gray-500">Recomendado: 500x500px (JPG, PNG)</p>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Tab: Redes Sociais */}
                <TabsContent value="social">
                    <Card>
                        <CardHeader>
                            <CardTitle>Redes Sociais</CardTitle>
                            <CardDescription>Conecte suas redes sociais</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label>Facebook</Label>
                                <Input
                                    value={store.facebook_url || ''}
                                    onChange={e => setStore({ ...store, facebook_url: e.target.value })}
                                    placeholder="https://facebook.com/suapagina"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Instagram</Label>
                                <Input
                                    value={store.instagram_url || ''}
                                    onChange={e => setStore({ ...store, instagram_url: e.target.value })}
                                    placeholder="https://instagram.com/seuperfil"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Twitter / X</Label>
                                <Input
                                    value={store.twitter_url || ''}
                                    onChange={e => setStore({ ...store, twitter_url: e.target.value })}
                                    placeholder="https://twitter.com/seuperfil"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>TikTok</Label>
                                <Input
                                    value={store.tiktok_url || ''}
                                    onChange={e => setStore({ ...store, tiktok_url: e.target.value })}
                                    placeholder="https://tiktok.com/@seuperfil"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>YouTube</Label>
                                <Input
                                    value={store.youtube_url || ''}
                                    onChange={e => setStore({ ...store, youtube_url: e.target.value })}
                                    placeholder="https://youtube.com/@seucanal"
                                />
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div >
    )
}
