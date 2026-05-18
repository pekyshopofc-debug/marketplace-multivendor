'use client'

import React, { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Search, User, Heart, ShoppingBag } from 'lucide-react'
import { useCart } from '@/context/CartContext'
import { CartDrawer } from '@/components/CartDrawer'
import { supabase } from '@/lib/db'

interface CleanMobileHeaderProps {
    categories?: any[]
}

export function CleanMobileHeader({ categories = [] }: CleanMobileHeaderProps) {
    const { cartCount } = useCart()
    const [isAuthenticated, setIsAuthenticated] = useState(false)

    useEffect(() => {
        const checkAuth = async () => {
            const { data: { session } } = await supabase.auth.getSession()
            setIsAuthenticated(!!session)
        }
        checkAuth()
    }, [])

    return (
        <div className="sticky top-0 z-40 bg-white/95 backdrop-blur-md shadow-[0_2px_15px_rgba(0,0,0,0.05)]">
            <div className="flex items-center justify-between px-4 py-3">

                {/* Left: Logo */}
                <Link href="/" className="relative w-28 h-10 shrink-0">
                    <Image
                        src="/logo-pekyshop.png"
                        alt="PekyShop"
                        fill
                        className="object-contain object-left"
                        priority
                    />
                </Link>

                {/* Right: Actions */}
                <div className="flex items-center gap-3">
                    <Link
                        href={isAuthenticated ? "/perfil" : "/login"}
                        className="w-10 h-10 rounded-full hover:bg-gray-50 flex items-center justify-center text-gray-600 transition-colors"
                    >
                        <User className="w-6 h-6" />
                    </Link>

                    <Link href="/favoritos" className="w-10 h-10 rounded-full hover:bg-gray-50 flex items-center justify-center text-gray-600 transition-colors relative">
                        <Heart className="w-6 h-6" />
                    </Link>

                    <CartDrawer />
                </div>
            </div>
        </div>
    )
}
