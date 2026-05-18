'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Edit2, Trash, Plus, Package } from 'lucide-react'
import CategoryDialog from './CategoryDialog'
import * as Icons from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

export default function CategoryList() {
    const [categories, setCategories] = useState<any[]>([])
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [selectedCategory, setSelectedCategory] = useState<any>(null)
    const [loading, setLoading] = useState(true)

    const fetchCategories = async () => {
        try {
            const res = await fetch('/api/admin/marketplace/categories')
            const data = await res.json()
            setCategories(Array.isArray(data) ? data : [])
        } catch (error) {
            console.error('Failed to fetch categories', error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchCategories()
    }, [])

    const handleEdit = (category: any) => {
        setSelectedCategory(category)
        setIsDialogOpen(true)
    }

    const handleCreate = () => {
        setSelectedCategory(null)
        setIsDialogOpen(true)
    }

    const handleSave = async (data: any) => {
        try {
            const res = await fetch('/api/admin/marketplace/categories', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            })

            if (res.ok) {
                toast.success(data.id ? 'Categoria atualizada!' : 'Categoria criada com sucesso!')
                fetchCategories()
                setIsDialogOpen(false)
            } else {
                toast.error('Erro ao salvar categoria')
            }
        } catch (error) {
            toast.error('Erro ao salvar categoria')
        }
    }

    const RenderIcon = ({ name, className }: { name: string, className?: string }) => {
        // @ts-ignore
        const IconComponent = Icons[name]
        return IconComponent ? <IconComponent className={className} /> : <Package className={className} />
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight">Categorias do Marketplace</h2>
                    <p className="text-muted-foreground">Gerencie as categorias visíveis no app</p>
                </div>
                <Button onClick={handleCreate} className="bg-blue-600 hover:bg-blue-700">
                    <Plus className="w-4 h-4 mr-2" />
                    Nova Categoria
                </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {categories.map((category) => (
                    <div
                        key={category.id}
                        className="group relative flex items-center p-4 bg-white rounded-xl border hover:shadow-md transition-shadow"
                    >
                        <div
                            className="flex items-center justify-center w-12 h-12 rounded-lg text-white mr-4 shadow-sm"
                            style={{ backgroundColor: category.color || '#3b82f6' }}
                        >
                            <RenderIcon name={category.icon || 'Package'} className="w-6 h-6" />
                        </div>

                        <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-gray-900 truncate">{category.name}</h3>
                            <div className="flex items-center text-xs text-gray-500 space-x-2">
                                <span>Ordem: {category.display_order}</span>
                                {category.count !== undefined && (
                                    <span>• {category.count} produtos</span>
                                )}
                            </div>
                        </div>

                        <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity flex space-x-1 z-10 pointer-events-none group-hover:pointer-events-auto">
                            <button
                                type="button"
                                className="h-10 w-10 flex items-center justify-center rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors cursor-pointer"
                                onClick={(e) => {
                                    e.preventDefault()
                                    e.stopPropagation()
                                    handleEdit(category)
                                }}
                            >
                                <Edit2 className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                ))}

                {/* Empty State / Add New Card */}
                <button
                    onClick={handleCreate}
                    className="flex flex-col items-center justify-center p-6 border-2 border-dashed rounded-xl hover:bg-gray-50 transition-colors text-gray-400 hover:text-blue-600 hover:border-blue-200 h-[80px]"
                >
                    <div className="flex items-center space-x-2">
                        <Plus className="w-5 h-5" />
                        <span className="font-medium">Adicionar Nova</span>
                    </div>
                </button>
            </div>

            <CategoryDialog
                open={isDialogOpen}
                onOpenChange={setIsDialogOpen}
                category={selectedCategory}
                onSave={handleSave}
            />
        </div>
    )
}

