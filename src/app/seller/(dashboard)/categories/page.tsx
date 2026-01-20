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
        <Card className={`flex flex-col hover:shadow-lg transition-all duration-200 ${category.is_enabled ? 'bg-white border-green-200 ring-1 ring-green-100' : 'bg-gray-50 border-gray-200 opacity-70'}`}>
            <div className="p-6 flex flex-col items-center text-center flex-1">
                {/* Icon */}
                <div className={`w-20 h-20 rounded-2xl flex items-center justify-center text-4xl shadow-sm border mb-4 ${category.is_enabled ? 'bg-green-50 border-green-100' : 'bg-gray-100 border-gray-200 grayscale'}`}>
                    {category.icon || '📦'}
                </div>

                {/* Info */}
                <h3 className={`font-bold text-lg mb-2 leading-tight ${category.is_enabled ? 'text-gray-900' : 'text-gray-500'}`}>{category.name}</h3>
                {category.description ? (
                    <div className="text-xs text-gray-400 line-clamp-2 px-2">{category.description}</div>
                ) : (
                    <div className="text-xs text-gray-300 italic">Sem descrição</div>
                )}
            </div>

            {/* Toggle Action */}
            <div className={`p-4 border-t flex items-center justify-between ${category.is_enabled ? 'bg-green-50/30' : 'bg-gray-100/50'}`}>
                <span className={`text-xs font-semibold uppercase tracking-wide ${category.is_enabled ? 'text-green-700' : 'text-gray-400'}`}>
                    {category.is_enabled ? 'Ativa' : 'Inativa'}
                </span>
                <Switch
                    checked={!!category.is_enabled}
                    onCheckedChange={(checked) => handleToggle(category.id, checked)}
                    className={category.is_enabled ? 'data-[state=checked]:bg-green-600' : ''}
                />
            </div>
        </Card>
    )

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Categorias</h1>
                    <p className="text-gray-500 mt-1">Gerencie quais categorias aparecem na sua loja</p>
                </div>

                <div className="relative w-full md:w-72">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <Input
                        placeholder="Buscar categorias..."
                        value={query}
                        onChange={e => setQuery(e.target.value)}
                        className="pl-10 bg-white shadow-sm"
                    />
                </div>
            </div>

            {loading ? (
                <div className="py-20 text-center text-gray-500">
                    <Loader2 className="w-10 h-10 animate-spin mx-auto text-primary mb-4" />
                    <p className="text-lg">Carregando catálogo...</p>
                </div>
            ) : (
                <>
                    {filteredCategories.length === 0 ? (
                        <div className="py-12 text-center bg-white rounded-xl border border-dashed text-gray-400">
                            Nenhuma categoria encontrada
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                            {filteredCategories.map(c => (
                                <CategoryCard key={c.id} category={c} />
                            ))}
                        </div>
                    )}
                </>
            )}
        </div>
    )
}
