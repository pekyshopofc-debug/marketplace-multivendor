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
        <Card className={`flex flex-col hover:shadow-xl transition-all duration-300 rounded-[2rem] border-0 group overflow-hidden ${category.is_enabled ? 'bg-white shadow-sm ring-1 ring-black/5' : 'bg-gray-50/50 opacity-60 hover:opacity-100'}`}>
            <div className="p-8 flex flex-col items-center text-center flex-1">
                {/* Icon */}
                <div className={`w-24 h-24 rounded-[1.5rem] flex items-center justify-center text-5xl shadow-sm mb-6 transition-transform group-hover:scale-110 duration-300 ${category.is_enabled ? 'bg-gradient-to-br from-emerald-50 to-teal-50 text-emerald-600' : 'bg-gray-100 text-gray-400 grayscale'}`}>
                    {category.icon || '📦'}
                </div>

                {/* Info */}
                <h3 className={`font-bold text-xl mb-3 leading-tight ${category.is_enabled ? 'text-gray-900' : 'text-gray-500'}`}>{category.name}</h3>
                {category.description ? (
                    <div className="text-sm text-gray-500 line-clamp-2 px-2 leading-relaxed">{category.description}</div>
                ) : (
                    <div className="text-sm text-gray-400 italic">Sem descrição</div>
                )}
            </div>

            {/* Toggle Action */}
            <div className={`p-5 flex items-center justify-between ${category.is_enabled ? 'bg-gray-50/50' : 'bg-gray-100/30'}`}>
                <span className={`text-xs font-bold uppercase tracking-wider ${category.is_enabled ? 'text-emerald-600' : 'text-gray-400'}`}>
                    {category.is_enabled ? 'Ativa' : 'Inativa'}
                </span>
                <Switch
                    checked={!!category.is_enabled}
                    onCheckedChange={(checked) => handleToggle(category.id, checked)}
                    className="data-[state=checked]:bg-[#57BCA5]"
                />
            </div>
        </Card>
    )

    return (
        <div className="space-y-8 max-w-[1400px] mx-auto pb-12">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-4xl font-extrabold text-[#1a1a1a] tracking-tight">Categorias</h1>
                    <p className="text-lg text-gray-500 mt-2">Gerencie quais categorias aparecem na sua loja</p>
                </div>

                <div className="relative w-full md:w-96 group">
                    <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 group-focus-within:text-[#57BCA5] transition-colors" />
                    <Input
                        placeholder="Buscar categorias..."
                        value={query}
                        onChange={e => setQuery(e.target.value)}
                        className="pl-12 h-14 rounded-2xl bg-white shadow-sm border-gray-200 focus:border-[#57BCA5] focus:ring-4 focus:ring-[#57BCA5]/10 text-lg"
                    />
                </div>
            </div>

            {loading ? (
                <div className="py-20 text-center text-gray-500 flex flex-col items-center">
                    <Loader2 className="w-12 h-12 animate-spin text-[#57BCA5] mb-4" />
                    <p className="text-lg font-medium">Carregando catálogo...</p>
                </div>
            ) : (
                <>
                    {filteredCategories.length === 0 ? (
                        <div className="py-20 text-center bg-white rounded-[2/5rem] border border-dashed border-gray-200 text-gray-400">
                            <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-300">
                                <Search className="w-8 h-8" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900">Nenhuma categoria encontrada</h3>
                            <p className="text-gray-500">Tente buscar por outro termo.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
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
