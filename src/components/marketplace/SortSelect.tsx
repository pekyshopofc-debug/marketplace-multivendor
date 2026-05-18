'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { ArrowUpDown } from 'lucide-react'

export function SortSelect() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const currentSort = searchParams.get('sort') || ''

    const handleSortChange = (value: string) => {
        const params = new URLSearchParams(searchParams.toString())
        if (value) {
            params.set('sort', value)
        } else {
            params.delete('sort')
        }
        router.push(`/search?${params.toString()}`)
    }

    return (
        <div className="flex items-center gap-2">
            <ArrowUpDown className="w-4 h-4 text-gray-400" />
            <select
                className="border rounded-lg px-3 py-1.5 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-transparent bg-white"
                value={currentSort}
                onChange={(e) => handleSortChange(e.target.value)}
            >
                <option value="">Mais relevantes</option>
                <option value="price_asc">Menor preço</option>
                <option value="price_desc">Maior preço</option>
            </select>
        </div>
    )
}
