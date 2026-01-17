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
    const [saving, setSaving] = useState(false)

    useEffect(() => {
        setName(employee?.name || '')
        setEmail(employee?.email || '')
    }, [employee])

    const handleSave = async () => {
        setSaving(true)
        try {
            const res = await fetch('/api/seller/employees', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id: employee?.id, name, email })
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
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{employee ? 'Editar Funcionário' : 'Adicionar Funcionário'}</DialogTitle>
                </DialogHeader>

                <div className="space-y-4 py-2">
                    <div>
                        <Label>Nome</Label>
                        <Input value={name} onChange={e => setName(e.target.value)} />
                    </div>
                    <div>
                        <Label>Email</Label>
                        <Input value={email} onChange={e => setEmail(e.target.value)} />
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
