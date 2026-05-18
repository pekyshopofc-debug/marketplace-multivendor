'use client'

import { useState } from 'react'
import { useCart } from '@/context/CartContext'
import { Ticket, X, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function VoucherInput() {
    const { voucher, applyVoucher, removeVoucher, isLoaded } = useCart()
    const [code, setCode] = useState('')
    const [loading, setLoading] = useState(false)

    if (!isLoaded) return null

    const handleApply = async () => {
        if (!code) return
        setLoading(true)
        const success = await applyVoucher(code)
        setLoading(false)
        if (success) setCode('')
    }

    if (voucher) {
        return (
            <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Ticket className="w-4 h-4 text-emerald-600" />
                    <div>
                        <p className="text-sm font-bold text-emerald-700 uppercase tracking-wide">{voucher.code}</p>
                        <p className="text-xs text-emerald-600">
                            Desconto aplicado
                        </p>
                    </div>
                </div>
                <button
                    onClick={removeVoucher}
                    className="text-emerald-400 hover:text-red-500 transition-colors p-1"
                >
                    <X className="w-4 h-4" />
                </button>
            </div>
        )
    }

    return (
        <div className="flex gap-2">
            <div className="relative flex-1">
                <Ticket className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                    type="text"
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                    placeholder="Cupom de desconto"
                    className="w-full pl-9 pr-3 py-2.5 bg-gray-50 border border-transparent rounded-xl text-sm focus:outline-none focus:bg-white focus:ring-2 focus:ring-emerald-500/20 font-medium placeholder:text-gray-400 uppercase"
                />
            </div>
            <Button
                onClick={handleApply}
                disabled={!code || loading}
                className="bg-gray-900 text-white hover:bg-black rounded-xl"
            >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Aplicar'}
            </Button>
        </div>
    )
}
