'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/db'
import { Plus, Tag, Check, X, Calendar, Percent, DollarSign, Store, AlertCircle } from 'lucide-react'
import { toast } from 'sonner'
import { format } from 'date-fns'
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default function SellerCampaignsPage() {
    const [activeTab, setActiveTab] = useState('marketplace')
    const [campaigns, setCampaigns] = useState<any[]>([])
    const [myVouchers, setMyVouchers] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [storeId, setStoreId] = useState<string | null>(null)
    const [participatingIds, setParticipatingIds] = useState<string[]>([])

    // Create Voucher Form
    const [isCreatingVoucher, setIsCreatingVoucher] = useState(false)
    const [newVoucher, setNewVoucher] = useState({
        code: '',
        discount_type: 'percent',
        discount_value: '',
        min_order_amount: '',
        max_uses: ''
    })

    useEffect(() => {
        fetchData()
    }, [])

    const fetchData = async () => {
        setLoading(true)
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return

        // Get Store ID
        const { data: store } = await supabase.from('stores').select('id').eq('owner_id', user.id).single()
        if (store) {
            setStoreId(store.id)

            // 1. Fetch Marketplace Campaigns
            const { data: camps } = await supabase.from('campaigns').select('*').eq('is_active', true)
            if (camps) setCampaigns(camps)

            // 2. Fetch My Partialation
            const { data: parts } = await supabase.from('campaign_participants')
                .select('campaign_id')
                .eq('store_id', store.id)
            if (parts) setParticipatingIds(parts.map(p => p.campaign_id))

            // 3. Fetch My Store Vouchers
            const { data: vouchers } = await supabase
                .from('vouchers')
                .select('*')
                .eq('store_id', store.id)
                .order('created_at', { ascending: false })
            if (vouchers) setMyVouchers(vouchers)
        }
        setLoading(false)
    }

    const handleJoinCampaign = async (campaignId: string) => {
        if (!storeId) return
        try {
            const { error } = await supabase.from('campaign_participants').insert({
                campaign_id: campaignId,
                store_id: storeId
            })
            if (error) throw error
            toast.success('Você entrou na campanha! Seus produtos agora aceitam o cupom.')
            setParticipatingIds([...participatingIds, campaignId])
        } catch (e) {
            toast.error('Erro ao entrar na campanha')
        }
    }

    const handleLeaveCampaign = async (campaignId: string) => {
        if (!storeId) return
        try {
            const { error } = await supabase.from('campaign_participants')
                .delete()
                .eq('campaign_id', campaignId)
                .eq('store_id', storeId)

            if (error) throw error
            toast.success('Você saiu da campanha.')
            setParticipatingIds(participatingIds.filter(id => id !== campaignId))
        } catch (e) {
            toast.error('Erro ao sair da campanha')
        }
    }

    const handleCreateVoucher = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!storeId) return

        try {
            const { error } = await supabase.from('vouchers').insert({
                code: newVoucher.code.toUpperCase(),
                store_id: storeId,
                discount_type: newVoucher.discount_type,
                discount_value: parseFloat(newVoucher.discount_value),
                min_order_amount: parseFloat(newVoucher.min_order_amount) || 0,
                max_uses: parseInt(newVoucher.max_uses) || null,
                is_active: true
            })

            if (error) throw error

            toast.success('Cupom de loja criado!')
            setIsCreatingVoucher(false)
            setNewVoucher({
                code: '',
                discount_type: 'percent',
                discount_value: '',
                min_order_amount: '',
                max_uses: ''
            })
            fetchData() // Refresh list
        } catch (e) {
            toast.error('Erro ao criar cupom. Verifique se o código já existe.')
        }
    }

    const handleDeleteVoucher = async (id: string) => {
        if (!confirm('Excluir este cupom?')) return
        await supabase.from('vouchers').delete().eq('id', id)
        setMyVouchers(myVouchers.filter(v => v.id !== id))
        toast.success('Cupom excluído')
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-slate-900">Central de Promoções</h1>
                <p className="text-slate-500">Gerencie seus cupons e participe de campanhas da plataforma.</p>
            </div>

            <Tabs defaultValue="marketplace" className="w-full">
                <TabsList className="grid w-full grid-cols-2 mb-8 bg-slate-100 p-1 rounded-xl">
                    <TabsTrigger
                        value="marketplace"
                        className="rounded-lg data-[state=active]:bg-white data-[state=active]:text-emerald-700 data-[state=active]:shadow-sm py-2.5 font-medium"
                    >
                        Campanhas Gerais
                    </TabsTrigger>
                    <TabsTrigger
                        value="store"
                        className="rounded-lg data-[state=active]:bg-white data-[state=active]:text-emerald-700 data-[state=active]:shadow-sm py-2.5 font-medium"
                    >
                        Meus Cupons de Loja
                    </TabsTrigger>
                </TabsList>

                {/* TAB 1: MARKETPLACE CAMPAIGNS */}
                <TabsContent value="marketplace" className="space-y-6">
                    {campaigns.length === 0 ? (
                        <div className="bg-white p-12 text-center rounded-2xl border border-dashed border-slate-200">
                            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Tag className="w-8 h-8 text-slate-300" />
                            </div>
                            <h3 className="text-lg font-bold text-slate-900">Nenhuma campanha ativa no momento</h3>
                            <p className="text-slate-500">Fique atento para futuras promoções organizadas pela plataforma!</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 gap-4">
                            {campaigns.map(campaign => {
                                const isParticipating = participatingIds.includes(campaign.id)
                                return (
                                    <div key={campaign.id} className={`relative overflow-hidden rounded-2xl border transition-all ${isParticipating ? 'bg-emerald-50/50 border-emerald-200 ring-1 ring-emerald-500/20' : 'bg-white border-slate-200 hover:border-emerald-200'}`}>
                                        <div className="p-6 flex flex-col md:flex-row gap-6">
                                            <div className="flex-1 space-y-3">
                                                <div className="flex items-center gap-3">
                                                    <span className="px-3 py-1 bg-yellow-100 text-yellow-800 text-xs font-bold rounded-full uppercase tracking-wide">
                                                        Oficial
                                                    </span>
                                                    <h3 className="text-xl font-bold text-slate-900">{campaign.title}</h3>
                                                </div>
                                                <p className="text-slate-600 leading-relaxed">{campaign.description}</p>

                                                <div className="flex flex-wrap gap-4 mt-4 text-sm font-medium text-slate-500">
                                                    <div className="flex items-center gap-2">
                                                        <Tag className="w-4 h-4 text-emerald-500" />
                                                        Cupom: <span className="text-slate-900 font-bold bg-slate-100 px-2 py-0.5 rounded">{campaign.voucher_code}</span>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <Percent className="w-4 h-4 text-emerald-500" />
                                                        Desconto: <span className="text-slate-900 font-bold text-emerald-600">{campaign.discount_type === 'percent' ? `${campaign.discount_value}%` : `R$ ${campaign.discount_value}`}</span>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <Calendar className="w-4 h-4 text-emerald-500" />
                                                        Válido até: <span>{format(new Date(campaign.end_date), "dd/MM")}</span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex flex-col justify-center min-w-[200px] border-t md:border-t-0 md:border-l border-slate-200/50 md:pl-6 pt-4 md:pt-0">
                                                {isParticipating ? (
                                                    <div className="space-y-3 text-center">
                                                        <div className="flex items-center justify-center gap-2 text-emerald-700 font-bold bg-emerald-100 py-3 px-4 rounded-xl">
                                                            <Check className="w-5 h-5" />
                                                            Participando
                                                        </div>
                                                        <button
                                                            onClick={() => handleLeaveCampaign(campaign.id)}
                                                            className="text-sm text-red-500 hover:text-red-600 hover:underline"
                                                        >
                                                            Sair da campanha
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <div className="space-y-3 text-center">
                                                        <button
                                                            onClick={() => handleJoinCampaign(campaign.id)}
                                                            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-6 rounded-xl shadow-lg shadow-emerald-600/20 transition-all hover:-translate-y-1"
                                                        >
                                                            Participar Agora
                                                        </button>
                                                        <p className="text-xs text-slate-400">
                                                            Ao aceitar, o cupom será válido em seus produtos.
                                                        </p>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    )}
                </TabsContent>

                {/* TAB 2: MY STORE VOUCHERS */}
                <TabsContent value="store" className="space-y-6">
                    <div className="flex justify-between items-center bg-indigo-50 p-6 rounded-2xl border border-indigo-100">
                        <div>
                            <h3 className="text-lg font-bold text-indigo-900">Seus Cupons Exclusivos</h3>
                            <p className="text-indigo-600/80 mt-1 text-sm">Crie cupons que funcionam apenas para a sua loja.</p>
                        </div>
                        <button
                            onClick={() => setIsCreatingVoucher(true)}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-bold shadow-lg shadow-indigo-600/20 flex items-center gap-2 transition-all"
                        >
                            <Plus className="w-5 h-5" />
                            Criar Cupom
                        </button>
                    </div>

                    {isCreatingVoucher && (
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 animate-in slide-in-from-top-4">
                            <h4 className="font-bold text-slate-800 mb-4">Novo Cupom de Loja</h4>
                            <form onSubmit={handleCreateVoucher} className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1.5">Código (Ex: LOJA10)</label>
                                        <input
                                            required
                                            value={newVoucher.code}
                                            onChange={e => setNewVoucher({ ...newVoucher, code: e.target.value.toUpperCase() })}
                                            className="w-full px-4 py-2 bg-slate-50 rounded-lg border border-slate-200 uppercase font-bold text-slate-800 focus:bg-white transition-all outline-none focus:ring-2 focus:ring-indigo-500/20"
                                            placeholder="SEUCODIGO"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1.5">Tipo</label>
                                        <select
                                            value={newVoucher.discount_type}
                                            onChange={e => setNewVoucher({ ...newVoucher, discount_type: e.target.value })}
                                            className="w-full px-4 py-2 bg-slate-50 rounded-lg border border-slate-200 focus:bg-white transition-all outline-none focus:ring-2 focus:ring-indigo-500/20"
                                        >
                                            <option value="percent">Porcentagem (%)</option>
                                            <option value="fixed">Valor Fixo (R$)</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1.5">Valor ({newVoucher.discount_type === 'percent' ? '%' : 'R$'})</label>
                                        <input
                                            type="number"
                                            required
                                            value={newVoucher.discount_value}
                                            onChange={e => setNewVoucher({ ...newVoucher, discount_value: e.target.value })}
                                            className="w-full px-4 py-2 bg-slate-50 rounded-lg border border-slate-200 focus:bg-white transition-all outline-none focus:ring-2 focus:ring-indigo-500/20"
                                            placeholder="10"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1.5">Pedido Mínimo (R$)</label>
                                        <input
                                            type="number"
                                            value={newVoucher.min_order_amount}
                                            onChange={e => setNewVoucher({ ...newVoucher, min_order_amount: e.target.value })}
                                            className="w-full px-4 py-2 bg-slate-50 rounded-lg border border-slate-200 focus:bg-white transition-all outline-none focus:ring-2 focus:ring-indigo-500/20"
                                            placeholder="0"
                                        />
                                    </div>
                                </div>
                                <div className="flex justify-end gap-3 pt-2">
                                    <button
                                        type="button"
                                        onClick={() => setIsCreatingVoucher(false)}
                                        className="px-4 py-2 text-slate-500 hover:text-slate-700 hover:bg-slate-50 rounded-lg font-medium"
                                    >
                                        Cancelar
                                    </button>
                                    <button
                                        type="submit"
                                        className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg font-bold"
                                    >
                                        Salvar Cupom
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                        {myVouchers.map(v => (
                            <div key={v.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
                                <div>
                                    <div className="flex justify-between items-start mb-4">
                                        <span className="font-mono font-bold text-lg text-indigo-700 bg-indigo-50 px-3 py-1 rounded-lg border border-indigo-100">
                                            {v.code}
                                        </span>
                                        <button
                                            onClick={() => handleDeleteVoucher(v.id)}
                                            className="text-slate-300 hover:text-red-500 transition-colors"
                                        >
                                            <X className="w-5 h-5" />
                                        </button>
                                    </div>
                                    <div className="space-y-1 mb-4">
                                        <div className="flex items-center gap-2 text-slate-700">
                                            {v.discount_type === 'percent' ? <Percent className="w-4 h-4 text-emerald-500" /> : <DollarSign className="w-4 h-4 text-emerald-500" />}
                                            <span className="font-bold">{v.discount_value} {v.discount_type === 'percent' ? '%' : 'reais'}</span> de desconto
                                        </div>
                                        {v.min_order_amount > 0 && (
                                            <div className="text-sm text-slate-500">
                                                Mínimo: R$ {v.min_order_amount}
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <div className="pt-4 border-t border-slate-100 flex items-center gap-2 text-xs text-slate-400">
                                    <Store className="w-3 h-3" />
                                    Válido apenas na sua loja
                                </div>
                            </div>
                        ))}
                    </div>
                </TabsContent>
            </Tabs>
        </div>
    )
}
