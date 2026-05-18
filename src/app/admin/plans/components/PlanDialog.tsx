'use client'

import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Loader2, Check, X } from 'lucide-react'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'

interface Plan {
    id?: string
    name: string
    description: string
    product_limit: number
    image_per_product_limit: number
    monthly_price: number
    quarterly_price: number
    semiannual_price: number
    annual_price: number
    quarterly_discount: number
    semiannual_discount: number
    annual_discount: number
    has_featured_products: boolean
    has_priority_support: boolean
    can_have_team_members: boolean
    can_customize_domain: boolean
    display_order: number
    is_active: boolean
}

interface PlanDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    plan: Plan | null
    onSuccess: () => void
}

export default function PlanDialog({
    open,
    onOpenChange,
    plan,
    onSuccess
}: PlanDialogProps) {
    const router = useRouter()
    const [loading, setLoading] = useState(false)
    const [formData, setFormData] = useState<Plan>({
        name: '',
        description: '',
        product_limit: 50,
        image_per_product_limit: 5,
        monthly_price: 0,
        quarterly_price: 0,
        semiannual_price: 0,
        annual_price: 0,
        quarterly_discount: 5,
        semiannual_discount: 10,
        annual_discount: 20,
        has_featured_products: false,
        has_priority_support: false,
        can_have_team_members: false,
        can_customize_domain: false,
        display_order: 0,
        is_active: true
    })

    useEffect(() => {
        if (plan) {
            setFormData({
                ...plan,
                has_featured_products: Boolean(plan.has_featured_products),
                has_priority_support: Boolean(plan.has_priority_support),
                can_have_team_members: Boolean(plan.can_have_team_members),
                can_customize_domain: Boolean(plan.can_customize_domain),
                is_active: Boolean(plan.is_active)
            })
        } else {
            setFormData({
                name: '',
                description: '',
                product_limit: 50,
                image_per_product_limit: 5,
                monthly_price: 49.90,
                quarterly_price: 0,
                semiannual_price: 0,
                annual_price: 0,
                quarterly_discount: 5,
                semiannual_discount: 10,
                annual_discount: 20,
                has_featured_products: false,
                has_priority_support: false,
                can_have_team_members: false,
                can_customize_domain: false,
                display_order: 0,
                is_active: true
            })
        }
    }, [plan, open])

    // Calcular preços automaticamente baseado no mensal e descontos
    useEffect(() => {
        if (!plan) { // Apenas para novos planos ou se o usuário quiser recalcular
            const monthly = Number(formData.monthly_price) || 0

            const quarterly = (monthly * 3) * (1 - (formData.quarterly_discount / 100))
            const semiannual = (monthly * 6) * (1 - (formData.semiannual_discount / 100))
            const annual = (monthly * 12) * (1 - (formData.annual_discount / 100))

            setFormData(prev => ({
                ...prev,
                quarterly_price: Number(quarterly.toFixed(2)),
                semiannual_price: Number(semiannual.toFixed(2)),
                annual_price: Number(annual.toFixed(2))
            }))
        }
    }, [formData.monthly_price, formData.quarterly_discount, formData.semiannual_discount, formData.annual_discount])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)

        try {
            const url = plan ? `/api/admin/plans/${plan.id}` : '/api/admin/plans'
            const method = plan ? 'PUT' : 'POST'

            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            })

            if (!res.ok) {
                const error = await res.json()
                throw new Error(error.error || 'Erro ao salvar plano')
            }

            toast.success(plan ? 'Plano atualizado!' : 'Plano criado!')
            router.refresh()
            onSuccess()
            onOpenChange(false)
        } catch (error: any) {
            toast.error(error.message)
        } finally {
            setLoading(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>{plan ? 'Editar Plano' : 'Novo Plano'}</DialogTitle>
                    <DialogDescription>
                        Configure os detalhes, preços e recursos do plano.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Básico */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2 col-span-2">
                            <Label htmlFor="name">Nome do Plano</Label>
                            <Input
                                id="name"
                                value={formData.name}
                                onChange={e => setFormData({ ...formData, name: e.target.value })}
                                placeholder="Ex: Profissional"
                                required
                            />
                        </div>
                        <div className="space-y-2 col-span-2">
                            <Label htmlFor="description">Descrição Curta</Label>
                            <Textarea
                                id="description"
                                value={formData.description}
                                onChange={e => setFormData({ ...formData, description: e.target.value })}
                                placeholder="Uma breve descrição dos benefícios..."
                            />
                        </div>
                    </div>

                    {/* Preços */}
                    <div className="p-4 bg-gray-50 rounded-xl space-y-4 border border-gray-100">
                        <h4 className="font-semibold text-sm text-gray-900">Precificação</h4>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="monthly">Mensal (R$)</Label>
                                <Input
                                    id="monthly"
                                    type="number"
                                    step="0.01"
                                    value={formData.monthly_price}
                                    onChange={e => setFormData({ ...formData, monthly_price: parseFloat(e.target.value) })}
                                    className="font-bold text-primary"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="quarterly" className="text-xs">Trimestral (R$)</Label>
                                <Input
                                    id="quarterly"
                                    type="number"
                                    step="0.01"
                                    value={formData.quarterly_price}
                                    onChange={e => setFormData({ ...formData, quarterly_price: parseFloat(e.target.value) })}
                                    className="text-xs"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="semiannual" className="text-xs">Semestral (R$)</Label>
                                <Input
                                    id="semiannual"
                                    type="number"
                                    step="0.01"
                                    value={formData.semiannual_price}
                                    onChange={e => setFormData({ ...formData, semiannual_price: parseFloat(e.target.value) })}
                                    className="text-xs"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="annual" className="text-xs">Anual (R$)</Label>
                                <Input
                                    id="annual"
                                    type="number"
                                    step="0.01"
                                    value={formData.annual_price}
                                    onChange={e => setFormData({ ...formData, annual_price: parseFloat(e.target.value) })}
                                    className="text-xs font-semibold text-green-700"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Limites */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="products">Limite de Produtos</Label>
                            <Input
                                id="products"
                                type="number"
                                value={formData.product_limit}
                                onChange={e => setFormData({ ...formData, product_limit: parseInt(e.target.value) })}
                            />
                            <p className="text-[10px] text-gray-500">Use 0 para ilimitado</p>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="images">Imagens por Produto</Label>
                            <Input
                                id="images"
                                type="number"
                                value={formData.image_per_product_limit}
                                onChange={e => setFormData({ ...formData, image_per_product_limit: parseInt(e.target.value) })}
                            />
                        </div>
                    </div>

                    {/* Features Toggle */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 bg-white">
                            <div className="space-y-0.5">
                                <Label className="text-base cursor-pointer" htmlFor="featured">Destaque na Home</Label>
                                <p className="text-xs text-muted-foreground">Produtos aparecem na vitrine</p>
                            </div>
                            <Switch
                                id="featured"
                                checked={formData.has_featured_products}
                                onCheckedChange={c => setFormData({ ...formData, has_featured_products: c })}
                            />
                        </div>

                        <div className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 bg-white">
                            <div className="space-y-0.5">
                                <Label className="text-base cursor-pointer" htmlFor="support">Suporte Prioritário</Label>
                                <p className="text-xs text-muted-foreground">Atendimento VIP</p>
                            </div>
                            <Switch
                                id="support"
                                checked={formData.has_priority_support}
                                onCheckedChange={c => setFormData({ ...formData, has_priority_support: c })}
                            />
                        </div>

                        <div className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 bg-white">
                            <div className="space-y-0.5">
                                <Label className="text-base cursor-pointer" htmlFor="active">Plano Ativo</Label>
                                <p className="text-xs text-muted-foreground">Disponível para venda</p>
                            </div>
                            <Switch
                                id="active"
                                checked={formData.is_active}
                                onCheckedChange={c => setFormData({ ...formData, is_active: c })}
                            />
                        </div>
                    </div>

                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                            Cancelar
                        </Button>
                        <Button type="submit" disabled={loading} className="bg-primary hover:bg-primary/90">
                            {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Check className="w-4 h-4 mr-2" />}
                            Salvar Alterações
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
