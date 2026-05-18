'use client'

import SellerSidebar from '../components/Sidebar'
import { Bell, Search } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/db'

export default function SellerLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const [userName, setUserName] = useState('')
    const [storeName, setStoreName] = useState('')

    useEffect(() => {
        supabase.auth.getUser().then(async ({ data: { user } }) => {
            if (!user) return
            setUserName(user.user_metadata?.name || user.email?.split('@')[0] || 'Lojista')
            const { data: store } = await supabase.from('stores').select('name').eq('owner_id', user.id).single()
            if (store) setStoreName(store.name)
        })
    }, [])

    const initials = userName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'LJ'

    return (
        <div className="min-h-screen bg-[#FDFDFD]">
            <SellerSidebar />

            <main className="ml-72 min-h-screen">
                <header className="h-16 bg-white border-b px-8 flex items-center justify-between sticky top-0 z-40">
                    <div className="w-96 relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <Input
                            placeholder="Buscar..."
                            className="pl-10 bg-gray-50 border-gray-200 focus:bg-white transition-all rounded-full"
                        />
                    </div>

                    <div className="flex items-center gap-4">
                        <button className="relative w-10 h-10 rounded-full bg-gray-50 hover:bg-gray-100 flex items-center justify-center transition-colors">
                            <Bell className="w-5 h-5 text-gray-600" />
                            <span className="absolute top-2 right-2.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
                        </button>

                        <div className="h-8 w-px bg-gray-200 mx-2"></div>

                        <div className="flex items-center gap-3">
                            <div className="text-right hidden sm:block">
                                <p className="text-sm font-semibold text-gray-900">{userName || '...'}</p>
                                <p className="text-xs text-gray-500">{storeName || '...'}</p>
                            </div>
                            <Avatar className="h-10 w-10 border-2 border-white shadow-sm cursor-pointer">
                                <AvatarFallback>{initials}</AvatarFallback>
                            </Avatar>
                        </div>
                    </div>
                </header>

                <div className="p-8">
                    {children}
                </div>
            </main>
        </div>
    )
}
