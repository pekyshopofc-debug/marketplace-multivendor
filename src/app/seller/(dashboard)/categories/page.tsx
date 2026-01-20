"use client"

import { useEffect, useState } from 'react'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Search, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { Switch } from "@/components/ui/switch"

interface ProductCategory {
    id: string
    name: string
    slug: string
    description: string | null
    icon: string | null
    store_id: string | null
    is_active: number
    display_order: number
    is_enabled?: boolean // Calculated field from API
}

export default function CategoriesPage() {
    const [query, setQuery] = useState('')
    const [categories, setCategories] = useState<ProductCategory[]>([])
    const [loading, setLoading] = useState(true)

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

    const handleToggle = async (categoryId: string, newValue: boolean) => {
        // Optimistic update
        setCategories(prev => prev.map(c =>
            c.id === categoryId ? { ...c, is_enabled: newValue } : c
        ))

        try {
            const res = await fetch('/api/seller/product-categories/toggle', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ categoryId, enabled: newValue })
            })

            if (!res.ok) {
                throw new Error('Falha ao atualizar')
            }
            toast.success(newValue ? 'Categoria ativada!' : 'Categoria desativada!')
        } catch (error) {
            toast.error('Erro ao salvar alteração')
            // Revert on error
            setCategories(prev => prev.map(c =>
                c.id === categoryId ? { ...c, is_enabled: !newValue } : c
            ))
        }
    }

    const CategoryCard = ({ category }: { category: ProductCategory }) => (
        <Card className={`p-4 hover:shadow-md transition-shadow ${category.is_enabled ? 'bg-white border-green-200' : 'bg-gray-50 border-gray-200 opacity-60'}`}>
            <div className="flex items-center gap-4">
                {/* Icon */}
                <div className={`w-16 h-16 rounded-lg flex items-center justify-center text-3xl shadow-sm border flex-shrink-0 ${category.is_enabled ? 'bg-green-50 border-green-100' : 'bg-gray-100 border-gray-200 grayscale'}`}>
                    {category.icon || '📦'}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                    <h3 className={`font-semibold text-lg mb-1 ${category.is_enabled ? 'text-gray-900' : 'text-gray-500'}`}>{category.name}</h3>
                    {category.description ? (
                        <div className="text-sm text-gray-400 line-clamp-1">{category.description}</div>
                    ) : (
                        <div className="text-sm text-gray-300 italic">Sem descrição</div>
                    )}
                </div>

                {/* Toggle Action */}
                <div className="flex flex-col items-center gap-2 pl-4 border-l">
                    <span className={`text-xs font-medium ${category.is_enabled ? 'text-green-600' : 'text-gray-400'}`}>
                        {category.is_enabled ? 'Ativa' : 'Inativa'}
                    </span>
                    <Switch
                        checked={!!category.is_enabled}
                        onCheckedChange={(checked) => handleToggle(category.id, checked)}
                    />
                </div>
            </div>
        </Card>
    )

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-extrabold text-gray-900">Categorias de Produtos</h1>
                    <p className="text-gray-500 mt-1">Habilite as categorias que você vende em sua loja</p>
                </div>
            </div>

            <Card className="p-4">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <Input
                        placeholder="Buscar categorias globais..."
                        value={query}
                        onChange={e => setQuery(e.target.value)}
                        className="pl-10"
                    />
                </div>
            </Card>

            <Card className="p-6">
                {loading ? (
                    <div className="py-12 text-center text-gray-500">
                        <Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" />
                        <p className="mt-2">Carregando categorias...</p>
                    </div>
                ) : (
                    <>
                        {filteredCategories.length === 0 ? (
                            <div className="py-8 text-center text-gray-400">Nenhuma categoria encontrada</div>
                        ) : (
                            <div className="space-y-3">
                                {filteredCategories.map(c => (
                                    <CategoryCard key={c.id} category={c} />
                                ))}
                            </div>
                        )}
                    </>
                )}
            </Card>
        </div>
    )
}
