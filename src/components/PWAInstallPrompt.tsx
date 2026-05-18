'use client'

import { useState, useEffect } from 'react'
import { X, Download, Smartphone } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Image from 'next/image'

interface BeforeInstallPromptEvent extends Event {
    prompt: () => Promise<void>
    userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

export function PWAInstallPrompt() {
    const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null)
    const [showPrompt, setShowPrompt] = useState(false)
    const [isIOS, setIsIOS] = useState(false)

    useEffect(() => {
        // Check if already installed or dismissed
        const dismissed = localStorage.getItem('pwa-install-dismissed-v2')
        const isStandalone = window.matchMedia('(display-mode: standalone)').matches

        if (dismissed || isStandalone) return

        // Detect iOS
        const ua = navigator.userAgent
        const isIOSDevice = /iPad|iPhone|iPod/.test(ua) && !(window as any).MSStream
        setIsIOS(isIOSDevice)

        // iOS doesn't support beforeinstallprompt, show manual instructions
        if (isIOSDevice && !isStandalone) {
            setTimeout(() => setShowPrompt(true), 3000)
            return
        }

        // Listen for the beforeinstallprompt event
        const handler = (e: Event) => {
            e.preventDefault()
            setDeferredPrompt(e as BeforeInstallPromptEvent)
            // Show prompt after a delay (3 seconds)
            setTimeout(() => setShowPrompt(true), 3000)
        }

        window.addEventListener('beforeinstallprompt', handler)

        return () => {
            window.removeEventListener('beforeinstallprompt', handler)
        }
    }, [])

    const handleInstall = async () => {
        if (!deferredPrompt) return

        await deferredPrompt.prompt()
        const { outcome } = await deferredPrompt.userChoice

        if (outcome === 'accepted') {
            setShowPrompt(false)
        }
        setDeferredPrompt(null)
    }

    const handleDismiss = () => {
        setShowPrompt(false)
        localStorage.setItem('pwa-install-dismissed', 'true')
    }

    if (!showPrompt) return null

    return (
        <div className="fixed bottom-24 left-4 right-4 md:left-auto md:right-8 md:bottom-8 md:w-96 z-[100] animate-in slide-in-from-bottom-8 duration-500 fade-in">
            <div className="bg-white/95 backdrop-blur-xl rounded-[2rem] shadow-[0_20px_60px_-10px_rgba(0,0,0,0.15)] p-5 border border-white/60 relative overflow-hidden group">
                {/* Decorative background blur */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-[#6DBBA0]/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>

                <div className="flex items-start justify-between gap-4 relative z-10">
                    <div className="flex items-center gap-4">
                        <div className="relative w-14 h-14 rounded-2xl overflow-hidden shadow-sm">
                            <Image
                                src="/logo-pekyshop.png"
                                alt="PekyShop"
                                fill
                                className="object-cover bg-white"
                            />
                        </div>
                        <div>
                            <h3 className="text-gray-900 font-bold text-lg leading-tight">Instalar App</h3>
                            <p className="text-gray-500 text-xs mt-0.5">Experiência completa e mais rápida</p>
                        </div>
                    </div>
                    <button
                        onClick={handleDismiss}
                        className="text-gray-400 hover:text-gray-600 transition-colors p-1 rounded-full hover:bg-gray-100"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="mt-5">
                    {isIOS ? (
                        <div className="bg-gray-50/50 rounded-xl p-3 text-xs text-gray-500 space-y-2 border border-blue-50">
                            <p>Para instalar no iOS:</p>
                            <div className="flex items-center gap-2">
                                <span>1. Toque em</span>
                                <span className="inline-block p-1 bg-white rounded shadow-sm"><Download className="w-3 h-3 text-blue-500" /></span>
                                <span>Compartilhar</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span>2. Escolha</span>
                                <span className="font-semibold text-gray-700">Adicionar à Tela de Início</span>
                            </div>
                        </div>
                    ) : (
                        <div className="flex gap-3">
                            <Button
                                onClick={handleInstall}
                                className="flex-1 rounded-xl bg-[#2E7D32] hover:bg-[#256627] text-white font-semibold shadow-lg shadow-green-900/10 h-10 px-6 transition-all active:scale-95"
                            >
                                <Download className="w-4 h-4 mr-2" />
                                Instalar
                            </Button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
