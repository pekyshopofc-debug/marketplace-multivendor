'use client'

import { Star, User } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { ptBR } from 'date-fns/locale'

interface Review {
    id: string
    user_id: string
    rating: number
    comment: string
    created_at: string
    user: {
        full_name: string
    }
}

interface ReviewListProps {
    reviews: Review[]
}

export function ReviewList({ reviews }: ReviewListProps) {
    if (reviews.length === 0) {
        return (
            <div className="text-center py-8 bg-gray-50 rounded-xl">
                <p className="text-gray-500">Seja o primeiro a avaliar este produto!</p>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            {reviews.map((review) => (
                <div key={review.id} className="border-b border-gray-100 pb-6 last:border-0 last:pb-0">
                    <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                                <User className="w-4 h-4 text-gray-500" />
                            </div>
                            <span className="font-semibold text-gray-900">
                                {review.user?.full_name || 'Usuário'}
                            </span>
                        </div>
                        <span className="text-xs text-gray-500">
                            {formatDistanceToNow(new Date(review.created_at), { addSuffix: true, locale: ptBR })}
                        </span>
                    </div>

                    <div className="flex items-center gap-1 mb-2">
                        {[...Array(5)].map((_, i) => (
                            <Star
                                key={i}
                                className={`w-4 h-4 ${i < review.rating ? 'fill-amber-400 text-amber-400' : 'fill-gray-200 text-gray-200'
                                    }`}
                            />
                        ))}
                    </div>

                    <p className="text-gray-600 text-sm leading-relaxed">
                        {review.comment}
                    </p>
                </div>
            ))}
        </div>
    )
}
