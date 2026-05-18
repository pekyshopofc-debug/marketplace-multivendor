"use client"

import { useEffect, useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'

interface Props {
    open: boolean
    onOpenChange: (open: boolean) => void
    employee?: any
    onSaved?: () => void
}

export default function EmployeeDialog({ open, onOpenChange, employee, onSaved }: Props) {
    const [name, setName] = useState(employee?.name || '')
    const [email, setEmail] = useState(employee?.email || '')
    const [role, setRole] = useState(employee?.role || 'Vendedor')
    const [permissions, setPermissions] = useState<string[]>(employee?.permissions || [])
    const [saving, setSaving] = useState(false)

    const availablePermissions = [
        { id: 'dashboard', label: 'Visão Geral (Dashboard)' },
        { id: 'pos', label: 'PDV (Ponto de Venda)' },
        { id: 'orders', label: 'Gerenciar Pedidos' },
        { id: 'products', label: 'Gerenciar Produtos' },
        { id: 'customers', label: 'Clientes' },
        { id: 'finance', label: 'Financeiro' },
        { id: 'settings', label: 'Configurações da Loja' },
    ]

    useEffect(() => {
        setName(employee?.name || '')
        setEmail(employee?.email || '')
        setRole(employee?.role || 'Vendedor')
        setPermissions(employee?.permissions || [])
    }, [employee])

    const togglePermission = (id: string) => {
        setPermissions(prev =>
            prev.includes(id)
                ? prev.filter(p => p !== id)
                : [...prev, id]
        )
    }

    const handleSave = async () => {
        setSaving(true)
        try {
            const res = await fetch('/api/seller/employees', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id: employee?.id, name, email, role, permissions })
            })
            if (res.ok) {
                toast.success('Funcionário salvo')
                onOpenChange(false)
                onSaved?.()
            } else {
                const data = await res.json()
                toast.error(data?.error || 'Erro')
            }
        } catch (e) {
            console.error(e)
            toast.error('Erro')
        } finally { setSaving(false) }
    }

    const handleDelete = async () => {
        if (!employee?.id) return
        setSaving(true)
        try {
            const res = await fetch('/api/seller/employees', {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id: employee.id })
            })
            if (res.ok) {
                toast.success('Removido')
                onOpenChange(false)
                onSaved?.()
            } else {
                const data = await res.json()
                toast.error(data?.error || 'Erro')
            }
        } catch (e) {
            console.error(e)
            toast.error('Erro')
        } finally { setSaving(false) }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle>{employee ? 'Editar Funcionário' : 'Adicionar Funcionário'}</DialogTitle>
                </DialogHeader>

                <div className="space-y-6 py-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Nome Completo</Label>
                            <Input value={name} onChange={e => setName(e.target.value)} placeholder="Ex: João da Silva" />
                        </div>
                        <div className="space-y-2">
                            <Label>Email</Label>
                            <Input value={email} onChange={e => setEmail(e.target.value)} placeholder="email@exemplo.com" />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label>Função / Cargo</Label>
                        <select
                            className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm ring-offset-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                            value={role}
                            onChange={e => setRole(e.target.value)}
                        >
                            <option value="Gerente">Gerente</option>
                            <option value="Vendedor">Vendedor</option>
                            <option value="Caixa">Operador de Caixa</option>
                            <option value="Estoquista">Estoquista</option>
                            <option value="Entregador">Entregador</option>
                        </select>
                    </div>

                    <div className="space-y-3">
                        <Label className="text-base font-semibold">Permissões de Acesso</Label>
                        <div className="grid grid-cols-2 gap-3 p-4 bg-slate-50 rounded-xl border border-slate-100">
                            {availablePermissions.map(perm => (
                                <label key={perm.id} className="flex items-center space-x-3 cursor-pointer p-2 hover:bg-white rounded-lg transition-colors">
                                    <input
                                        type="checkbox"
                                        className="w-4 h-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                                        checked={permissions.includes(perm.id)}
                                        onChange={() => togglePermission(perm.id)}
                                    />
                                    <span className="text-sm font-medium text-gray-700 select-none">{perm.label}</span>
                                </label>
                            ))}
                        </div>
                    </div>
                </div>

                <DialogFooter>
                    <div className="flex items-center justify-between w-full">
                        <div>
                            {employee && <Button variant="destructive" onClick={handleDelete} disabled={saving}>Remover</Button>}
                        </div>
                        <div className="flex gap-2">
                            <Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
                            <Button onClick={handleSave} disabled={saving}>{employee ? 'Salvar' : 'Criar'}</Button>
                        </div>
                    </div>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
