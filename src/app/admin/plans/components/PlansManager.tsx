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
        <div className="space-y-10 animate-in fade-in duration-700 pb-20">
            {/* Header Area */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-4xl font-extrabold tracking-tight text-[#1a1a1a]">
                        Gerenciar <span className="text-[#57BCA5]">Planos</span>
                    </h1>
                    <p className="text-gray-500 mt-2 text-lg">Configure as ofertas, limites e precificação da plataforma</p>
                </div>
                <Button
                    onClick={handleCreate}
                    className="bg-[#57BCA5] hover:bg-[#45a48e] text-white rounded-2xl h-14 px-8 shadow-xl shadow-[#57BCA5]/20 font-bold flex items-center gap-3 transition-all hover:scale-105 active:scale-95"
                >
                    <Plus className="w-6 h-6" />
                    Criar Novo Plano
                </Button>
            </div>

            {/* Plans Grid */}
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {plans.map((plan) => {
                    let displayPrice = plan.monthly_price
                    let suffix = '/mês'

                    // Emerald theme for all plans as primary identity, with variations in intensity
                    let colorTheme = {
                        bg: 'bg-emerald-50/30',
                        border: 'border-emerald-100',
                        text: 'text-[#57BCA5]',
                        badge: 'bg-[#57BCA5] text-white'
                    }

                    if (plan.name.toLowerCase().includes('anual')) {
                        displayPrice = plan.annual_price || (plan.monthly_price * 12)
                        suffix = '/ano'
                    } else if (plan.name.toLowerCase().includes('semestral')) {
                        displayPrice = plan.semiannual_price || (plan.monthly_price * 6)
                        suffix = '/semestre'
                    }

                    return (
                        <div
                            key={plan.id}
                            className="group relative flex flex-col bg-white rounded-[2.5rem] shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 border border-gray-100 overflow-hidden"
                        >
                            {/* Card Header Illustration/Icon */}
                            <div className={`h-32 ${colorTheme.bg} relative flex items-center justify-center overflow-hidden`}>
                                <div className="absolute top-0 right-0 p-4">
                                    {plan.name.toLowerCase().includes('anual') && (
                                        <Badge className="bg-amber-400 text-amber-900 border-none font-black text-[10px] uppercase tracking-widest px-3 py-1 rounded-full shadow-lg">
                                            Melhor Valor
                                        </Badge>
                                    )}
                                </div>
                                <div className="relative z-10 p-4 bg-white rounded-3xl shadow-xl transform group-hover:rotate-12 transition-transform duration-500">
                                    <CreditCard className={`w-8 h-8 ${colorTheme.text}`} />
                                </div>
                                {/* Decorative Circles */}
                                <div className="absolute -bottom-4 -left-4 w-24 h-24 bg-white/20 rounded-full blur-2xl" />
                                <div className="absolute -top-4 -right-4 w-20 h-20 bg-[#57BCA5]/10 rounded-full blur-xl" />
                            </div>

                            <div className="p-8 flex-1 flex flex-col">
                                <div className="mb-6">
                                    <h3 className="text-2xl font-black text-gray-900 leading-tight mb-2">{plan.name}</h3>
                                    <div className="flex items-baseline">
                                        <span className="text-sm font-black text-gray-400 mr-1">R$</span>
                                        <span className={`text-4xl font-black text-gray-900`}>
                                            {displayPrice.toFixed(2)}
                                        </span>
                                        <span className="text-gray-400 ml-1 text-sm font-bold">{suffix}</span>
                                    </div>
                                    <p className="text-sm text-gray-500 mt-4 line-clamp-2 leading-relaxed">
                                        {plan.description || 'Configuração profissional para lojistas em expansão.'}
                                    </p>
                                </div>

                                <div className="space-y-4 flex-1">
                                    <div className="flex items-center gap-3 text-sm font-semibold text-gray-700">
                                        <div className="w-10 h-10 rounded-2xl bg-slate-50 flex items-center justify-center shrink-0 group-hover:bg-emerald-50 transition-colors">
                                            <Package className="w-5 h-5 text-slate-400 group-hover:text-[#57BCA5] transition-colors" />
                                        </div>
                                        <span>
                                            {plan.product_limit === 0 ? 'Catálogo Ilimitado' : `${plan.product_limit} Produtos`}
                                        </span>
                                    </div>

                                    <div className="flex items-center gap-3 text-sm font-semibold text-gray-700">
                                        <div className="w-10 h-10 rounded-2xl bg-slate-50 flex items-center justify-center shrink-0 group-hover:bg-emerald-50 transition-colors">
                                            <ImageIcon className="w-5 h-5 text-slate-400 group-hover:text-[#57BCA5] transition-colors" />
                                        </div>
                                        <span>{plan.image_per_product_limit} Fotos por Produto</span>
                                    </div>

                                    {(plan.has_featured_products || plan.has_priority_support) && (
                                        <div className="pt-2 flex flex-wrap gap-2">
                                            {plan.has_featured_products && (
                                                <Badge variant="outline" className="rounded-xl border-emerald-100 bg-emerald-50 text-emerald-700 text-[10px] font-black uppercase tracking-tighter">
                                                    Destaque Home
                                                </Badge>
                                            )}
                                            {plan.has_priority_support && (
                                                <Badge variant="outline" className="rounded-xl border-blue-100 bg-blue-50 text-blue-700 text-[10px] font-black uppercase tracking-tighter">
                                                    Suporte VIP
                                                </Badge>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="p-6 border-t border-gray-50 flex gap-3">
                                <Button
                                    onClick={() => handleEdit(plan)}
                                    className="flex-1 bg-gray-900 hover:bg-black text-white rounded-2xl h-12 font-bold shadow-lg transition-all"
                                >
                                    <Pencil className="w-4 h-4 mr-2" />
                                    Editar
                                </Button>
                                <Button
                                    onClick={() => handleDelete(plan.id)}
                                    variant="ghost"
                                    className="w-12 h-12 rounded-2xl hover:bg-red-50 hover:text-red-600 text-gray-400 transition-colors shrink-0"
                                >
                                    <Trash2 className="w-5 h-5" />
                                </Button>
                            </div>
                        </div>
                    )
                })}
            </div>

            {/* Informational Footer Section - Premium Rounded */}
            <div className="bg-[#1a1a1a] rounded-[3rem] p-10 text-white shadow-2xl relative overflow-hidden">
                <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
                    <div className="flex items-center gap-6">
                        <div className="w-20 h-20 rounded-[2rem] bg-[#57BCA5] flex items-center justify-center shadow-2xl shadow-[#57BCA5]/30">
                            <Star className="w-10 h-10 text-white fill-current" />
                        </div>
                        <div>
                            <h3 className="text-2xl font-black">Resumo de Ofertas</h3>
                            <p className="text-slate-400 text-lg">Gerencie o crescimento da sua rede de lojistas</p>
                        </div>
                    </div>
                    <div className="flex items-baseline gap-4">
                        <span className="text-6xl font-black text-[#57BCA5]">{plans.length}</span>
                        <span className="text-xl font-bold text-slate-500 uppercase tracking-widest leading-none">Planos<br />Ativos</span>
                    </div>
                </div>
                {/* Decorative background elements */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-[#57BCA5]/10 rounded-full blur-[100px] -mr-32 -mt-32" />
                <div className="absolute bottom-0 left-0 w-48 h-48 bg-emerald-500/5 rounded-full blur-[80px] -ml-24 -mb-24" />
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
