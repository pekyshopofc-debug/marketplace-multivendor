'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { toast } from 'sonner'
import { Plus, Trash2, ArrowUp, ArrowDown, Save, Edit } from 'lucide-react'

interface Section {
    id: string
    title: string
    type: 'featured_products' | 'category_carousel' | 'banner'
    order_index: number
    is_active: boolean
    configuration: any
}

export default function HomepageSectionsPage() {
    const [sections, setSections] = useState<Section[]>([])
    const [loading, setLoading] = useState(true)
    const [editingSection, setEditingSection] = useState<Partial<Section> | null>(null)
    const [isDialogOpen, setIsDialogOpen] = useState(false)

    useEffect(() => {
        fetchSections()
    }, [])

    const fetchSections = async () => {
        try {
            const res = await fetch('/api/admin/marketplace/sections')
            if (res.ok) {
                const data = await res.json()
                setSections(data)
            }
        } catch (error) {
            toast.error('Erro ao carregar seções')
        } finally {
            setLoading(false)
        }
    }

    const handleSave = async () => {
        if (!editingSection?.title) {
            toast.error('O título é obrigatório')
            return
        }

        try {
            const method = editingSection.id ? 'PUT' : 'POST'
            const res = await fetch('/api/admin/marketplace/sections', {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(editingSection)
            })

            if (res.ok) {
                toast.success('Seção salva com sucesso!')
                setIsDialogOpen(false)
                setEditingSection(null)
                fetchSections()
            } else {
                toast.error('Erro ao salvar seção')
            }
        } catch (error) {
            toast.error('Erro ao processar requisição')
        }
    }

    const handleDelete = async (id: string) => {
        if (!confirm('Tem certeza que deseja remover esta seção?')) return

        try {
            const res = await fetch(`/api/admin/marketplace/sections?id=${id}`, {
                method: 'DELETE'
            })

            if (res.ok) {
                toast.success('Seção removida')
                fetchSections()
            }
        } catch (error) {
            toast.error('Erro ao remover')
        }
    }

    const moveSection = async (index: number, direction: 'up' | 'down') => {
        const newSections = [...sections]
        const targetIndex = direction === 'up' ? index - 1 : index + 1

        if (targetIndex < 0 || targetIndex >= newSections.length) return

        // Swap order in UI first
        const temp = newSections[index]
        newSections[index] = newSections[targetIndex]
        newSections[targetIndex] = temp

        // Update order_index property
        newSections.forEach((s, i) => s.order_index = i)
        setSections(newSections)

        // Sync with backend (simple approach: update all)
        // In prod, better to have a bulk update endpoint
        for (const section of newSections) {
            await fetch('/api/admin/marketplace/sections', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(section)
            })
        }
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Gerenciar Seções da Home</h1>
                    <p className="text-gray-500">Adicione ou reordene as vitrines da página inicial.</p>
                </div>
                <Button onClick={() => {
                    setEditingSection({ title: '', type: 'featured_products', is_active: true, order_index: sections.length, configuration: { limit: 10, sort: 'priority_desc' } })
                    setIsDialogOpen(true)
                }} className="bg-[#2E7D32]">
                    <Plus className="w-4 h-4 mr-2" /> Nova Seção
                </Button>
            </div>

            {/* Editor Area (Simple Inline for now) */}
            {isDialogOpen && editingSection && (
                <Card className="border-2 border-[#2E7D32]/20 shadow-md">
                    <CardHeader>
                        <CardTitle>{editingSection.id ? 'Editar Seção' : 'Criar Nova Seção'}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Título (Ex: Ofertas Relâmpago)</Label>
                                <Input
                                    value={editingSection.title}
                                    onChange={(e) => setEditingSection({ ...editingSection, title: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Tipo de Seção</Label>
                                <Select
                                    value={editingSection.type}
                                    onValueChange={(val: any) => setEditingSection({ ...editingSection, type: val })}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="featured_products">Carrossel de Produtos</SelectItem>
                                        <SelectItem value="category_row">Lista de Categorias</SelectItem>
                                        <SelectItem value="banner">Banner Promocional</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        {/* Configuration Fields based on Type */}
                        {editingSection.type === 'featured_products' && (
                            <div className="bg-gray-50 p-3 rounded-lg space-y-3">
                                <p className="text-sm font-semibold text-gray-700">Configuração do Carrossel</p>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label>Limite de Produtos</Label>
                                        <Input
                                            type="number"
                                            value={editingSection.configuration?.limit || 10}
                                            onChange={(e) => setEditingSection({
                                                ...editingSection,
                                                configuration: { ...editingSection.configuration, limit: Number(e.target.value) }
                                            })}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Ordenação</Label>
                                        <Select
                                            value={editingSection.configuration?.sort || 'priority_desc'}
                                            onValueChange={(val) => setEditingSection({
                                                ...editingSection,
                                                configuration: { ...editingSection.configuration, sort: val }
                                            })}
                                        >
                                            <SelectTrigger><SelectValue /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="priority_desc">Mais Relevantes</SelectItem>
                                                <SelectItem value="price_asc">Menor Preço</SelectItem>
                                                <SelectItem value="price_desc">Maior Preço</SelectItem>
                                                <SelectItem value="created_at_desc">Mais Recentes</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className="flex justify-end gap-2">
                            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancelar</Button>
                            <Button onClick={handleSave} className="bg-[#2E7D32]">Salvar</Button>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* List */}
            <div className="space-y-4">
                {sections.map((section, index) => (
                    <Card key={section.id} className="hover:shadow-md transition-shadow">
                        <CardContent className="flex items-center justify-between p-4">
                            <div className="flex items-center gap-4">
                                <span className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center font-bold text-gray-500">
                                    {index + 1}
                                </span>
                                <div>
                                    <h3 className="font-bold text-lg">{section.title}</h3>
                                    <p className="text-sm text-gray-500">Tipo: {section.type === 'featured_products' ? 'Carrossel de Produtos' : section.type}</p>
                                </div>
                            </div>

                            <div className="flex items-center gap-2">
                                <div className="flex flex-col gap-1 mr-4">
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-6 w-6"
                                        disabled={index === 0}
                                        onClick={() => moveSection(index, 'up')}
                                    >
                                        <ArrowUp className="w-4 h-4" />
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-6 w-6"
                                        disabled={index === sections.length - 1}
                                        onClick={() => moveSection(index, 'down')}
                                    >
                                        <ArrowDown className="w-4 h-4" />
                                    </Button>
                                </div>

                                <Switch
                                    checked={section.is_active}
                                    onCheckedChange={async (val) => {
                                        // Update local
                                        const newSections = [...sections]
                                        newSections[index].is_active = val
                                        setSections(newSections)
                                        // Update server
                                        await fetch('/api/admin/marketplace/sections', {
                                            method: 'PUT',
                                            body: JSON.stringify(newSections[index])
                                        })
                                    }}
                                />

                                <Button size="icon" variant="outline" onClick={() => {
                                    setEditingSection(section)
                                    setIsDialogOpen(true)
                                }}>
                                    <Edit className="w-4 h-4" />
                                </Button>
                                <Button size="icon" variant="destructive" onClick={() => handleDelete(section.id)}>
                                    <Trash2 className="w-4 h-4" />
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                ))}

                {sections.length === 0 && !loading && (
                    <div className="text-center py-10 text-gray-500">
                        Nenhuma seção configurada. Adicione a primeira!
                    </div>
                )}
            </div>
        </div>
    )
}
