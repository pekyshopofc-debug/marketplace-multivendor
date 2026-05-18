"use client"

import { useEffect, useState, useRef } from 'react'
import Image from 'next/image'
import { useParams } from 'next/navigation'
import { AlertCircle, Eye, ShoppingCart, ShoppingBag, Send, CreditCard, ChevronLeft, Volume2, VolumeX } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'

interface LiveData {
    store: {
        name: string
        slug: string
        logo: string
    }
    settings: {
        youtube_url: string
        pix_discount: number
        notification_sound_url: string
    }
    products: Array<{
        id: string
        title: string
        price: number
        image_url: string
        compare_at_price?: number
    }>
    viewerCount: number
}

export default function PublicLiveShop() {
    const params = useParams()
    const [data, setData] = useState<LiveData | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [viewers, setViewers] = useState(0)
    const [showCart, setShowCart] = useState(false)
    const [messages, setMessages] = useState<{ id: string, user: string, text: string }[]>([
        { id: '1', user: 'Maria Silva', text: 'Tem tamanho P da blusa azul?' },
        { id: '2', user: 'João Santos', text: 'O envio é imediato?' },
    ])

    // Auto-scroll messages
    const messagesEndRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
    }, [messages])

    useEffect(() => {
        // Updated param: slug instead of storeSlug due to new route structure
        if (params.slug) {
            fetchLiveShop(params.slug as string)
        }
    }, [params.slug])

    const fetchLiveShop = async (slug: string) => {
        try {
            // API remains at /api/live/[slug]
            const res = await fetch(`/api/live/${slug}`)
            if (res.ok) {
                const liveData = await res.json()
                setData(liveData)
                setViewers(liveData.viewerCount)

                // Simulate viewer fluctuation
                setInterval(() => {
                    setViewers(prev => {
                        const change = Math.floor(Math.random() * 5) - 2 // -2 to +2
                        return Math.max(10, prev + change)
                    })
                }, 3000)

                // Simulate chat messages
                const randomNames = ['Ana', 'Pedro', 'Lucas', 'Carla', 'Fernanda', 'Rafael', 'Juliana']
                const randomMessages = ['Lindo!', 'Quanto fica o frete?', 'Quero um!', 'Amei essa cor', 'Tem garantia?', 'Vocês entregam em SP?']

                setInterval(() => {
                    if (Math.random() > 0.7) {
                        setMessages(prev => [
                            ...prev.slice(-10),
                            {
                                id: Date.now().toString(),
                                user: randomNames[Math.floor(Math.random() * randomNames.length)],
                                text: randomMessages[Math.floor(Math.random() * randomMessages.length)]
                            }
                        ])
                    }
                }, 4000)

            } else {
                const errorData = await res.json()
                console.error('Live Shop Error Debug:', errorData)
                setError(errorData.error || 'Live Shop não encontrada ou offline')
                // Se tiver dados de debug, mostrar no console
                if (errorData.debug) {
                    console.log('DEBUG INFO:', JSON.stringify(errorData.debug, null, 2))
                    toast.error(`Debug: Existe? ${errorData.debug.exists}, Ativo? ${errorData.debug.isActiveInDb}`)
                }
            }
        } catch (e) {
            setError('Erro ao carregar Live Shop')
        } finally {
            setLoading(false)
        }
    }

    // Auto-scroll products logic
    const productsContainerRef = useRef<HTMLDivElement>(null)
    const isInteractingRef = useRef(false)

    useEffect(() => {
        const container = productsContainerRef.current
        if (!container) return

        const handleInteractionStart = () => { isInteractingRef.current = true }
        const handleInteractionEnd = () => { isInteractingRef.current = false }

        container.addEventListener('touchstart', handleInteractionStart)
        container.addEventListener('touchend', handleInteractionEnd)
        container.addEventListener('mouseenter', handleInteractionStart)
        container.addEventListener('mouseleave', handleInteractionEnd)

        const interval = setInterval(() => {
            if (isInteractingRef.current || !container) return

            // Check if we reached the end
            if (container.scrollLeft + container.clientWidth >= container.scrollWidth - 10) {
                container.scrollTo({ left: 0, behavior: 'smooth' })
            } else {
                container.scrollBy({ left: 140, behavior: 'smooth' }) // Scroll one card width + gap approx
            }
        }, 3000)

        return () => {
            clearInterval(interval)
            container.removeEventListener('touchstart', handleInteractionStart)
            container.removeEventListener('touchend', handleInteractionEnd)
            container.removeEventListener('mouseenter', handleInteractionStart)
            container.removeEventListener('mouseleave', handleInteractionEnd)
        }
    }, [data])

    const getYouTubeId = (url: string) => {
        if (!url) return null
        const match = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|live\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/)
        return match ? match[1] : null
    }

    if (loading) return <div className="flex h-screen items-center justify-center bg-black text-white">Carregando...</div>
    if (error) return <div className="flex h-screen items-center justify-center bg-black text-white flex-col gap-4">
        <AlertCircle className="w-12 h-12 text-red-500" />
        <p>{error}</p>
    </div>

    if (!data) return null

    const youtubeId = getYouTubeId(data.settings.youtube_url)

    return (
        <div className="fixed inset-0 bg-black text-white overflow-hidden flex flex-col">
            {/* Header / Top Bar */}
            <div className="absolute top-0 left-0 right-0 z-20 p-4 bg-gradient-to-b from-black/80 to-transparent flex items-center justify-between pointer-events-none">
                <div className="flex items-center gap-3 pointer-events-auto">
                    <Button
                        variant="ghost"
                        size="icon"
                        className="text-white hover:bg-white/20 rounded-full h-8 w-8 mr-1"
                        onClick={() => window.history.back()}
                    >
                        <ChevronLeft className="w-5 h-5" />
                    </Button>

                    {data.store.logo && (
                        <div className="w-10 h-10 rounded-full bg-white overflow-hidden border-2 border-red-500">
                            <Image src={data.store.logo} alt="Store" width={40} height={40} className="object-cover" />
                        </div>
                    )}
                    <div>
                        <h1 className="font-bold text-sm">{data.store.name}</h1>
                        <Badge variant="destructive" className="flex items-center gap-1 text-[10px] px-1.5 h-5">
                            <span className="w-1.5 h-1.5 bg-white rounded-full animate-pulse"></span>
                            AO VIVO
                        </Badge>
                    </div>
                </div>

                <div className="flex items-center gap-2 pointer-events-auto">
                    <Badge variant="secondary" className="bg-black/50 backdrop-blur text-white flex gap-1">
                        <Eye className="w-3 h-3" />
                        {viewers}
                    </Badge>
                </div>
            </div>

            {/* Video Player */}
            <div className="absolute inset-0 z-0">
                {youtubeId ? (
                    <iframe
                        src={`https://www.youtube.com/embed/${youtubeId}?autoplay=1&controls=0&modestbranding=1&rel=0&playsinline=1`}
                        className="w-full h-full object-cover"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                    />
                ) : (
                    <div className="flex items-center justify-center h-full bg-gray-900">
                        <p>Vídeo não disponível</p>
                    </div>
                )}
            </div>

            {/* Main Overlay Content */}
            <div className="absolute inset-0 z-10 flex flex-col justify-end pb-2 pointer-events-none">

                {/* Chat Area (Left Bottom - simulated) */}
                <div className="absolute bottom-48 left-4 w-3/4 max-w-[300px] h-40 overflow-hidden flex flex-col justify-end mask-linear-fade">
                    <div className="space-y-2">
                        {messages.slice(-5).map(msg => (
                            <div key={msg.id} className="animate-in slide-in-from-left-5 duration-300">
                                <div className="bg-black/40 backdrop-blur-md rounded-lg px-3 py-1.5 inline-block max-w-full">
                                    <span className="font-bold text-xs text-yellow-400 mr-2">{msg.user}</span>
                                    <span className="text-xs text-white shadow-sm">{msg.text}</span>
                                </div>
                            </div>
                        ))}
                        <div ref={messagesEndRef} />
                    </div>
                </div>

                {/* Products Carousel (Bottom) */}
                <div ref={productsContainerRef} className="w-full pl-4 pb-6 overflow-x-auto no-scrollbar pointer-events-auto snap-x snap-mandatory scroll-smooth">
                    <div className="flex gap-3 pr-4">
                        {data.products.map(product => (
                            <div
                                key={product.id}
                                className="flex-shrink-0 w-32 bg-white rounded-xl shadow-xl overflow-hidden animate-in slide-in-from-bottom-10 duration-500 snap-center"
                            >
                                <div className="aspect-square relative bg-gray-100">
                                    {product.image_url ? (
                                        <Image src={product.image_url} alt={product.title} fill className="object-cover" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">Sem foto</div>
                                    )}
                                    {data.settings.pix_discount > 0 && (
                                        <div className="absolute top-1 right-1 bg-green-600 text-white text-[9px] font-bold px-1 rounded">
                                            -{data.settings.pix_discount}% PIX
                                        </div>
                                    )}
                                </div>
                                <div className="p-2 space-y-1">
                                    <h3 className="text-black text-[10px] font-medium leading-tight truncate">{product.title}</h3>
                                    <div className="flex flex-col">
                                        <span className="text-black font-bold text-xs">R$ {product.price.toFixed(2)}</span>
                                        {product.compare_at_price && (
                                            <span className="text-gray-400 text-[10px] line-through">R$ {product.compare_at_price.toFixed(2)}</span>
                                        )}
                                    </div>
                                    <Button
                                        size="sm"
                                        className="w-full h-6 text-[10px] bg-red-600 hover:bg-red-700 text-white"
                                        onClick={() => toast.success('Adicionado ao carrinho!')}
                                    >
                                        Comprar
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Action Bar */}
            <div className="absolute bottom-0 left-0 right-0 h-14 bg-black/40 backdrop-blur-md flex items-center justify-between px-4 z-20 pointer-events-auto border-t border-white/10">
                <div className="flex-1">
                    <div className="relative">
                        <input
                            type="text"
                            placeholder="Comente algo..."
                            className="w-full bg-black/30 text-white text-sm rounded-full pl-4 pr-10 py-2 border border-white/20 focus:outline-none focus:border-white/50"
                        />
                        <button className="absolute right-2 top-1/2 -translate-y-1/2 text-white/70 hover:text-white">
                            <Send className="w-4 h-4" />
                        </button>
                    </div>
                </div>
                <div className="flex items-center gap-4 ml-4">
                    <button className="relative p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors">
                        <ShoppingBag className="w-5 h-5" />
                        <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] w-4 h-4 flex items-center justify-center rounded-full font-bold">1</span>
                    </button>
                    <button className="p-2 rounded-full bg-red-600 hover:bg-red-700 text-white transition-colors shadow-lg animate-pulse">
                        <CreditCard className="w-5 h-5" />
                    </button>
                </div>
            </div>
        </div>
    )
}
