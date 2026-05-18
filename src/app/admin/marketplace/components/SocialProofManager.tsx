'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Plus, Trash, Star, Save } from 'lucide-react'
import { toast } from 'sonner'

export default function SocialProofManager() {
    const [testimonials, setTestimonials] = useState([
        { id: '1', name: 'João Silva', role: 'Dono da Loja Tech', content: 'Plataforma incrível, aumentou minhas vendas em 200%!', rating: 5, avatar: '' }
    ])

    const handleSave = () => {
        toast.success("Depoimentos salvos com sucesso!")
    }

    return (
        <Card>
            <CardHeader>
                <div className="flex items-center justify-between">
                    <div>
                        <CardTitle>Prova Social</CardTitle>
                        <CardDescription>Gerencie os depoimentos de clientes satisfeitos</CardDescription>
                    </div>
                    <Button onClick={handleSave} className="bg-green-600 hover:bg-green-700">
                        <Save className="w-4 h-4 mr-2" />
                        Salvar Alterações
                    </Button>
                </div>
            </CardHeader>
            <CardContent className="space-y-6">
                {testimonials.map((item) => (
                    <div key={item.id} className="border rounded-lg p-4 space-y-4">
                        <div className="flex justify-between items-start">
                            <div className="grid grid-cols-2 gap-4 flex-1 mr-4">
                                <div className="space-y-2">
                                    <Label>Nome do Cliente</Label>
                                    <Input defaultValue={item.name} />
                                </div>
                                <div className="space-y-2">
                                    <Label>Cargo / Empresa</Label>
                                    <Input defaultValue={item.role} />
                                </div>
                            </div>
                            <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-700 hover:bg-red-50">
                                <Trash className="w-4 h-4" />
                            </Button>
                        </div>

                        <div className="space-y-2">
                            <Label>Depoimento</Label>
                            <Textarea defaultValue={item.content} />
                        </div>

                        <div className="flex items-center space-x-4">
                            <div className="space-y-2 w-32">
                                <Label>Avaliação (1-5)</Label>
                                <Input type="number" min="1" max="5" defaultValue={item.rating} />
                            </div>
                            <div className="space-y-2 flex-1">
                                <Label>Avatar URL (Opcional)</Label>
                                <Input defaultValue={item.avatar} />
                            </div>
                        </div>
                    </div>
                ))}

                <Button variant="outline" className="w-full border-dashed">
                    <Plus className="w-4 h-4 mr-2" />
                    Adicionar Novo Depoimento
                </Button>
            </CardContent>
        </Card>
    )
}
