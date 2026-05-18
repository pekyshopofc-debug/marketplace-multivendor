'use client'

import { useFavorites } from "@/context/FavoritesContext"
import { DesktopNavbar } from "@/components/marketplace/DesktopNavbar"
import { MarketplaceMobileNav } from "@/components/marketplace/MarketplaceMobileNav"
import { ProductCard } from "@/components/marketplace/ProductCard"
import Link from "next/link"
import { Heart, ChevronLeft } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function FavoritesPage() {
    const { favorites } = useFavorites()

    return (
        <div className="min-h-screen bg-[#FDFDFD] pb-24">
            {/* DESKTOP NAV - Needs categories (fetch if possible, or pass empty for now since client component) */}
            {/* Note: DesktopNavbar fetches its own categories if not passed? No, it expects them. 
                 Since this is a client component, we can't easily fetch server side props unless we restructure.
                 However, DesktopNavbar is resilient. Alternatively, we can make this a server component that wraps client content, 
                 but Favorites is purely client-side local storage.
                 For simplicity, we'll render DesktopNavbar without categories or minimal logic, or handle layout differently.
                 Let's stick to client rendering for favorites list.
              */}
            <div className="hidden md:block">
                <DesktopNavbar />
            </div>

            {/* MOBILE HEADER */}
            <div className="md:hidden sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100 px-4 py-3 flex items-center gap-3">
                <Link href="/" className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100">
                    <ChevronLeft className="w-5 h-5 text-gray-700" />
                </Link>
                <h1 className="text-lg font-bold">Favoritos</h1>
            </div>

            <main className="container mx-auto px-4 py-8">
                <div className="hidden md:flex items-center gap-3 mb-8">
                    <Heart className="w-8 h-8 text-red-500 fill-red-500" />
                    <h1 className="text-3xl font-bold text-gray-900">Meus Favoritos</h1>
                </div>

                {favorites.length > 0 ? (
                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                        {favorites.map((item) => (
                            <div key={item.id} className="h-full">
                                <ProductCard product={item as any} />
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-20">
                        <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Heart className="w-8 h-8 text-gray-400" />
                        </div>
                        <h2 className="text-xl font-bold text-gray-600">Sua lista está vazia</h2>
                        <p className="text-gray-400 mb-6">Você ainda não favoritou nenhum produto.</p>
                        <Button asChild className="bg-[#2E7D32] rounded-full">
                            <Link href="/">
                                Explorar Produtos
                            </Link>
                        </Button>
                    </div>
                )}
            </main>

            <MarketplaceMobileNav />
        </div>
    )
}
