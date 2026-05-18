'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/db'
import { Plus, Calendar, Tag, Search, Globe, Store, Percent, DollarSign, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'

export default function AdminCampaignsPage() {
    const [campaigns, setCampaigns] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [isCreating, setIsCreating] = useState(false)

    // New Campaign Form State
    const [newCampaign, setNewCampaign] = useState({
        title: '',
        description: '',
        voucher_code: '',
        discount_type: 'percent', // percent or fixed
        discount_value: '',
        min_order_amount: '',
        start_date: '',
        end_date: ''
    })

    useEffect(() => {
        fetchCampaigns()
    }, [])

    const fetchCampaigns = async () => {
        setLoading(true)
        const { data, error } = await supabase
            .from('campaigns')
            .select('*')
            .order('created_at', { ascending: false })

        if (data) setCampaigns(data)
        setLoading(false)
    }

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            const { error } = await supabase.from('campaigns').insert({
                title: newCampaign.title,
                description: newCampaign.description,
                voucher_code: newCampaign.voucher_code.toUpperCase(),
                discount_type: newCampaign.discount_type,
                discount_value: parseFloat(newCampaign.discount_value),
                min_order_amount: parseFloat(newCampaign.min_order_amount) || 0,
                start_date: new Date(newCampaign.start_date).toISOString(),
                end_date: new Date(newCampaign.end_date).toISOString(),
                is_active: true
            })

            if (error) throw error

            toast.success('Campanha criada com sucesso!')
            setIsCreating(false)
            setNewCampaign({
                title: '',
                description: '',
                voucher_code: '',
                discount_type: 'percent',
                discount_value: '',
                min_order_amount: '',
                start_date: '',
                end_date: ''
            })
            fetchCampaigns()
        } catch (error) {
            console.error(error)
            toast.error('Erro ao criar campanha')
        }
    }

    const handleDelete = async (id: string) => {
        if (!confirm('Tem certeza que deseja excluir esta campanha?')) return

        const { error } = await supabase.from('campaigns').delete().eq('id', id)
        if (!error) {
            toast.success('Campanha excluída')
            fetchCampaigns()
        } else {
            toast.error('Erro ao excluir')
        }
    }

    return (
        <div className="p-8 max-w-7xl mx-auto space-y-8">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-slate-800">Campanhas Oficiais</h1>
                    <p className="text-slate-500 mt-1">Crie eventos sazonais e convide lojas para participar.</p>
                </div>
                <button
                    onClick={() => setIsCreating(true)}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-3 rounded-xl font-medium flex items-center gap-2 transition-all shadow-lg shadow-emerald-600/20"
                >
                    <Plus className="w-5 h-5" />
                    Nova Campanha
                </button>
            </div>

            {isCreating && (
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 animate-in slide-in-from-top-4">
                    <h2 className="text-lg font-bold mb-6 text-slate-800">Criar Nova Campanha</h2>
                    <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="col-span-2">
                            <label className="block text-sm font-medium text-slate-700 mb-2">Título da Campanha</label>
                            <input
                                required
                                value={newCampaign.title}
                                onChange={e => setNewCampaign({ ...newCampaign, title: e.target.value })}
                                placeholder="Ex: Black Friday 2024"
                                className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-emerald-500/20 outline-none"
                            />
                        </div>

                        <div className="col-span-2">
                            <label className="block text-sm font-medium text-slate-700 mb-2">Descrição (Convite para Lojas)</label>
                            <textarea
                                required
                                value={newCampaign.description}
                                onChange={e => setNewCampaign({ ...newCampaign, description: e.target.value })}
                                placeholder="Explique os benefícios para as lojas participarem..."
                                className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-emerald-500/20 outline-none"
                                rows={3}
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">Código do Cupom (Cliente)</label>
                            <div className="relative">
                                <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                                <input
                                    required
                                    value={newCampaign.voucher_code}
                                    onChange={e => setNewCampaign({ ...newCampaign, voucher_code: e.target.value.toUpperCase() })}
                                    placeholder="BLACK10"
                                    className="w-full pl-10 pr-4 py-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-emerald-500/20 outline-none uppercase font-bold text-slate-700"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">Tipo de Desconto</label>
                                <select
                                    value={newCampaign.discount_type}
                                    onChange={e => setNewCampaign({ ...newCampaign, discount_type: e.target.value as 'percent' | 'fixed' })}
                                    className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-emerald-500/20 outline-none"
                                >
                                    <option value="percent">Porcentagem (%)</option>
                                    <option value="fixed">Valor Fixo (R$)</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">Valor do Desconto</label>
                                <div className="relative">
                                    {newCampaign.discount_type === 'percent' ? (
                                        <Percent className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                    ) : (
                                        <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                    )}
                                    <input
                                        type="number"
                                        required
                                        value={newCampaign.discount_value}
                                        onChange={e => setNewCampaign({ ...newCampaign, discount_value: e.target.value })}
                                        placeholder="10"
                                        className="w-full pl-10 pr-4 py-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-emerald-500/20 outline-none"
                                    />
                                </div>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">Data de Início</label>
                            <input
                                type="datetime-local"
                                required
                                value={newCampaign.start_date}
                                onChange={e => setNewCampaign({ ...newCampaign, start_date: e.target.value })}
                                className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-emerald-500/20 outline-none"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">Data de Término</label>
                            <input
                                type="datetime-local"
                                required
                                value={newCampaign.end_date}
                                onChange={e => setNewCampaign({ ...newCampaign, end_date: e.target.value })}
                                className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-emerald-500/20 outline-none"
                            />
                        </div>

                        <div className="col-span-2 flex justify-end gap-3 pt-4 border-t border-slate-100">
                            <button
                                type="button"
                                onClick={() => setIsCreating(false)}
                                className="px-6 py-2.5 text-slate-600 hover:bg-slate-50 font-medium rounded-lg transition-colors"
                            >
                                Cancelar
                            </button>
                            <button
                                type="submit"
                                className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-2.5 rounded-lg font-bold shadow-lg shadow-emerald-600/20 transition-all hover:-translate-y-0.5"
                            >
                                Publicar Campanha
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div className="grid grid-cols-1 gap-6">
                {campaigns.map(campaign => (
                    <div key={campaign.id} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 flex flex-col md:flex-row justify-between gap-6 hover:shadow-md transition-shadow">
                        <div className="space-y-4 flex-1">
                            <div className="flex items-start justify-between">
                                <div>
                                    <h3 className="text-xl font-bold text-slate-800">{campaign.title}</h3>
                                    <p className="text-slate-500 mt-1 max-w-2xl">{campaign.description}</p>
                                </div>
                                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${campaign.is_active ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
                                    {campaign.is_active ? 'Ativa' : 'Encerrada'}
                                </span>
                            </div>

                            <div className="flex flex-wrap items-center gap-4 text-sm text-slate-600">
                                <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
                                    <Tag className="w-4 h-4 text-emerald-500" />
                                    <span>Cupom: <strong className="text-slate-900">{campaign.voucher_code}</strong></span>
                                </div>
                                <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
                                    <Percent className="w-4 h-4 text-blue-500" />
                                    <span>Desconto: <strong>{campaign.discount_type === 'percent' ? `${campaign.discount_value}%` : `R$ ${campaign.discount_value}`}</strong></span>
                                </div>
                                <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
                                    <Calendar className="w-4 h-4 text-purple-500" />
                                    <span>{format(new Date(campaign.start_date), "dd/MM")} até {format(new Date(campaign.end_date), "dd/MM/yyyy")}</span>
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-col justify-center items-end gap-3 min-w-[150px] border-t md:border-t-0 md:border-l border-slate-100 md:pl-6 pt-4 md:pt-0">
                            <div className="text-center">
                                <span className="block text-2xl font-bold text-slate-900">
                                    {/* Placeholder for participant count - would need join */}
                                    -
                                </span>
                                <span className="text-xs text-slate-500 font-medium uppercase tracking-wider">Lojas Participantes</span>
                            </div>
                            <button
                                onClick={() => handleDelete(campaign.id)}
                                className="text-red-500 hover:text-red-700 hover:bg-red-50 p-2 rounded-lg transition-colors"
                            >
                                <Trash2 className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                ))}

                {!loading && campaigns.length === 0 && !isCreating && (
                    <div className="text-center py-20 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200">
                        <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm border border-slate-100">
                            <Store className="w-8 h-8 text-slate-300" />
                        </div>
                        <h3 className="text-lg font-bold text-slate-900">Nenhuma campanha ativa</h3>
                        <p className="text-slate-500">Crie sua primeira campanha para engajar as lojas!</p>
                    </div>
                )}
            </div>
        </div>
    )
}
