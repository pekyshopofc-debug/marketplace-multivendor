'use client'

import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Plus, Ticket, Check, Eye, X, Copy, Pencil, Trash2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import VoucherDialog from './VoucherDialog'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'

interface Voucher {
    id: string
    code: string
    description: string
    plan_id: string
    plan_name?: string
    max_uses: number | null
    trial_days: number
    current_uses: number
    valid_until: string | null
    is_active: boolean
    created_at: string
}

interface VouchersManagerProps {
    initialVouchers: Voucher[]
}

export default function VouchersManager({ initialVouchers }: VouchersManagerProps) {
    const router = useRouter()
    const [vouchers, setVouchers] = useState<Voucher[]>(initialVouchers)
    const [dialogOpen, setDialogOpen] = useState(false)
    const [selectedVoucher, setSelectedVoucher] = useState<Voucher | null>(null)

    // Stats Calculations
    const totalVouchers = vouchers.length
    const activeVouchers = vouchers.filter(v => v.is_active).length
    const totalUses = vouchers.reduce((acc, v) => acc + (v.current_uses || 0), 0)
    const expiredVouchers = vouchers.filter(v => v.valid_until && new Date(v.valid_until) < new Date()).length

    const handleCreate = () => {
        setSelectedVoucher(null)
        setDialogOpen(true)
    }

    const handleEdit = (voucher: Voucher) => {
        setSelectedVoucher(voucher)
        setDialogOpen(true)
    }

    const handleDelete = async (id: string) => {
        if (!confirm('Tem certeza que deseja excluir este voucher?')) return

        try {
            const res = await fetch(`/api/admin/vouchers/${id}`, { method: 'DELETE' })
            if (!res.ok) throw new Error('Erro ao excluir')

            toast.success('Voucher excluído')
            router.refresh()
            // Atualizar estado local para feedback imediato (opcional, router.refresh já deve cuidar)
            setVouchers(prev => prev.filter(v => v.id !== id))
        } catch (error) {
            toast.error('Erro ao excluir voucher')
        }
    }

    const handleToggleActive = async (voucher: Voucher, newState: boolean) => {
        // Optimistic update
        setVouchers(prev => prev.map(v => v.id === voucher.id ? { ...v, is_active: newState } : v))

        try {
            const res = await fetch(`/api/admin/vouchers/${voucher.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...voucher, is_active: newState })
            })
            if (!res.ok) throw new Error()
            toast.success(`Voucher ${newState ? 'ativado' : 'desativado'}`)
            router.refresh()
        } catch (error) {
            toast.error('Erro ao atualizar status')
            // Revert
            setVouchers(prev => prev.map(v => v.id === voucher.id ? { ...v, is_active: !newState } : v))
        }
    }

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text)
        toast.success('Código copiado!')
    }

    return (
        <div className="space-y-8 max-w-7xl mx-auto pb-20">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-extrabold text-primary tracking-tight">
                        Gerenciar Vouchers
                    </h1>
                    <p className="text-muted-foreground mt-1 text-base">
                        Crie códigos de ativação de planos para novos lojistas
                    </p>
                </div>
                <Button
                    onClick={handleCreate}
                    className="rounded-lg h-10 px-4 shadow-sm bg-primary hover:bg-primary/90 text-primary-foreground font-semibold flex items-center gap-2"
                >
                    <Plus className="w-4 h-4" />
                    Novo Voucher
                </Button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card className="p-6 flex items-center justify-between shadow-sm border-none bg-white rounded-xl">
                    <div>
                        <p className="text-sm font-medium text-gray-500">Total de Vouchers</p>
                        <h3 className="text-3xl font-bold text-gray-900 mt-1">{totalVouchers}</h3>
                    </div>
                    <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600">
                        <Ticket className="w-6 h-6" />
                    </div>
                </Card>
                <Card className="p-6 flex items-center justify-between shadow-sm border-none bg-white rounded-xl">
                    <div>
                        <p className="text-sm font-medium text-gray-500">Vouchers Ativos</p>
                        <h3 className="text-3xl font-bold text-green-600 mt-1">{activeVouchers}</h3>
                    </div>
                    <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center text-green-600">
                        <Check className="w-6 h-6" />
                    </div>
                </Card>
                <Card className="p-6 flex items-center justify-between shadow-sm border-none bg-white rounded-xl">
                    <div>
                        <p className="text-sm font-medium text-gray-500">Total de Usos</p>
                        <h3 className="text-3xl font-bold text-purple-600 mt-1">{totalUses}</h3>
                    </div>
                    <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center text-purple-600">
                        <Eye className="w-6 h-6" />
                    </div>
                </Card>
                <Card className="p-6 flex items-center justify-between shadow-sm border-none bg-white rounded-xl">
                    <div>
                        <p className="text-sm font-medium text-gray-500">Expirados</p>
                        <h3 className="text-3xl font-bold text-red-600 mt-1">{expiredVouchers}</h3>
                    </div>
                    <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center text-red-600">
                        <X className="w-6 h-6" />
                    </div>
                </Card>
            </div>

            {/* List Header */}
            <h3 className="text-lg font-bold text-gray-900">Lista de Vouchers</h3>

            {/* Vouchers List */}
            <div className="space-y-4">
                {vouchers.map(voucher => (
                    <div
                        key={voucher.id}
                        className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 transition-all hover:shadow-md"
                    >
                        <div className="flex flex-col gap-2">
                            <div className="flex items-center gap-3">
                                <div className="bg-blue-50 text-blue-700 px-3 py-1 rounded-lg font-mono font-bold text-base border border-blue-100 flex items-center gap-2">
                                    {voucher.code}
                                </div>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 text-gray-400 hover:text-blue-600"
                                    onClick={() => copyToClipboard(voucher.code)}
                                >
                                    <Copy className="w-4 h-4" />
                                </Button>
                                <Badge
                                    className={`${voucher.is_active ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'} border-none px-2 py-0.5`}
                                >
                                    {voucher.is_active ? 'Ativo' : 'Inativo'}
                                </Badge>
                            </div>
                            <div className="flex items-center gap-4 text-sm text-gray-500">
                                <span><span className="font-semibold text-gray-900">Plano:</span> {voucher.plan_name || 'N/A'}</span>
                                <span><span className="font-semibold text-gray-900">Usos:</span> {voucher.current_uses}/{voucher.max_uses || '∞'}</span>
                                {voucher.valid_until && (
                                    <span><span className="font-semibold text-gray-900">Validade:</span> {new Date(voucher.valid_until).toLocaleDateString('pt-BR')}</span>
                                )}
                            </div>
                        </div>

                        <div className="flex items-center gap-3 w-full md:w-auto justify-end">
                            <Switch
                                checked={Boolean(voucher.is_active)}
                                onCheckedChange={(c) => handleToggleActive(voucher, c)}
                            />
                            <div className="w-px h-6 bg-gray-200 mx-1"></div>
                            <Button
                                variant="outline"
                                size="sm"
                                className="h-9 w-9 p-0 rounded-lg hover:bg-gray-50"
                                onClick={() => handleEdit(voucher)}
                            >
                                <Pencil className="w-4 h-4 text-gray-600" />
                            </Button>
                            <Button
                                variant="destructive"
                                size="sm"
                                className="h-9 w-9 p-0 rounded-lg bg-red-500 hover:bg-red-600"
                                onClick={() => handleDelete(voucher.id)}
                            >
                                <Trash2 className="w-4 h-4 text-white" />
                            </Button>
                        </div>
                    </div>
                ))}

                {vouchers.length === 0 && (
                    <div className="text-center py-12 text-gray-500 bg-white rounded-xl border border-dashed border-gray-200">
                        <Ticket className="w-12 h-12 mx-auto text-gray-300 mb-4" />
                        <h3 className="text-lg font-medium text-gray-900">Nenhum voucher criado</h3>
                        <p className="mt-1">Comece criando seu primeiro código promocional.</p>
                    </div>
                )}
            </div>

            <VoucherDialog
                open={dialogOpen}
                onOpenChange={setDialogOpen}
                voucher={selectedVoucher}
                onSuccess={() => router.refresh()}
            />
        </div>
    )
}
