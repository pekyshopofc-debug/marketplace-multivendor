'use client'

import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { ScrollArea } from '@/components/ui/scroll-area'
import * as Icons from 'lucide-react'
import { cn } from '@/lib/utils'

interface CategoryDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    category?: any
    onSave: (data: any) => void
}

const COMMON_ICONS = [
    'Package', 'Shirt', 'Smartphone', 'Home', 'Laptop', 'Book', 'Coffee', 'Music',
    'Camera', 'Watch', 'Heart', 'Star', 'Gift', 'ShoppingBag', 'Cake', 'Pizza',
    'Utensils', 'Baby', 'Dog', 'Flower', 'Dumbbell', 'Briefcase', 'Car', 'Plane'
]

const COLORS = [
    '#007BFF', '#28A745', '#DC3545', '#FFC107', '#17A2B8',
    '#6610F2', '#E83E8C', '#FD7E14', '#20C997', '#343A40'
]

export default function CategoryDialog({ open, onOpenChange, category, onSave }: CategoryDialogProps) {
    const [name, setName] = useState(category?.name || '')
    const [icon, setIcon] = useState(category?.icon || 'Package')
    const [color, setColor] = useState(category?.color || '#007BFF')
    const [order, setOrder] = useState(category?.display_order || 0)
    const [visualType, setVisualType] = useState<'icon' | 'image'>(category?.type || 'icon')

    // Atualiza os estados quando a categoria muda (para edição)
    useEffect(() => {
        if (open) {
            setName(category?.name || '')
            setIcon(category?.icon || 'Package')
            setColor(category?.color || '#007BFF')
            setOrder(category?.display_order || 0)
            setVisualType(category?.type || 'icon')
        }
    }, [category, open])

    const handleSave = () => {
        onSave({
            ...category,
            name,
            icon,
            color,
            display_order: Number(order),
            type: visualType
        })
        onOpenChange(false)
    }

    const RenderIcon = ({ name, className }: { name: string, className?: string }) => {
        // @ts-ignore
        const IconComponent = Icons[name]
        return IconComponent ? <IconComponent className={className} /> : null
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle>{category ? 'Editar Categoria' : 'Nova Categoria'}</DialogTitle>
                </DialogHeader>

                <div className="space-y-6 py-4">
                    <div className="space-y-2">
                        <Label>Nome da Categoria *</Label>
                        <Input
                            placeholder="Ex: Restaurantes, Roupas, Construção"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                        />
                    </div>

                    <div className="space-y-2">
                        <Label>Tipo de Visual</Label>
                        <div className="grid grid-cols-2 bg-muted p-1 rounded-lg">
                            <button
                                className={cn("py-2 rounded-md text-sm font-medium transition-all", visualType === 'icon' ? "bg-white shadow-sm" : "hover:bg-white/50")}
                                onClick={() => setVisualType('icon')}
                            >
                                Ícone
                            </button>
                            <button
                                className={cn("py-2 rounded-md text-sm font-medium transition-all", visualType === 'image' ? "bg-white shadow-sm" : "hover:bg-white/50")}
                                onClick={() => setVisualType('image')}
                            >
                                Imagem
                            </button>
                        </div>
                    </div>

                    {visualType === 'icon' && (
                        <div className="space-y-4">
                            <Label>Selecione um ícone</Label>
                            <ScrollArea className="h-[200px] rounded-md border p-4">
                                <div className="grid grid-cols-6 gap-2">
                                    {COMMON_ICONS.map((iconName) => (
                                        <button
                                            key={iconName}
                                            onClick={() => setIcon(iconName)}
                                            className={cn(
                                                "flex flex-col items-center justify-center p-2 rounded-lg gap-1 hover:bg-muted transition-colors border-2",
                                                icon === iconName ? "border-blue-500 bg-blue-50" : "border-transparent"
                                            )}
                                        >
                                            <RenderIcon name={iconName} className="w-6 h-6 text-gray-700" />
                                            <span className="text-[10px] text-gray-500 truncate w-full text-center">{iconName}</span>
                                        </button>
                                    ))}
                                </div>
                            </ScrollArea>

                            <div className="space-y-2">
                                <Label>Cor de Fundo</Label>
                                <div className="flex flex-wrap gap-2">
                                    {COLORS.map((c) => (
                                        <button
                                            key={c}
                                            onClick={() => setColor(c)}
                                            className={cn(
                                                "w-8 h-8 rounded-full border-2 transition-transform hover:scale-110",
                                                color === c ? "border-black scale-110 ring-2 ring-offset-2 ring-blue-500" : "border-transparent"
                                            )}
                                            style={{ backgroundColor: c }}
                                        />
                                    ))}
                                    <Input
                                        type="color"
                                        value={color}
                                        onChange={(e) => setColor(e.target.value)}
                                        className="w-8 h-8 p-1 rounded-full overflow-hidden cursor-pointer"
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Ordem</Label>
                            <Input
                                type="number"
                                value={order}
                                onChange={(e) => setOrder(Number(e.target.value))}
                            />
                        </div>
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
