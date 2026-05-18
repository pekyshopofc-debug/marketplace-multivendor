'use client'

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { toast } from 'sonner'
import { supabase } from '@/lib/db'

export interface FavoriteItem {
    id: string
    title: string
    slug: string
    image_url: string
    price: number
    store_name: string
}

interface FavoritesContextType {
    favorites: FavoriteItem[]
    addFavorite: (item: FavoriteItem) => void
    removeFavorite: (id: string) => void
    isFavorite: (id: string) => boolean
    toggleFavorite: (item: FavoriteItem) => void
}

const FavoritesContext = createContext<FavoritesContextType | undefined>(undefined)

export function FavoritesProvider({ children }: { children: ReactNode }) {
    const [favorites, setFavorites] = useState<FavoriteItem[]>([])
    const [isLoaded, setIsLoaded] = useState(false)
    const [user, setUser] = useState<any>(null)

    // Check auth
    useEffect(() => {
        const checkAuth = async () => {
            const { data } = await supabase.auth.getUser()
            if (data.user) {
                setUser(data.user)
                // Fetch from DB
                const { data: dbFavs } = await supabase
                    .from('favorites')
                    .select('product_id, products(*), stores(name)')
                    .eq('user_id', data.user.id)

                if (dbFavs) {
                    const formatted = dbFavs.map((f: any) => ({
                        id: f.products.id,
                        title: f.products.title,
                        slug: f.products.slug,
                        image_url: f.products.image_url || ((f.products.images && f.products.images[0]) ? f.products.images[0] : ''), // Handle image array or string
                        price: f.products.price,
                        store_name: f.stores?.name
                    }))
                    setFavorites(formatted)
                }
            } else {
                // Load from localStorage
                const savedFavorites = localStorage.getItem('marketplace_favorites')
                if (savedFavorites) {
                    try {
                        setFavorites(JSON.parse(savedFavorites))
                    } catch (e) { console.error(e) }
                }
            }
            setIsLoaded(true)
        }
        checkAuth()
    }, [])

    // Sync to DB or LocalStorage
    const addFavorite = async (item: FavoriteItem) => {
        if (favorites.some(f => f.id === item.id)) return

        const newFavs = [...favorites, item]
        setFavorites(newFavs)

        if (user) {
            await supabase.from('favorites').insert({
                user_id: user.id,
                product_id: item.id
            })
        } else {
            localStorage.setItem('marketplace_favorites', JSON.stringify(newFavs))
        }
        toast.success('Adicionado aos favoritos', { icon: '❤️' })
    }

    const removeFavorite = async (id: string) => {
        const newFavs = favorites.filter(f => f.id !== id)
        setFavorites(newFavs)

        if (user) {
            await supabase.from('favorites').delete().eq('user_id', user.id).eq('product_id', id)
        } else {
            localStorage.setItem('marketplace_favorites', JSON.stringify(newFavs))
        }
        toast('Removido dos favoritos', { icon: '💔' })
    }

    const isFavorite = (id: string) => {
        return favorites.some(f => f.id === id)
    }

    const toggleFavorite = (item: FavoriteItem) => {
        if (isFavorite(item.id)) {
            removeFavorite(item.id)
        } else {
            addFavorite(item)
        }
    }

    return (
        <FavoritesContext.Provider value={{ favorites, addFavorite, removeFavorite, isFavorite, toggleFavorite }}>
            {children}
        </FavoritesContext.Provider>
    )
}

export const useFavorites = () => {
    const context = useContext(FavoritesContext)
    if (context === undefined) {
        throw new Error('useFavorites must be used within a FavoritesProvider')
    }
    return context
}
