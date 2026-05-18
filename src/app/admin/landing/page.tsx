'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
    Layers,
    Image,
    Type,
    Star,
    MessageSquare,
    Save,
    RefreshCw,
    Check,
    Plus,
    Eye,
    Trash2,
    GripVertical,
    Upload
} from 'lucide-react'

interface Banner {
    id: string
    title: string
    imageUrl: string
    linkUrl: string
    isActive: boolean
}

interface Testimonial {
    id: string
    author: string
    role: string
    content: string
    rating: number
    isActive: boolean
}

const mockBanners: Banner[] = [
    { id: '1', title: 'Promoção de Verão', imageUrl: '/banner1.jpg', linkUrl: '/promocao', isActive: true },
    { id: '2', title: 'Novos Lojistas', imageUrl: '/banner2.jpg', linkUrl: '/cadastro', isActive: true },
    { id: '3', title: 'Black Friday', imageUrl: '/banner3.jpg', linkUrl: '/black-friday', isActive: false },
]

const mockTestimonials: Testimonial[] = [
    { id: '1', author: 'Maria Santos', role: 'Lojista Premium', content: 'Excelente plataforma! Minhas vendas aumentaram 200% desde que comecei.', rating: 5, isActive: true },
    { id: '2', author: 'João Silva', role: 'Lojista Básico', content: 'Suporte muito bom e fácil de usar. Recomendo!', rating: 5, isActive: true },
    { id: '3', author: 'Ana Costa', role: 'Lojista Profissional', content: 'A melhor decisão que tomei para meu negócio online.', rating: 4, isActive: true },
]

export default function LandingPage() {
    const [loading, setLoading] = useState(false)
    const [saved, setSaved] = useState(false)
    const [banners, setBanners] = useState(mockBanners)
    const [testimonials, setTestimonials] = useState(mockTestimonials)

    const [heroSettings, setHeroSettings] = useState({
        title: 'O Marketplace que Impulsiona seu Negócio',
        subtitle: 'Comece a vender online hoje mesmo com a plataforma mais completa do Brasil',
        ctaText: 'Criar Minha Loja Grátis',
        ctaLink: '/cadastro',
        showStats: true,
        showTestimonials: true,
    })

    const handleSave = async () => {
        setLoading(true)
        await new Promise(resolve => setTimeout(resolve, 1000))
        setLoading(false)
        setSaved(true)
        setTimeout(() => setSaved(false), 3000)
    }

    const toggleBanner = (id: string) => {
        setBanners(banners.map(b => b.id === id ? { ...b, isActive: !b.isActive } : b))
    }

    const toggleTestimonial = (id: string) => {
        setTestimonials(testimonials.map(t => t.id === id ? { ...t, isActive: !t.isActive } : t))
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Gerenciar Landing Page</h1>
                    <p className="text-gray-500 mt-1">Personalize a página inicial do marketplace</p>
                </div>
                <div className="flex gap-3">
                    <Button variant="outline">
                        <Eye className="w-4 h-4 mr-2" />
                        Visualizar
                    </Button>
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
            </div>

            <Tabs defaultValue="hero" className="space-y-6">
                <TabsList className="bg-white border">
                    <TabsTrigger value="hero" className="gap-2">
                        <Type className="w-4 h-4" />
                        Hero Section
                    </TabsTrigger>
                    <TabsTrigger value="banners" className="gap-2">
                        <Image className="w-4 h-4" />
                        Banners
                    </TabsTrigger>
                    <TabsTrigger value="testimonials" className="gap-2">
                        <MessageSquare className="w-4 h-4" />
                        Depoimentos
                    </TabsTrigger>
                    <TabsTrigger value="sections" className="gap-2">
                        <Layers className="w-4 h-4" />
                        Seções
                    </TabsTrigger>
                </TabsList>

                {/* Hero Section Tab */}
                <TabsContent value="hero">
                    <Card>
                        <CardHeader>
                            <CardTitle>Configurações do Hero</CardTitle>
                            <CardDescription>Personalize a seção principal da landing page</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="grid grid-cols-1 gap-6">
                                <div className="space-y-2">
                                    <Label>Título Principal</Label>
                                    <Input
                                        value={heroSettings.title}
                                        onChange={(e) => setHeroSettings({ ...heroSettings, title: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Subtítulo</Label>
                                    <Input
                                        value={heroSettings.subtitle}
                                        onChange={(e) => setHeroSettings({ ...heroSettings, subtitle: e.target.value })}
                                    />
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <Label>Texto do Botão CTA</Label>
                                        <Input
                                            value={heroSettings.ctaText}
                                            onChange={(e) => setHeroSettings({ ...heroSettings, ctaText: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Link do Botão CTA</Label>
                                        <Input
                                            value={heroSettings.ctaLink}
                                            onChange={(e) => setHeroSettings({ ...heroSettings, ctaLink: e.target.value })}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="pt-6 border-t space-y-4">
                                <h4 className="font-medium text-gray-900">Elementos Visíveis</h4>
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="font-medium text-gray-900">Mostrar Estatísticas</p>
                                        <p className="text-sm text-gray-500">Exibe contadores de lojas, produtos e vendas</p>
                                    </div>
                                    <Switch
                                        checked={heroSettings.showStats}
                                        onCheckedChange={(checked) => setHeroSettings({ ...heroSettings, showStats: checked })}
                                    />
                                </div>
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="font-medium text-gray-900">Mostrar Depoimentos</p>
                                        <p className="text-sm text-gray-500">Exibe depoimentos de lojistas</p>
                                    </div>
                                    <Switch
                                        checked={heroSettings.showTestimonials}
                                        onCheckedChange={(checked) => setHeroSettings({ ...heroSettings, showTestimonials: checked })}
                                    />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Banners Tab */}
                <TabsContent value="banners">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div>
                                <CardTitle>Banners Promocionais</CardTitle>
                                <CardDescription>Gerencie os banners exibidos na página inicial</CardDescription>
                            </div>
                            <Button>
                                <Plus className="w-4 h-4 mr-2" />
                                Novo Banner
                            </Button>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {banners.map((banner) => (
                                    <div key={banner.id} className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
                                        <GripVertical className="w-5 h-5 text-gray-400 cursor-grab" />
                                        <div className="w-32 h-20 bg-gray-200 rounded-lg flex items-center justify-center">
                                            <Image className="w-8 h-8 text-gray-400" />
                                        </div>
                                        <div className="flex-1">
                                            <p className="font-medium text-gray-900">{banner.title}</p>
                                            <p className="text-sm text-gray-500">{banner.linkUrl}</p>
                                        </div>
                                        <Switch
                                            checked={banner.isActive}
                                            onCheckedChange={() => toggleBanner(banner.id)}
                                        />
                                        <Button variant="ghost" size="sm" className="text-red-600">
                                            <Trash2 className="w-4 h-4" />
                                        </Button>
                                    </div>
                                ))}

                                <div className="border-2 border-dashed rounded-lg p-8 text-center">
                                    <Upload className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                                    <p className="text-gray-500 mb-3">Arraste imagens ou clique para fazer upload</p>
                                    <Button variant="outline">Escolher Arquivos</Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Testimonials Tab */}
                <TabsContent value="testimonials">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div>
                                <CardTitle>Depoimentos</CardTitle>
                                <CardDescription>Gerencie os depoimentos de lojistas</CardDescription>
                            </div>
                            <Button>
                                <Plus className="w-4 h-4 mr-2" />
                                Novo Depoimento
                            </Button>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {testimonials.map((testimonial) => (
                                    <div key={testimonial.id} className="p-4 bg-gray-50 rounded-lg">
                                        <div className="flex items-start justify-between mb-3">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                                                    <span className="text-primary font-medium">{testimonial.author.charAt(0)}</span>
                                                </div>
                                                <div>
                                                    <p className="font-medium text-gray-900">{testimonial.author}</p>
                                                    <p className="text-sm text-gray-500">{testimonial.role}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <div className="flex">
                                                    {[...Array(5)].map((_, i) => (
                                                        <Star
                                                            key={i}
                                                            className={`w-4 h-4 ${i < testimonial.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`}
                                                        />
                                                    ))}
                                                </div>
                                                <Switch
                                                    checked={testimonial.isActive}
                                                    onCheckedChange={() => toggleTestimonial(testimonial.id)}
                                                />
                                            </div>
                                        </div>
                                        <p className="text-gray-600 italic">"{testimonial.content}"</p>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Sections Tab */}
                <TabsContent value="sections">
                    <Card>
                        <CardHeader>
                            <CardTitle>Seções da Página</CardTitle>
                            <CardDescription>Ative, desative ou reordene as seções da landing page</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-3">
                                {[
                                    { name: 'Hero Section', enabled: true },
                                    { name: 'Categorias em Destaque', enabled: true },
                                    { name: 'Produtos Populares', enabled: true },
                                    { name: 'Como Funciona', enabled: true },
                                    { name: 'Planos e Preços', enabled: true },
                                    { name: 'Depoimentos', enabled: true },
                                    { name: 'FAQ', enabled: false },
                                    { name: 'Newsletter', enabled: true },
                                ].map((section, index) => (
                                    <div key={index} className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
                                        <GripVertical className="w-5 h-5 text-gray-400 cursor-grab" />
                                        <span className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-sm font-medium text-gray-600">
                                            {index + 1}
                                        </span>
                                        <p className="flex-1 font-medium text-gray-900">{section.name}</p>
                                        <Switch checked={section.enabled} />
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    )
}
