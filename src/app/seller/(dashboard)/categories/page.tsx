"use client"

import { useEffect, useState } from 'react'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Plus, Search, Pencil, Trash2, X, Loader2 } from 'lucide-react'
import { toast } from 'sonner'

interface ProductCategory {
    id: string
    name: string
    slug: string
    description: string | null
    icon: string | null
    store_id: string | null
    is_active: number
    display_order: number
}

export default function CategoriesPage() {
    const [query, setQuery] = useState('')
    const [categories, setCategories] = useState<ProductCategory[]>([])
    const [loading, setLoading] = useState(true)

    // Dialog states
    const [dialogOpen, setDialogOpen] = useState(false)
    const [dialogMode, setDialogMode] = useState<'create' | 'edit'>('create')
    const [selectedCategory, setSelectedCategory] = useState<ProductCategory | null>(null)
    const [formData, setFormData] = useState({ name: '', description: '', icon: '' })
    const [saving, setSaving] = useState(false)

    // Delete confirmation
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
    const [categoryToDelete, setCategoryToDelete] = useState<ProductCategory | null>(null)
    const [deleting, setDeleting] = useState(false)

    const fetchCategories = async () => {
        try {
            const res = await fetch('/api/seller/product-categories')
            if (res.ok) {
                const data = await res.json()
                setCategories(data)
            }
        } catch (e) {
            console.error('fetch categories', e)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchCategories()
    }, [])

    const filteredCategories = categories.filter(c =>
        c.name.toLowerCase().includes(query.toLowerCase()) ||
        c.description?.toLowerCase().includes(query.toLowerCase())
    )

    const globalCategories = filteredCategories.filter(c => c.store_id === null)
    const storeCategories = filteredCategories.filter(c => c.store_id !== null)

    const openCreateDialog = () => {
        setFormData({ name: '', description: '', icon: '' })
        setSelectedCategory(null)
        setDialogMode('create')
        setDialogOpen(true)
    }

    const openEditDialog = (category: ProductCategory) => {
        setFormData({
            name: category.name,
            description: category.description || '',
            icon: category.icon || ''
        })
        setSelectedCategory(category)
        setDialogMode('edit')
        setDialogOpen(true)
    }

    const openDeleteDialog = (category: ProductCategory) => {
        setCategoryToDelete(category)
        setDeleteDialogOpen(true)
    }

    const handleSave = async () => {
        if (!formData.name.trim()) {
            toast.error('Nome é obrigatório')
            return
        }

        setSaving(true)
        try {
            const url = dialogMode === 'create'
                ? '/api/seller/product-categories'
                : `/api/seller/product-categories/${selectedCategory?.id}`

            const res = await fetch(url, {
                method: dialogMode === 'create' ? 'POST' : 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            })

            if (!res.ok) {
                const data = await res.json()
                throw new Error(data.error || 'Erro ao salvar')
            }

            toast.success(dialogMode === 'create' ? 'Categoria criada!' : 'Categoria atualizada!')
            setDialogOpen(false)
            fetchCategories()
        } catch (error: any) {
            toast.error(error.message)
        } finally {
            setSaving(false)
        }
    }

    const handleDelete = async () => {
        if (!categoryToDelete) return

        setDeleting(true)
        try {
            const res = await fetch(`/api/seller/product-categories/${categoryToDelete.id}`, {
                method: 'DELETE'
            })

            if (!res.ok) {
                const data = await res.json()
                throw new Error(data.error || 'Erro ao excluir')
            }

            toast.success('Categoria excluída!')
            setDeleteDialogOpen(false)
            setCategoryToDelete(null)
            fetchCategories()
        } catch (error: any) {
            toast.error(error.message)
        } finally {
            setDeleting(false)
        }
    }

    const CategoryCard = ({ category, isGlobal = false }: { category: ProductCategory, isGlobal?: boolean }) => (
        <Card className={`p-4 hover:shadow-md transition-shadow ${isGlobal ? 'bg-white' : 'bg-primary/5 border-primary/20'}`}>
            <div className="flex items-center gap-4">
                {/* Icon */}
                <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center text-3xl shadow-sm border border-gray-100 flex-shrink-0">
                    {category.icon || '📦'}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900 text-lg mb-1">{category.name}</h3>
                    {category.description ? (
                        <div className="text-sm text-gray-500 line-clamp-1">{category.description}</div>
                    ) : (
                        <div className="text-sm text-gray-400 italic">Sem descrição</div>
                    )}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 pl-4 border-l">
                    {!isGlobal && (
                        <>
                            <Button
                                size="sm"
                                variant="outline"
                                className="text-xs px-3"
                                onClick={(e) => { e.stopPropagation(); openEditDialog(category); }}
                            >
                                <Pencil className="w-3 h-3 mr-1" />
                                Configurar
                            </Button>
                            <Button
                                size="sm"
                                variant="destructive"
                                className="text-xs px-3"
                                onClick={(e) => { e.stopPropagation(); openDeleteDialog(category); }}
                            >
                                <Trash2 className="w-3 h-3 mr-1" />
                                Excluir
                            </Button>
                        </>
                    )}
                    {isGlobal && (
                        <div className="text-xs text-gray-400 italic pr-2">
                            Categoria global (não editável)
                        </div>
                    )}
                </div>
            </div>
        </Card>
    )

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-extrabold text-gray-900">Categorias de Produtos</h1>
                    <p className="text-gray-500 mt-1">Organize seus produtos por categoria</p>
                </div>

                <Button className="gap-2" onClick={openCreateDialog}>
                    <Plus className="w-4 h-4" /> Nova Categoria
                </Button>
            </div>

            <Card className="p-4">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <Input
                        placeholder="Buscar categorias..."
                        value={query}
                        onChange={e => setQuery(e.target.value)}
                        className="pl-10"
                    />
                </div>
            </Card>

            <Card className="p-6">
                {loading ? (
                    <div className="py-12 text-center text-gray-500">Carregando...</div>
                ) : (
                    <div className="space-y-6">
                        {/* Global Categories */}
                        <div>
                            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">
                                Categorias Globais ({globalCategories.length})
                            </h3>
                            {globalCategories.length === 0 ? (
                                <div className="py-8 text-center text-gray-400">Nenhuma categoria encontrada</div>
                            ) : (
                                <div className="space-y-3">
                                    {globalCategories.map(c => (
                                        <CategoryCard key={c.id} category={c} isGlobal />
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Store Categories */}
                        {storeCategories.length > 0 && (
                            <div>
                                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">
                                    Minhas Categorias ({storeCategories.length})
                                </h3>
                                <div className="space-y-3">
                                    {storeCategories.map(c => (
                                        <CategoryCard key={c.id} category={c} />
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </Card>

            {/* Create/Edit Dialog */}
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>
                            {dialogMode === 'create' ? 'Nova Categoria' : 'Editar Categoria'}
                        </DialogTitle>
                    </DialogHeader>

                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Ícone (emoji)</label>
                            <Input
                                value={formData.icon}
                                onChange={e => setFormData({ ...formData, icon: e.target.value })}
                                placeholder="Ex: 📱, 👕, 🏠..."
                                className="text-2xl"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">Nome *</label>
                            <Input
                                value={formData.name}
                                onChange={e => setFormData({ ...formData, name: e.target.value })}
                                placeholder="Nome da categoria"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">Descrição</label>
                            <Input
                                value={formData.description}
                                onChange={e => setFormData({ ...formData, description: e.target.value })}
                                placeholder="Descrição opcional"
                            />
                        </div>
                    </div>

                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDialogOpen(false)}>
                            Cancelar
                        </Button>
                        <Button onClick={handleSave} disabled={saving}>
                            {saving ? (
                                <>
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    Salvando...
                                </>
                            ) : (
                                'Salvar'
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation Dialog */}
            <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Excluir Categoria</DialogTitle>
                    </DialogHeader>

                    <div className="py-4">
                        <p className="text-gray-600">
                            Tem certeza que deseja excluir a categoria{' '}
                            <strong>"{categoryToDelete?.name}"</strong>?
                        </p>
                        <p className="text-sm text-gray-500 mt-2">
                            Esta ação não pode ser desfeita.
                        </p>
                    </div>

                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
                            Cancelar
                        </Button>
                        <Button variant="destructive" onClick={handleDelete} disabled={deleting}>
                            {deleting ? (
                                <>
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    Excluindo...
                                </>
                            ) : (
                                'Excluir'
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}
