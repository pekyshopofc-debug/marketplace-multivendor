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
        const dismissed = localStorage.getItem('pwa-install-dismissed')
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
        <div className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-96 z-[100] animate-in slide-in-from-bottom-4 duration-300">
            <div className="bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden">
                {/* Header with gradient */}
                <div className="bg-gradient-to-r from-[#6DBBA0] to-[#3D7A5C] p-4 flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                        <Image
                            src="/logo-pekyshop.png"
                            alt="PekyShop"
                            width={40}
                            height={40}
                            className="rounded-lg"
                        />
                    </div>
                    <div className="flex-1">
                        <h3 className="text-white font-bold">Instale o PekyShop</h3>
                        <p className="text-white/80 text-sm">Acesse mais rápido</p>
                    </div>
                    <button
                        onClick={handleDismiss}
                        className="text-white/70 hover:text-white transition-colors p-1"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Content */}
                <div className="p-4">
                    {isIOS ? (
                        // iOS instructions
                        <div className="space-y-3">
                            <p className="text-gray-600 text-sm">
                                Para instalar o app no seu iPhone/iPad:
                            </p>
                            <ol className="text-sm text-gray-600 space-y-2">
                                <li className="flex items-center gap-2">
                                    <span className="w-5 h-5 rounded-full bg-[#6DBBA0] text-white text-xs flex items-center justify-center font-bold">1</span>
                                    Toque no botão <strong>Compartilhar</strong> (ícone de quadrado com seta)
                                </li>
                                <li className="flex items-center gap-2">
                                    <span className="w-5 h-5 rounded-full bg-[#6DBBA0] text-white text-xs flex items-center justify-center font-bold">2</span>
                                    Role e toque em <strong>&quot;Adicionar à Tela de Início&quot;</strong>
                                </li>
                                <li className="flex items-center gap-2">
                                    <span className="w-5 h-5 rounded-full bg-[#6DBBA0] text-white text-xs flex items-center justify-center font-bold">3</span>
                                    Toque em <strong>&quot;Adicionar&quot;</strong>
                                </li>
                            </ol>
                            <Button
                                onClick={handleDismiss}
                                variant="outline"
                                className="w-full mt-2"
                            >
                                Entendi
                            </Button>
                        </div>
                    ) : (
                        // Android/Desktop install button
                        <div className="space-y-3">
                            <div className="flex items-center gap-3 text-gray-600 text-sm">
                                <Smartphone className="w-5 h-5 text-[#6DBBA0]" />
                                <span>Acesse como um app nativo, sem abrir o navegador!</span>
                            </div>
                            <div className="flex gap-2">
                                <Button
                                    onClick={handleInstall}
                                    className="flex-1 bg-[#6DBBA0] hover:bg-[#5CAA90] text-white gap-2"
                                >
                                    <Download className="w-4 h-4" />
                                    Instalar Agora
                                </Button>
                                <Button
                                    onClick={handleDismiss}
                                    variant="ghost"
                                    className="text-gray-500"
                                >
                                    Depois
                                </Button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
