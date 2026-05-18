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
        <div className="space-y-8 max-w-[1400px] mx-auto pb-12">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-4xl font-extrabold text-[#1a1a1a] tracking-tight">Gerenciar Funcionários</h1>
                    <p className="text-lg text-gray-500 mt-2">Cadastre e gerencie funcionários e suas permissões</p>
                </div>

                <Button className="h-12 px-6 rounded-2xl bg-[#57BCA5] hover:bg-[#4aa892] text-white shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5 gap-2 font-bold" onClick={openCreate}>
                    <Plus className="w-5 h-5" /> Adicionar Funcionário
                </Button>
            </div>

            <div className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-gray-100">
                <div className="flex flex-col gap-6">
                    <Input
                        placeholder="Buscar por nome ou e-mail..."
                        value={query}
                        onChange={e => setQuery(e.target.value)}
                        className="pl-6 h-14 rounded-2xl bg-gray-50 border-gray-200 focus:bg-white focus:border-[#57BCA5] focus:ring-4 focus:ring-[#57BCA5]/10 transition-all text-lg font-medium shadow-sm"
                    />

                    {loading ? (
                        <div className="flex justify-center py-12">
                            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#57BCA5]"></div>
                        </div>
                    ) : (
                        <div>
                            {employees.length === 0 ? (
                                <div className="py-20 text-center text-gray-500 flex flex-col items-center">
                                    <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4 text-2xl">👷</div>
                                    <p className="text-lg font-medium">Nenhum funcionário cadastrado</p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {employees.map(emp => (
                                        <div
                                            key={emp.id}
                                            onClick={() => openEdit(emp)}
                                            className="group p-6 bg-gray-50 hover:bg-white rounded-[2rem] border border-gray-100 hover:border-emerald-100 hover:shadow-lg hover:shadow-emerald-900/5 transition-all cursor-pointer relative overflow-hidden"
                                        >
                                            <div className="flex items-start justify-between mb-4">
                                                <div className="w-12 h-12 rounded-2xl bg-white border border-gray-100 flex items-center justify-center text-xl shadow-sm group-hover:scale-110 transition-transform">
                                                    👤
                                                </div>
                                                <div className="px-3 py-1 bg-white rounded-full text-xs font-bold text-gray-500 border border-gray-100 group-hover:border-emerald-200 group-hover:text-emerald-600 transition-colors">
                                                    {emp.role}
                                                </div>
                                            </div>

                                            <div>
                                                <div className="font-bold text-lg text-gray-900 mb-1 group-hover:text-[#57BCA5] transition-colors">{emp.name}</div>
                                                <div className="text-sm text-gray-500 font-medium">{emp.email}</div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            <EmployeeDialog open={isDialogOpen} onOpenChange={setIsDialogOpen} employee={selected} onSaved={fetchEmployees} />
        </div>
    )
}
