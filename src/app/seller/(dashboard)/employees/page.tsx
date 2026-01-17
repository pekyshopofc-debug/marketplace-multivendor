"use client"

import { useEffect, useState } from 'react'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Plus } from 'lucide-react'
import EmployeeDialog from './EmployeeDialog'

export default function EmployeesPage() {
    const [query, setQuery] = useState('')
    const [employees, setEmployees] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [selected, setSelected] = useState<any>(null)

    const fetchEmployees = async () => {
        setLoading(true)
        try {
            const res = await fetch('/api/seller/employees')
            if (res.ok) {
                const data = await res.json()
                setEmployees(data)
            }
        } catch (e) {
            console.error('fetch employees', e)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => { fetchEmployees() }, [])

    const openCreate = () => { setSelected(null); setIsDialogOpen(true) }
    const openEdit = (emp: any) => { setSelected(emp); setIsDialogOpen(true) }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-extrabold text-gray-900">Gerenciar Funcionários</h1>
                    <p className="text-gray-500 mt-1">Cadastre e gerencie funcionários e suas permissões</p>
                </div>

                <Button className="gap-2" onClick={openCreate}><Plus className="w-4 h-4" /> Adicionar Funcionário</Button>
            </div>

            <Card className="p-4">
                <Input placeholder="Buscar por nome ou e-mail..." value={query} onChange={e => setQuery(e.target.value)} />
            </Card>

            <Card className="p-6">
                {loading ? (
                    <p>Carregando...</p>
                ) : (
                    <div>
                        {employees.length === 0 ? (
                            <div className="py-12 text-center text-gray-500">Nenhum funcionário cadastrado</div>
                        ) : (
                            <div className="space-y-3">
                                {employees.map(emp => (
                                    <div key={emp.id} onClick={() => openEdit(emp)} className="p-4 bg-white rounded-lg shadow-sm border flex items-center justify-between cursor-pointer hover:shadow-md">
                                        <div>
                                            <div className="font-medium">{emp.name}</div>
                                            <div className="text-sm text-gray-500">{emp.email}</div>
                                        </div>
                                        <div className="text-sm text-gray-500">{emp.role}</div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </Card>

            <EmployeeDialog open={isDialogOpen} onOpenChange={setIsDialogOpen} employee={selected} onSaved={fetchEmployees} />
        </div>
    )
}
