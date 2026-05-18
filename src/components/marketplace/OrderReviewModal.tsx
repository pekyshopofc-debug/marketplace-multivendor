'use client'

import { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Star, ShoppingBag, Store } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

interface OrderReviewModalProps {
    isOpen: boolean
    onClose: () => void
    order: any
    onConfirm: () => void
}

export function OrderReviewModal({ isOpen, onClose, order, onConfirm }: OrderReviewModalProps) {
    const [step, setStep] = useState<'confirm' | 'review'>('confirm')
    const [storeRating, setStoreRating] = useState(0)
    const [storeComment, setStoreComment] = useState('')
    const [productRatings, setProductRatings] = useState<Record<string, number>>({})
    const [productComments, setProductComments] = useState<Record<string, string>>({})
    const [isSubmitting, setIsSubmitting] = useState(false)

    if (!order) return null

    const handleConfirmReceipt = async () => {
        setStep('review')
    }

    const handleSubmit = async () => {
        if (storeRating === 0) {
            toast.error('Por favor, avalie a loja com estrelas')
            return
        }

        setIsSubmitting(true)
        const loadId = toast.loading('Enviando avaliação...')

        try {
            const payload = {
                orderId: order.id,
                storeReview: {
                    rating: storeRating,
                    comment: storeComment
                },
                productReviews: order.items.map((item: any) => ({
                    productId: item.product_id || item.id, // Fallback if product_id missing in item view
                    rating: productRatings[item.id] || 5,
                    comment: productComments[item.id] || ''
                }))
            }

            const res = await fetch('/api/customer/orders/confirm', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            })

            if (res.ok) {
                toast.success('Obrigado pela sua avaliação!', { id: loadId })
                onConfirm() // Refresh parent
                onClose()
            } else {
                const data = await res.json()
                toast.error(data.error || 'Erro ao enviar', { id: loadId })
            }
        } catch (error) {
            toast.error('Erro de conexão', { id: loadId })
        } finally {
            setIsSubmitting(false)
        }
    }

    const renderStars = (current: number, setRating: (r: number) => void, size = "w-6 h-6") => {
        return (
            <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                    <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        className="focus:outline-none transition-transform hover:scale-110"
                    >
                        <Star
                            className={cn(
                                size,
                                star <= current ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
                            )}
                        />
                    </button>
                ))}
            </div>
        )
    }

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl">
                <DialogHeader>
                    <DialogTitle className="text-2xl font-bold text-center">
                        {step === 'confirm' ? 'Recebeu seu pedido?' : 'Avalie sua experiência'}
                    </DialogTitle>
                    <DialogDescription className="text-center">
                        {step === 'confirm'
                            ? `O pedido #${order.id.slice(0, 8)} chegou certinho?`
                            : 'Sua opinião ajuda outros compradores!'
                        }
                    </DialogDescription>
                </DialogHeader>

                {step === 'confirm' ? (
                    <div className="py-6 flex flex-col gap-4">
                        <div className="bg-emerald-50 border border-emerald-100 p-6 rounded-2xl flex flex-col items-center text-center gap-3">
                            <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600 mb-2">
                                <ShoppingBag className="w-8 h-8" />
                            </div>
                            <p className="text-emerald-900 font-medium">
                                Ao confirmar, liberamos o pagamento para o vendedor e você ganha pontos de fidelidade (em breve).
                            </p>
                        </div>
                        <DialogFooter className="flex-col sm:flex-row gap-3 pt-4">
                            <Button variant="outline" onClick={onClose} className="w-full h-12 rounded-xl text-gray-500">
                                Ainda não recebi
                            </Button>
                            <Button onClick={handleConfirmReceipt} className="w-full h-12 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-lg shadow-lg shadow-emerald-200">
                                Sim, recebi tudo!
                            </Button>
                        </DialogFooter>
                    </div>
                ) : (
                    <div className="py-4 space-y-8">
                        {/* Store Review */}
                        <div className="space-y-3 bg-gray-50 p-5 rounded-2xl border border-gray-100">
                            <div className="flex items-center gap-3 mb-2">
                                <Store className="w-5 h-5 text-gray-500" />
                                <h3 className="font-bold text-gray-900">Loja: {order.store_name}</h3>
                            </div>
                            <div className="flex justify-center py-2">
                                {renderStars(storeRating, setStoreRating, "w-10 h-10")}
                            </div>
                            <Textarea
                                placeholder="O que achou do atendimento e entrega?"
                                value={storeComment}
                                onChange={e => setStoreComment(e.target.value)}
                                className="bg-white border-gray-200 rounded-xl resize-none focus:ring-emerald-500"
                            />
                        </div>

                        {/* Products Review */}
                        <div className="space-y-4">
                            <h3 className="font-bold text-gray-900 px-1">Produtos</h3>
                            {order.items.map((item: any) => (
                                <div key={item.id} className="flex flex-col gap-3 border-b border-gray-100 pb-4 last:border-0">
                                    <div className="flex justify-between items-start">
                                        <p className="font-medium text-sm text-gray-800 pr-4">{item.product_title}</p>
                                        {renderStars(
                                            productRatings[item.id] || 0,
                                            (r) => setProductRatings(prev => ({ ...prev, [item.id]: r }))
                                        )}
                                    </div>
                                    {productRatings[item.id] > 0 && (
                                        <Textarea
                                            placeholder="Gostou do produto?"
                                            value={productComments[item.id] || ''}
                                            onChange={e => setProductComments(prev => ({ ...prev, [item.id]: e.target.value }))}
                                            className="h-20 bg-gray-50 border-gray-100 rounded-xl text-sm resize-none focus:ring-emerald-500"
                                        />
                                    )}
                                </div>
                            ))}
                        </div>

                        <Button onClick={handleSubmit} disabled={isSubmitting} className="w-full h-14 rounded-2xl bg-gray-900 hover:bg-black text-white font-bold text-lg shadow-xl">
                            {isSubmitting ? 'Enviando...' : 'Enviar Avaliação'}
                        </Button>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    )
}
