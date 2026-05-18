'use client'

import { useState } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Loader2, UserPlus } from 'lucide-react'
import { toast } from 'sonner'

interface CustomerDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    onSuccess: (customer: any) => void
}

export default function CustomerDialog({
    open,
    onOpenChange,
    onSuccess
}: CustomerDialogProps) {
    const [loading, setLoading] = useState(false)
    const [formData, setFormData] = useState({
        full_name: '',
        email: '',
        phone: '',
        cpf_cnpj: ''
    })

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!formData.full_name) {
            toast.error('O nome é obrigatório')
            return
        }

        setLoading(true)
        try {
            const response = await fetch('/api/seller/customers', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.error || 'Erro ao cadastrar cliente')
            }

            toast.success('Cliente cadastrado com sucesso!')
            onSuccess(data)
            onOpenChange(false)
            setFormData({ full_name: '', email: '', phone: '', cpf_cnpj: '' })
        } catch (error: any) {
            toast.error(error.message || 'Erro ao cadastrar cliente')
        } finally {
            setLoading(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <UserPlus className="w-5 h-5 text-green-600" />
                        Novo Cliente
                    </DialogTitle>
                    <DialogDescription>
                        Cadastre um novo cliente para vincular a esta venda.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4 py-4">
                    <div className="space-y-2">
                        <Label htmlFor="full_name">Nome Completo *</Label>
                        <Input
                            id="full_name"
                            placeholder="John Doe"
                            value={formData.full_name}
                            onChange={e => setFormData({ ...formData, full_name: e.target.value })}
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input
                            id="email"
                            type="email"
                            placeholder="john@example.com"
                            value={formData.email}
                            onChange={e => setFormData({ ...formData, email: e.target.value })}
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="phone">Telefone</Label>
                            <Input
                                id="phone"
                                placeholder="(00) 00000-0000"
                                value={formData.phone}
                                onChange={e => setFormData({ ...formData, phone: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="cpf_cnpj">CPF / CNPJ</Label>
                            <Input
                                id="cpf_cnpj"
                                placeholder="000.000.000-00"
                                value={formData.cpf_cnpj}
                                onChange={e => setFormData({ ...formData, cpf_cnpj: e.target.value })}
                            />
                        </div>
                    </div>
                </form>

                <DialogFooter>
                    <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={loading}>
                        Cancelar
                    </Button>
                    <Button
                        onClick={handleSubmit}
                        disabled={loading}
                        className="bg-green-600 hover:bg-green-700 text-white"
                    >
                        {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <UserPlus className="w-4 h-4 mr-2" />}
                        Cadastrar Cliente
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
