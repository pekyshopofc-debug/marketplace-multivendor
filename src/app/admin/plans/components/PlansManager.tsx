'use client'

import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { CreditCard, Check, Plus, Pencil, Trash2, Package, Image as ImageIcon, Star, Headphones } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import PlanDialog from './PlanDialog'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'

interface Plan {
    id: string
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

interface PlansManagerProps {
    initialPlans: Plan[]
}

export default function PlansManager({ initialPlans }: PlansManagerProps) {
    const router = useRouter()
    const [plans, setPlans] = useState<Plan[]>(initialPlans)
    const [dialogOpen, setDialogOpen] = useState(false)
    const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null)

    const handleCreate = () => {
        setSelectedPlan(null)
        setDialogOpen(true)
    }

    const handleEdit = (plan: Plan) => {
        setSelectedPlan(plan)
        setDialogOpen(true)
    }

    const handleDelete = async (planId: string) => {
        if (!confirm('Tem certeza que deseja excluir este plano?')) return

        try {
            const res = await fetch(`/api/admin/plans/${planId}`, {
                method: 'DELETE'
            })

            if (!res.ok) {
                const error = await res.json()
                throw new Error(error.error || 'Erro ao excluir plano')
            }

            toast.success('Plano excluído com sucesso')
            router.refresh()
        } catch (error: any) {
            toast.error(error.message)
        }
    }

    return (
        <div className="space-y-8 max-w-7xl mx-auto pb-20">
            {/* Header Style App */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl md:text-3xl font-extrabold text-primary tracking-tight">
                        Gerenciar Planos
                    </h1>
                    <p className="text-muted-foreground mt-1 text-base">
                        Configure as assinaturas e limites da plataforma
                    </p>
                </div>
                <Button
                    onClick={handleCreate}
                    className="rounded-full h-12 px-6 shadow-md bg-primary hover:bg-primary/90 text-primary-foreground font-semibold flex items-center gap-2 transition-all hover:scale-105 active:scale-95"
                >
                    <Plus className="w-5 h-5" />
                    Novo Plano
                </Button>
            </div>

            {/* Plans Grid */}
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {plans.map((plan) => {
                    // Determinar qual preço exibir e o sufixo baseado no nome
                    let displayPrice = plan.monthly_price
                    let suffix = '/mês'

                    // Lógica para definir cores e preço principal baseado no nome do plano
                    let colorTheme = {
                        bg: 'bg-blue-50',
                        border: 'border-blue-100',
                        text: 'text-blue-600',
                        badge: 'bg-blue-100 text-blue-700'
                    }

                    if (plan.name.toLowerCase().includes('trimestral')) {
                        displayPrice = plan.quarterly_price || (plan.monthly_price * 3)
                        suffix = '/trimestre'
                        colorTheme = {
                            bg: 'bg-orange-50',
                            border: 'border-orange-100',
                            text: 'text-orange-600',
                            badge: 'bg-orange-100 text-orange-700'
                        }
                    } else if (plan.name.toLowerCase().includes('semestral')) {
                        displayPrice = plan.semiannual_price || (plan.monthly_price * 6)
                        suffix = '/semestre'
                        colorTheme = {
                            bg: 'bg-purple-50',
                            border: 'border-purple-100',
                            text: 'text-purple-600',
                            badge: 'bg-purple-100 text-purple-700'
                        }
                    } else if (plan.name.toLowerCase().includes('anual')) {
                        displayPrice = plan.annual_price || (plan.monthly_price * 12)
                        suffix = '/ano'
                        colorTheme = {
                            bg: 'bg-green-50',
                            border: 'border-green-100',
                            text: 'text-green-600',
                            badge: 'bg-green-100 text-green-700'
                        }
                    }

                    return (
                        <div
                            key={plan.id}
                            className={`group relative flex flex-col bg-white rounded-3xl shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border ${colorTheme.border} overflow-hidden`}
                        >
                            <div className={`p-6 border-b ${colorTheme.border} ${colorTheme.bg} flex flex-col gap-4`}>
                                <div className="flex justify-between items-start">
                                    <div className={`w-12 h-12 rounded-2xl bg-white flex items-center justify-center shadow-sm ${colorTheme.text}`}>
                                        <CreditCard className="w-6 h-6" />
                                    </div>
                                    {plan.name.toLowerCase().includes('anual') && (
                                        <Badge className="bg-yellow-400 text-yellow-900 border-yellow-500 hover:bg-yellow-500 hover:text-white px-3 py-1 rounded-full shadow-sm">
                                            ★ Popular
                                        </Badge>
                                    )}
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-gray-900">{plan.name}</h3>
                                    <p className="text-sm text-gray-600 line-clamp-2 mt-1">{plan.description}</p>
                                </div>
                            </div>

                            <div className="p-6 flex-1 flex flex-col">
                                <div className="mb-6">
                                    <div className="flex items-baseline flex-wrap">
                                        <span className="text-sm font-medium text-gray-400 mr-1">R$</span>
                                        <span className={`text-4xl font-extrabold ${colorTheme.text}`}>
                                            {displayPrice.toFixed(2)}
                                        </span>
                                        <span className="text-gray-400 ml-1 text-sm font-medium">{suffix}</span>
                                    </div>
                                    {plan.name.toLowerCase().includes('anual') && (
                                        <div className="mt-2 text-xs font-semibold px-2 py-1 bg-green-100 text-green-800 rounded-lg inline-block">
                                            Melhor Custo-Benefício
                                        </div>
                                    )}
                                </div>

                                <div className="space-y-4 flex-1">
                                    <div className="flex items-center gap-3 text-sm text-gray-600">
                                        <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center shrink-0">
                                            <Package className="w-4 h-4 text-gray-500" />
                                        </div>
                                        <span className="font-medium">
                                            {plan.product_limit === 0 ? 'Catálogo Ilimitado' : `${plan.product_limit} produtos`}
                                        </span>
                                    </div>

                                    <div className="flex items-center gap-3 text-sm text-gray-600">
                                        <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center shrink-0">
                                            <ImageIcon className="w-4 h-4 text-gray-500" />
                                        </div>
                                        <span>{plan.image_per_product_limit} imagens/produto</span>
                                    </div>

                                    {plan.has_featured_products && (
                                        <div className="flex items-center gap-3 text-sm text-gray-600">
                                            <div className="w-8 h-8 rounded-full bg-yellow-50 flex items-center justify-center shrink-0">
                                                <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                                            </div>
                                            <span>Destaque na home</span>
                                        </div>
                                    )}

                                    {plan.has_priority_support && (
                                        <div className="flex items-center gap-3 text-sm text-gray-600">
                                            <div className="w-8 h-8 rounded-full bg-green-50 flex items-center justify-center shrink-0">
                                                <Headphones className="w-4 h-4 text-green-600" />
                                            </div>
                                            <span>Suporte Prioritário</span>
                                        </div>
                                    )}

                                    {plan.name.toLowerCase().includes('semestral') && (
                                        <div className="flex items-center gap-3 text-sm text-gray-600">
                                            <div className="w-8 h-8 rounded-full bg-purple-50 flex items-center justify-center shrink-0">
                                                <Check className="w-4 h-4 text-purple-600" />
                                            </div>
                                            <span>PDV Integrado</span>
                                        </div>
                                    )}

                                    {plan.name.toLowerCase().includes('anual') && (
                                        <div className="flex items-center gap-3 text-sm text-gray-600">
                                            <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center shrink-0">
                                                <Check className="w-4 h-4 text-blue-600" />
                                            </div>
                                            <span>Consultoria Mensal</span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="p-4 border-t border-gray-50 bg-gray-50/50 flex gap-2">
                                <Button
                                    onClick={() => handleEdit(plan)}
                                    variant="outline"
                                    className="flex-1 bg-white hover:bg-gray-50 border-gray-200 rounded-xl h-10 text-gray-700 font-medium shadow-sm transition-colors"
                                >
                                    <Pencil className="w-4 h-4 mr-2" />
                                    Editar
                                </Button>
                                <Button
                                    onClick={() => handleDelete(plan.id)}
                                    variant="ghost"
                                    className="w-10 h-10 rounded-xl hover:bg-red-50 hover:text-red-600 text-gray-400 transition-colors"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </Button>
                            </div>
                        </div>
                    )
                })}
            </div>

            {/* Informational Footer */}
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 flex items-center justify-between flex-wrap gap-4">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-secondary/20 flex items-center justify-center text-primary">
                        <Package className="w-6 h-6" />
                    </div>
                    <div>
                        <h4 className="font-bold text-gray-900">Total de Planos Ativos</h4>
                        <p className="text-gray-500 text-sm">Esses planos estão visíveis para contratação</p>
                    </div>
                </div>
                <div className="text-4xl font-black text-primary">
                    {plans.length}
                </div>
            </div>

            <PlanDialog
                open={dialogOpen}
                onOpenChange={setDialogOpen}
                plan={selectedPlan}
                onSuccess={() => router.refresh()}
            />
        </div>
    )
}
