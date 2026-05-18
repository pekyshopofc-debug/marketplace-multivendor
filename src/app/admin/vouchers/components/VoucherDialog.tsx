'use client'

import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Loader2, Check } from 'lucide-react'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'

interface Voucher {
    id: string
    code: string
    description: string
    plan_id: string
    max_uses: number | null
    trial_days: number
    current_uses: number
    valid_until: string | null
    is_active: boolean
}

interface Plan {
    id: string
    name: string
    monthly_price: number
}

interface VoucherDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    voucher: Voucher | null
    onSuccess: () => void
}

export default function VoucherDialog({
    open,
    onOpenChange,
    voucher,
    onSuccess
}: VoucherDialogProps) {
    const router = useRouter()
    const [loading, setLoading] = useState(false)
    const [plans, setPlans] = useState<Plan[]>([])
    const [formData, setFormData] = useState({
        code: '',
        description: '',
        plan_id: '',
        max_uses: '',
        trial_days: 0,
        valid_until: '',
        is_active: true
    })

    // Fetch Plans
    useEffect(() => {
        if (open) {
            fetch('/api/admin/plans')
                .then(res => res.json())
                .then(data => setPlans(data))
                .catch(err => console.error(err))
        }
    }, [open])

    useEffect(() => {
        if (voucher) {
            setFormData({
                code: voucher.code,
                description: voucher.description || '',
                plan_id: voucher.plan_id || '',
                max_uses: voucher.max_uses ? String(voucher.max_uses) : '',
                trial_days: voucher.trial_days || 0,
                valid_until: voucher.valid_until ? voucher.valid_until.split('T')[0] : '', // Format YYYY-MM-DD
                is_active: Boolean(voucher.is_active)
            })
        } else {
            setFormData({
                code: '',
                description: '',
                plan_id: '',
                max_uses: '',
                trial_days: 0,
                valid_until: '',
                is_active: true
            })
        }
    }, [voucher, open])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)

        try {
            const url = voucher ? `/api/admin/vouchers/${voucher.id}` : '/api/admin/vouchers'
            const method = voucher ? 'PUT' : 'POST'

            const payload = {
                ...formData,
                max_uses: formData.max_uses ? parseInt(formData.max_uses) : null,
                trial_days: Number(formData.trial_days),
                valid_until: formData.valid_until ? new Date(formData.valid_until).toISOString() : null
            }

            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            })

            if (!res.ok) {
                const error = await res.json()
                throw new Error(error.error || 'Erro ao salvar voucher')
            }

            toast.success(voucher ? 'Voucher atualizado!' : 'Voucher criado!')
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
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle>{voucher ? 'Editar Voucher' : 'Novo Voucher'}</DialogTitle>
                    <DialogDescription>
                        Crie códigos promocionais para seus clientes.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="code">Código do Voucher</Label>
                        <Input
                            id="code"
                            value={formData.code}
                            onChange={e => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                            placeholder="Ex: PROMOCAO2024"
                            required
                            className="uppercase font-bold tracking-wider"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="plan">Plano Aplicável</Label>
                        <Select
                            value={formData.plan_id}
                            onValueChange={val => setFormData({ ...formData, plan_id: val })}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Selecione um plano..." />
                            </SelectTrigger>
                            <SelectContent>
                                {plans.map(plan => (
                                    <SelectItem key={plan.id} value={plan.id}>
                                        {plan.name} - R$ {plan.monthly_price?.toFixed(2)}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="max_uses">Limite de Usos</Label>
                            <Input
                                id="max_uses"
                                type="number"
                                value={formData.max_uses}
                                onChange={e => setFormData({ ...formData, max_uses: e.target.value })}
                                placeholder="Vazio = Infinito"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="valid_until">Válido Até</Label>
                            <Input
                                id="valid_until"
                                type="date"
                                value={formData.valid_until}
                                onChange={e => setFormData({ ...formData, valid_until: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="trial">Dias de Teste Extra</Label>
                            <Input
                                id="trial"
                                type="number"
                                value={formData.trial_days}
                                onChange={e => setFormData({ ...formData, trial_days: parseInt(e.target.value) })}
                                placeholder="0"
                            />
                        </div>
                    </div>

                    <div className="flex items-center justify-between p-3 border rounded-lg bg-gray-50/50">
                        <Label htmlFor="active" className="cursor-pointer">Voucher Ativo</Label>
                        <Switch
                            id="active"
                            checked={formData.is_active}
                            onCheckedChange={c => setFormData({ ...formData, is_active: c })}
                        />
                    </div>

                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                            Cancelar
                        </Button>
                        <Button type="submit" disabled={loading} className="bg-primary hover:bg-primary/90">
                            {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Check className="w-4 h-4 mr-2" />}
                            Salvar
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
