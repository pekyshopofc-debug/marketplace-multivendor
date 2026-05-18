'use client'

import React from 'react'
import { Ticket, Copy, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'

interface CouponCardProps {
    coupon: {
        id: string
        code: string
        description: string
        discount_value: number
        discount_type: 'percentage' | 'fixed'
        store_name: string
        min_purchase?: number
        expiry_date?: string
    }
}

export function CouponCard({ coupon }: CouponCardProps) {
    const [copied, setCopied] = React.useState(false)

    const handleCopy = () => {
        navigator.clipboard.writeText(coupon.code)
        setCopied(true)
        toast.success('Cupom copiado!', {
            description: `Código ${coupon.code} copiado para a área de transferência.`
        })
        setTimeout(() => setCopied(false), 2000)
    }

    return (
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden group flex flex-col h-full relative">
            {/* Decorative Top Pattern */}
            <div className="h-2 bg-gradient-to-r from-emerald-400 to-teal-500" />

            {/* Left circular cutout effect (CSS trick) */}
            <div className="absolute top-1/2 -left-3 w-6 h-6 bg-[#FDFDFD] rounded-full border-r border-gray-100" />
            <div className="absolute top-1/2 -right-3 w-6 h-6 bg-[#FDFDFD] rounded-full border-l border-gray-100" />

            <div className="p-6 flex flex-col h-full items-center text-center">
                <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <Ticket className="w-6 h-6" />
                </div>

                <h3 className="font-bold text-gray-900 text-lg mb-1">{coupon.store_name}</h3>
                <div className="text-3xl font-extrabold text-[#2E7D32] mb-2">
                    {coupon.discount_type === 'percentage' ? `${coupon.discount_value}% OFF` : `R$ ${coupon.discount_value} OFF`}
                </div>

                <p className="text-sm text-gray-500 mb-6 line-clamp-2 min-h-[40px]">
                    {coupon.description}
                </p>

                <div className="mt-auto w-full space-y-3">
                    <div className="bg-gray-50 border border-dashed border-gray-300 rounded-xl py-3 px-4 font-mono font-bold text-gray-700 tracking-wider relative group/code cursor-pointer" onClick={handleCopy}>
                        {coupon.code}
                        <div className="absolute inset-0 bg-black/5 opacity-0 group-hover/code:opacity-100 transition-opacity rounded-xl flex items-center justify-center text-xs font-sans font-medium text-gray-600">
                            Clique para copiar
                        </div>
                    </div>

                    <Button
                        onClick={handleCopy}
                        className={`w-full rounded-xl transition-all ${copied ? 'bg-emerald-600' : 'bg-[#2E7D32] hover:bg-green-700'}`}
                    >
                        {copied ? (
                            <>
                                <Check className="w-4 h-4 mr-2" />
                                Copiado!
                            </>
                        ) : (
                            <>
                                <Copy className="w-4 h-4 mr-2" />
                                Copiar Código
                            </>
                        )}
                    </Button>
                </div>
            </div>

            {/* Bottom Info */}
            {coupon.expiry_date && (
                <div className="bg-gray-50 py-2 px-4 text-center text-[10px] text-gray-400 font-medium uppercase tracking-wide">
                    Válido até {new Date(coupon.expiry_date).toLocaleDateString()}
                </div>
            )}
        </div>
    )
}
