'use client'

import { useState } from 'react'
import { Star } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'

interface ReviewFormProps {
    productId: string
    onSuccess?: () => void
}

export function ReviewForm({ productId, onSuccess }: ReviewFormProps) {
    const router = useRouter()
    const [rating, setRating] = useState(0)
    const [hoverRating, setHoverRating] = useState(0)
    const [comment, setComment] = useState('')
    const [submitting, setSubmitting] = useState(false)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (rating === 0) {
            toast.error('Selecione uma nota de 1 a 5 estrelas')
            return
        }

        setSubmitting(true)
        try {
            const res = await fetch(`/api/products/${productId}/reviews`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ rating, comment })
            })

            if (res.ok) {
                toast.success('Avaliação enviada com sucesso!')
                setRating(0)
                setComment('')
                router.refresh()
                if (onSuccess) onSuccess()
            } else {
                const data = await res.json()
                toast.error(data.error || 'Erro ao enviar avaliação')
            }
        } catch (error) {
            toast.error('Erro ao enviar avaliação')
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <form onSubmit={handleSubmit} className="bg-gray-50 rounded-xl p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Escreva sua avaliação</h3>

            <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Sua nota</label>
                <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                        <button
                            key={star}
                            type="button"
                            className="focus:outline-none transition-transform hover:scale-110"
                            onMouseEnter={() => setHoverRating(star)}
                            onMouseLeave={() => setHoverRating(0)}
                            onClick={() => setRating(star)}
                        >
                            <Star
                                className={`w-8 h-8 ${star <= (hoverRating || rating)
                                        ? 'fill-amber-400 text-amber-400'
                                        : 'fill-gray-200 text-gray-200'
                                    }`}
                            />
                        </button>
                    ))}
                </div>
            </div>

            <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Seu comentário</label>
                <Textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Conte o que achou do produto..."
                    className="bg-white"
                    rows={4}
                />
            </div>

            <Button
                type="submit"
                disabled={submitting}
                className="w-full bg-[#2E7D32] hover:bg-green-700"
            >
                {submitting ? 'Enviando...' : 'Enviar Avaliação'}
            </Button>
        </form>
    )
}
