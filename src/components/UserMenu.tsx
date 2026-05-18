'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { User, LogOut, ShoppingBag, Settings } from 'lucide-react'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { useCart } from '@/context/CartContext'

interface UserSession {
    id: string
    email: string
    role: string
    full_name?: string
}

export function UserMenu() {
    const [user, setUser] = useState<UserSession | null>(null)
    const [loading, setLoading] = useState(true)
    const router = useRouter()
    const { clearCart } = useCart()

    useEffect(() => {
        // Fetch user session from API
        async function fetchSession() {
            try {
                const res = await fetch('/api/auth/me', {
                    credentials: 'include',
                    cache: 'no-store'
                })
                if (res.ok) {
                    const data = await res.json()
                    setUser(data.user)
                }
            } catch (error) {
                console.error('Error fetching session:', error)
            } finally {
                setLoading(false)
            }
        }
        fetchSession()
    }, [])

    const handleLogout = async () => {
        try {
            await fetch('/api/auth/logout', { method: 'POST' })
            clearCart() // Clear cart on logout
            setUser(null)
            toast.success('Logout realizado com sucesso!')
            router.refresh()
        } catch (error) {
            toast.error('Erro ao fazer logout')
        }
    }

    // Get first name only
    const firstName = user?.full_name?.split(' ')[0] || 'Usuário'

    if (loading) {
        return (
            <div className="flex items-center gap-2 text-white px-4 py-2.5">
                <div className="w-5 h-5 rounded-full bg-white/30 animate-pulse" />
                <span className="text-sm font-medium hidden md:block">...</span>
            </div>
        )
    }

    if (!user) {
        return (
            <Link
                href="/login"
                className="flex items-center gap-2 text-white hover:text-white/80 px-4 py-2.5 rounded-lg hover:bg-white/10 transition-colors"
            >
                <User className="w-5 h-5" />
                <span className="text-sm font-medium hidden md:inline">Entre ou<br className="hidden md:block" />Cadastre-se</span>
                <span className="text-sm font-medium md:hidden">Entrar</span>
            </Link>
        )
    }

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-2 text-white hover:text-white/80 px-4 py-2.5 rounded-lg hover:bg-white/10 transition-colors">
                    <div className="w-8 h-8 rounded-full bg-amber-400 flex items-center justify-center text-gray-900 font-bold text-sm">
                        {firstName.charAt(0).toUpperCase()}
                    </div>
                    <span className="text-sm font-medium hidden md:block">{firstName}</span>
                </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
                <div className="px-3 py-2">
                    <p className="text-sm font-medium">{user.full_name || user.email}</p>
                    <p className="text-xs text-gray-500">{user.email}</p>
                </div>
                <DropdownMenuSeparator />

                {user.role === 'seller' && (
                    <DropdownMenuItem asChild>
                        <Link href="/seller/dashboard" className="flex items-center gap-2 cursor-pointer">
                            <ShoppingBag className="w-4 h-4" />
                            Painel do Vendedor
                        </Link>
                    </DropdownMenuItem>
                )}

                {user.role === 'admin' && (
                    <DropdownMenuItem asChild>
                        <Link href="/admin/dashboard" className="flex items-center gap-2 cursor-pointer">
                            <Settings className="w-4 h-4" />
                            Painel Admin
                        </Link>
                    </DropdownMenuItem>
                )}

                {user.role === 'customer' && (
                    <>
                        <DropdownMenuItem asChild>
                            <Link href="/perfil" className="flex items-center gap-2 cursor-pointer">
                                <User className="w-4 h-4" />
                                Meu Perfil
                            </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                            <Link href="/meus-pedidos" className="flex items-center gap-2 cursor-pointer">
                                <ShoppingBag className="w-4 h-4" />
                                Meus Pedidos
                            </Link>
                        </DropdownMenuItem>
                    </>
                )}

                <DropdownMenuSeparator />

                <DropdownMenuItem onClick={handleLogout} className="text-red-600 cursor-pointer">
                    <LogOut className="w-4 h-4 mr-2" />
                    Sair
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}
