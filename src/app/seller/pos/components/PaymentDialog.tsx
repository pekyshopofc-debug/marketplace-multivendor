'use client'

import { useState } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
    Loader2,
    Banknote,
    CreditCard,
    QrCode,
    CheckCircle2,
    Calculator,
    ArrowRight
} from 'lucide-react'
import { toast } from 'sonner'
import { Separator } from '@/components/ui/separator'

interface PaymentDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    total: number
    items: any[]
    customerId?: string
    discount?: number
    onSuccess: () => void
}

type PaymentMethod = 'money' | 'credit' | 'debit' | 'pix'

export default function PaymentDialog({
    open,
    onOpenChange,
    total,
    items,
    customerId,
    discount = 0,
    onSuccess
}: PaymentDialogProps) {
    const [loading, setLoading] = useState(false)
    const [method, setMethod] = useState<PaymentMethod>('money')
    const [receivedAmount, setReceivedAmount] = useState<string>(total.toString())

    const received = parseFloat(receivedAmount) || 0
    const change = received - total

    const handleFinalize = async () => {
        if (method === 'money' && received < total) {
            toast.error('Valor recebido é menor que o total')
            return
        }

        setLoading(true)
        try {
            const orderData = {
                customer_id: customerId,
                total_amount: total,
                discount_amount: discount,
                payment_method: method,
                items: items.map(item => ({
                    product_id: item.product.id,
                    quantity: item.quantity,
                    unit_price: item.product.price,
                    total_price: item.product.price * item.quantity
                }))
            }

            const response = await fetch('/api/seller/orders', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(orderData)
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.error || 'Erro ao processar pagamento')
            }

            toast.success('Venda finalizada com sucesso!')
            onSuccess()
            onOpenChange(false)
        } catch (error: any) {
            toast.error(error.message || 'Erro ao processar pagamento')
        } finally {
            setLoading(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[500px] p-0 overflow-hidden border-none">
                <div className="bg-blue-600 p-6 text-white">
                    <DialogHeader>
                        <DialogTitle className="text-2xl font-bold flex items-center gap-2 text-white">
                            <CheckCircle2 className="w-6 h-6" />
                            Finalizar Pagamento
                        </DialogTitle>
                        <DialogDescription className="text-blue-100 opacity-90">
                            Escolha a forma de pagamento e informe o valor recebido.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="mt-6 flex flex-col items-center justify-center py-4 bg-white/10 rounded-2xl backdrop-blur-sm border border-white/20">
                        <p className="text-sm font-medium uppercase tracking-wider opacity-80">Total a Pagar</p>
                        <h2 className="text-4xl font-black mt-1">R$ {total.toFixed(2)}</h2>
                    </div>
                </div>

                <div className="p-6 space-y-6 bg-white">
                    <div className="grid grid-cols-2 gap-3">
                        <button
                            onClick={() => setMethod('money')}
                            className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all gap-2 ${method === 'money' ? 'border-blue-600 bg-blue-50 text-blue-600' : 'border-gray-100 hover:border-gray-200 text-gray-500'
                                }`}
                        >
                            <Banknote className="w-6 h-6" />
                            <span className="text-sm font-bold">Dinheiro</span>
                        </button>
                        <button
                            onClick={() => setMethod('pix')}
                            className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all gap-2 ${method === 'pix' ? 'border-blue-600 bg-blue-50 text-blue-600' : 'border-gray-100 hover:border-gray-200 text-gray-500'
                                }`}
                        >
                            <QrCode className="w-6 h-6" />
                            <span className="text-sm font-bold">Pix</span>
                        </button>
                        <button
                            onClick={() => setMethod('credit')}
                            className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all gap-2 ${method === 'credit' ? 'border-blue-600 bg-blue-50 text-blue-600' : 'border-gray-100 hover:border-gray-200 text-gray-500'
                                }`}
                        >
                            <CreditCard className="w-6 h-6" />
                            <span className="text-sm font-bold">Crédito</span>
                        </button>
                        <button
                            onClick={() => setMethod('debit')}
                            className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all gap-2 ${method === 'debit' ? 'border-blue-600 bg-blue-50 text-blue-600' : 'border-gray-100 hover:border-gray-200 text-gray-500'
                                }`}
                        >
                            <CreditCard className="w-6 h-6" />
                            <span className="text-sm font-bold">Débito</span>
                        </button>
                    </div>

                    {method === 'money' && (
                        <div className="space-y-4 animate-in fade-in slide-in-from-top-2">
                            <div className="space-y-2">
                                <Label htmlFor="received" className="text-gray-700 font-bold">Valor Recebido</Label>
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-bold">R$</span>
                                    <Input
                                        id="received"
                                        type="number"
                                        step="0.01"
                                        value={receivedAmount}
                                        onChange={e => setReceivedAmount(e.target.value)}
                                        className="pl-10 h-12 text-lg font-bold border-gray-200 focus:border-blue-600"
                                    />
                                </div>
                            </div>

                            <div className={`p-4 rounded-xl flex justify-between items-center transition-all ${change >= 0 ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
                                }`}>
                                <div className="flex items-center gap-2">
                                    <Calculator className="w-5 h-5" />
                                    <span className="font-bold">Troco:</span>
                                </div>
                                <span className="text-xl font-black">
                                    R$ {Math.max(0, change).toFixed(2)}
                                </span>
                            </div>
                        </div>
                    )}

                    {method !== 'money' && (
                        <div className="p-4 bg-gray-50 rounded-xl text-center text-gray-600 text-sm animate-in fade-in">
                            Aguardando processamento na maquininha ou confirmação do Pix...
                        </div>
                    )}

                    <Button
                        onClick={handleFinalize}
                        disabled={loading || (method === 'money' && received < total)}
                        className="w-full h-14 text-lg font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-lg shadow-blue-100"
                    >
                        {loading ? (
                            <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                        ) : (
                            <CheckCircle2 className="w-5 h-5 mr-2" />
                        )}
                        Confirmar e Finalizar
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    )
}
