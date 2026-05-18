'use client'

import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Loader2, Store, Ticket, CreditCard } from 'lucide-react'
import { toast } from 'sonner'

interface Plan {
    id: string
    name: string
    monthly_price: number
    quarterly_price: number
    semiannual_price: number
    annual_price: number
    is_active: boolean
}

interface Voucher {
    id: string
    code: string
    description: string
    trial_days: number
    max_uses: number
    current_uses: number
    is_active: boolean
    plan_id?: string
}

interface ActivateStoreDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    storeId: string
    storeName: string
    onSuccess: () => void
}

export default function ActivateStoreDialog({
    open,
    onOpenChange,
    storeId,
    storeName,
    onSuccess
}: ActivateStoreDialogProps) {
    const [loading, setLoading] = useState(false)
    const [plans, setPlans] = useState<Plan[]>([])
    const [vouchers, setVouchers] = useState<Voucher[]>([])
    const [loadingData, setLoadingData] = useState(true)

    // Form states
    const [selectedPlan, setSelectedPlan] = useState('')
    const [voucherCode, setVoucherCode] = useState('')
    const [activeTab, setActiveTab] = useState('plan')

    useEffect(() => {
        if (open) {
            loadData()
        }
    }, [open])

    const loadData = async () => {
        setLoadingData(true)
        try {
            // Load plans
            const plansRes = await fetch('/api/admin/plans')
            const plansData = await plansRes.json()
            setPlans(Array.isArray(plansData) ? plansData : [])

            // Load vouchers
            const vouchersRes = await fetch('/api/admin/vouchers')
            const vouchersData = await vouchersRes.json()
            setVouchers(Array.isArray(vouchersData) ? vouchersData : [])
        } catch (error) {
            console.error('Failed to load data', error)
            toast.error('Erro ao carregar planos e vouchers')
        } finally {
            setLoadingData(false)
        }
    }

    const getPlanDetails = (planId: string) => {
        const plan = plans.find(p => p.id === planId)
        if (!plan) return { period: 'monthly', price: 0, planName: '' }

        const name = plan.name.toLowerCase()
        if (name.includes('anual')) return { period: 'annual', price: plan.annual_price || plan.monthly_price * 12, planName: plan.name }
        if (name.includes('semestral')) return { period: 'semiannual', price: plan.semiannual_price || plan.monthly_price * 6, planName: plan.name }
        if (name.includes('trimestral')) return { period: 'quarterly', price: plan.quarterly_price || plan.monthly_price * 3, planName: plan.name }

        return { period: 'monthly', price: plan.monthly_price, planName: plan.name }
    }

    const handleActivate = async () => {
        const isVoucher = activeTab === 'voucher'

        if (!selectedPlan) {
            toast.error('Selecione um plano')
            return
        }

        if (isVoucher && !voucherCode.trim()) {
            toast.error('Digite o código do voucher')
            return
        }

        const { period } = getPlanDetails(selectedPlan)

        setLoading(true)
        try {
            const body: any = {
                planId: selectedPlan,
                period: period
            }

            if (isVoucher) {
                body.voucherCode = voucherCode
            }

            const res = await fetch(`/api/admin/stores/${storeId}/activate`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            })

            if (!res.ok) {
                const error = await res.json()
                throw new Error(error.message || 'Erro ao ativar loja')
            }

            toast.success(isVoucher ? 'Loja ativada com voucher!' : 'Loja ativada com sucesso!')
            onSuccess()
            onOpenChange(false)
        } catch (error: any) {
            toast.error(error.message)
        } finally {
            setLoading(false)
        }
    }

    const handleSelectVoucher = (voucher: Voucher) => {
        setVoucherCode(voucher.code)
        if (voucher.plan_id) {
            setSelectedPlan(voucher.plan_id)
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[600px]">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-xl">
                        <Store className="w-5 h-5 text-primary" />
                        Ativar Loja: <span className="text-primary">{storeName}</span>
                    </DialogTitle>
                    <DialogDescription>
                        Configure a assinatura para liberar o acesso desta loja.
                    </DialogDescription>
                </DialogHeader>

                {loadingData ? (
                    <div className="flex items-center justify-center py-12">
                        <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
                    </div>
                ) : (
                    <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                        <TabsList className="grid w-full grid-cols-2 mb-6">
                            <TabsTrigger value="plan" className="flex items-center gap-2">
                                <CreditCard className="w-4 h-4" />
                                Plano Direto
                            </TabsTrigger>
                            <TabsTrigger value="voucher" className="flex items-center gap-2">
                                <Ticket className="w-4 h-4" />
                                Com Voucher
                            </TabsTrigger>
                        </TabsList>

                        <div className="space-y-6">
                            <div className="space-y-2">
                                <Label htmlFor="plan" className="text-sm font-medium">Selecione o Plano</Label>
                                <Select value={selectedPlan} onValueChange={setSelectedPlan}>
                                    <SelectTrigger className="h-11">
                                        <SelectValue placeholder="Escolha um plano..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {plans.filter(p => p.is_active).map(plan => {
                                            const details = getPlanDetails(plan.id)
                                            return (
                                                <SelectItem key={plan.id} value={plan.id}>
                                                    <div className="flex justify-between w-full min-w-[300px] items-center">
                                                        <span>{plan.name}</span>
                                                        <span className="font-bold text-primary">
                                                            R$ {details.price.toFixed(2)}
                                                            <span className="text-xs font-normal text-muted-foreground ml-1">
                                                                /{details.period === 'monthly' ? 'mês' :
                                                                    details.period === 'annual' ? 'ano' :
                                                                        details.period === 'quarterly' ? 'trimestre' : 'semestre'}
                                                            </span>
                                                        </span>
                                                    </div>
                                                </SelectItem>
                                            )
                                        })}
                                    </SelectContent>
                                </Select>
                            </div>

                            {activeTab === 'voucher' && (
                                <div className="space-y-4 pt-2 border-t border-dashed">
                                    <div className="space-y-2">
                                        <Label htmlFor="voucher">Código do Voucher</Label>
                                        <Input
                                            id="voucher"
                                            placeholder="Digite o código aqui..."
                                            value={voucherCode}
                                            onChange={(e) => setVoucherCode(e.target.value.toUpperCase())}
                                            className="uppercase font-mono tracking-wider h-11"
                                        />
                                    </div>

                                    {vouchers.length > 0 && (
                                        <div className="space-y-2">
                                            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Disponíveis:</p>
                                            <div className="flex flex-wrap gap-2">
                                                {vouchers.filter(v => v.is_active && (!v.max_uses || v.current_uses < v.max_uses)).map(voucher => (
                                                    <button
                                                        key={voucher.id}
                                                        type="button"
                                                        onClick={() => handleSelectVoucher(voucher)}
                                                        className={`px-3 py-1.5 text-xs font-mono font-bold rounded-full border transition-all ${voucherCode === voucher.code
                                                                ? 'bg-primary text-primary-foreground border-primary ring-2 ring-primary/20'
                                                                : 'bg-secondary/50 text-secondary-foreground hover:bg-secondary border-transparent'
                                                            }`}
                                                    >
                                                        {voucher.code}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {selectedPlan && (
                                <div className={`p-4 rounded-xl border ${activeTab === 'voucher' && voucherCode ? 'bg-green-50 border-green-200' : 'bg-blue-50 border-blue-200'} transition-colors`}>
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <p className={`text-sm font-semibold ${activeTab === 'voucher' && voucherCode ? 'text-green-900' : 'text-blue-900'}`}>
                                                Resumo da Ativação
                                            </p>
                                            <p className="text-2xl font-black mt-1 text-gray-900">
                                                {getPlanDetails(selectedPlan).planName}
                                            </p>
                                        </div>
                                        {activeTab === 'voucher' && voucherCode && (
                                            <div className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs font-bold uppercase tracking-wider">
                                                Voucher Aplicado
                                            </div>
                                        )}
                                    </div>

                                    <div className="mt-3 text-sm text-gray-600">
                                        {activeTab === 'voucher' && voucherCode ? (
                                            <span>
                                                A loja será ativada com o plano selecionado e o período trial/desconto do voucher <strong>{voucherCode}</strong>.
                                            </span>
                                        ) : (
                                            <span>
                                                Cobrança recorrente de <strong>R$ {getPlanDetails(selectedPlan).price.toFixed(2)}</strong>. Ativação imediata.
                                            </span>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>

                        <DialogFooter className="mt-8">
                            <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={loading} className="h-11">
                                Cancelar
                            </Button>
                            <Button
                                onClick={handleActivate}
                                disabled={loading || !selectedPlan || (activeTab === 'voucher' && !voucherCode)}
                                className="h-11 px-8 font-semibold bg-primary hover:bg-primary/90"
                            >
                                {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Check className="w-4 h-4 mr-2" />}
                                Confirmar Ativação
                            </Button>
                        </DialogFooter>
                    </Tabs>
                )}
            </DialogContent>
        </Dialog>
    )
}

function Check({ className }: { className?: string }) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
        >
            <polyline points="20 6 9 17 4 12" />
        </svg>
    )
}
