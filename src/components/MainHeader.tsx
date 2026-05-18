'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Search, MapPin, X, Check } from 'lucide-react'
import { CartDrawer } from './CartDrawer'
import { UserMenu } from './UserMenu'
import { useCart } from '@/context/CartContext'

export function MainHeader() {
    const { savedCep, setSavedCep } = useCart()
    const [showCepModal, setShowCepModal] = useState(false)
    const [cepInput, setCepInput] = useState('')
    const [cepLocation, setCepLocation] = useState<string | null>(null)
    const [isLoadingCep, setIsLoadingCep] = useState(false)
    const inputRef = useRef<HTMLInputElement>(null)

    // Load saved CEP location on mount
    useEffect(() => {
        if (savedCep && savedCep.length === 8) {
            loadCepLocation(savedCep)
        }
    }, [savedCep])

    // Focus input when modal opens
    useEffect(() => {
        if (showCepModal && inputRef.current) {
            inputRef.current.focus()
            setCepInput(savedCep || '')
        }
    }, [showCepModal, savedCep])

    const loadCepLocation = async (cep: string) => {
        setIsLoadingCep(true)
        try {
            const res = await fetch(`https://brasilapi.com.br/api/cep/v2/${cep}`)
            if (res.ok) {
                const data = await res.json()
                setCepLocation(`${data.city}/${data.state}`)
            }
        } catch (error) {
            console.error('Error loading CEP:', error)
        } finally {
            setIsLoadingCep(false)
        }
    }

    const handleSaveCep = async () => {
        if (cepInput.length !== 8) return

        setIsLoadingCep(true)
        try {
            const res = await fetch(`https://brasilapi.com.br/api/cep/v2/${cepInput}`)
            if (res.ok) {
                const data = await res.json()
                setSavedCep(cepInput)
                setCepLocation(`${data.city}/${data.state}`)
                setShowCepModal(false)
            } else {
                alert('CEP não encontrado')
            }
        } catch (error) {
            alert('Erro ao buscar CEP')
        } finally {
            setIsLoadingCep(false)
        }
    }

    const handleCepKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            e.preventDefault()
            handleSaveCep()
        }
    }

    return (
        <>
            <header className="md:sticky md:top-0 z-50 shadow-lg">
                {/* Top Bar - Verde Menta da Marca */}
                <div className="bg-[#6DBBA0]">
                    <div className="container mx-auto px-4">
                        {/* Mobile Layout */}
                        <div className="flex md:hidden flex-col py-1 gap-2">
                            <div className="flex items-center justify-between">
                                <Link href="/" className="shrink-0">
                                    <Image
                                        src="/logo-pekyshop.png"
                                        alt="PekyShop"
                                        width={150}
                                        height={150}
                                        className="w-[150px] h-[150px] drop-shadow-md"
                                        priority
                                    />
                                </Link>

                                <UserMenu />
                                <CartDrawer />
                            </div>

                            <form action="/search" method="GET" className="w-full">
                                <div className="relative">
                                    <input
                                        type="text"
                                        name="q"
                                        placeholder="Buscar produtos..."
                                        className="w-full pl-4 pr-10 py-3 rounded-full bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-amber-400 text-sm shadow-md"
                                    />
                                    <button type="submit" className="absolute right-1.5 top-1.5 bottom-1.5 px-3 bg-[#3D7A5C] hover:bg-[#2D6A4C] rounded-full transition-colors">
                                        <Search className="w-4 h-4 text-white" />
                                    </button>
                                </div>
                            </form>
                        </div>

                        {/* Desktop Layout */}
                        <div className="hidden md:flex items-center justify-between py-2 gap-6">
                            <Link href="/" className="flex items-center gap-3 shrink-0">
                                <Image
                                    src="/logo-pekyshop.png"
                                    alt="PekyShop"
                                    width={150}
                                    height={150}
                                    className="w-[150px] h-[150px] drop-shadow-lg"
                                    priority
                                />
                            </Link>

                            {/* CEP Button */}
                            <button
                                onClick={() => setShowCepModal(true)}
                                className="hidden lg:flex items-center gap-1.5 text-white text-sm cursor-pointer hover:bg-white/20 bg-white/10 px-3 py-2 rounded-lg transition-colors"
                            >
                                <MapPin className="w-4 h-4" />
                                <span className="font-medium">
                                    {cepLocation ? cepLocation : 'Informe seu CEP'}
                                </span>
                            </button>

                            <form action="/search" method="GET" className="flex-1 max-w-2xl">
                                <div className="relative">
                                    <input
                                        type="text"
                                        name="q"
                                        placeholder="Buscar no PekyShop"
                                        className="w-full pl-5 pr-14 py-3 rounded-full bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-amber-400 text-sm shadow-md"
                                    />
                                    <button type="submit" className="absolute right-1.5 top-1.5 bottom-1.5 px-4 bg-[#3D7A5C] hover:bg-[#2D6A4C] rounded-full transition-colors">
                                        <Search className="w-5 h-5 text-white" />
                                    </button>
                                </div>
                            </form>

                            <div className="flex items-center gap-2">
                                <UserMenu />
                                <CartDrawer />
                            </div>
                        </div>
                    </div>
                </div>
            </header>

            {/* CEP Modal */}
            {showCepModal && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm"
                    onClick={() => setShowCepModal(false)}
                >
                    <div
                        className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-sm mx-4 relative animate-in fade-in zoom-in duration-200"
                        onClick={e => e.stopPropagation()}
                    >
                        {/* Close Button */}
                        <button
                            onClick={() => setShowCepModal(false)}
                            className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors"
                        >
                            <X className="w-5 h-5" />
                        </button>

                        {/* Header */}
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
                                <MapPin className="w-5 h-5 text-emerald-600" />
                            </div>
                            <div>
                                <h3 className="font-bold text-lg text-slate-900">Seu CEP</h3>
                                <p className="text-sm text-slate-500">Para calcular frete e prazo</p>
                            </div>
                        </div>

                        {/* Input */}
                        <div className="mb-6">
                            <input
                                ref={inputRef}
                                type="text"
                                value={cepInput}
                                onChange={e => setCepInput(e.target.value.replace(/\D/g, '').substring(0, 8))}
                                onKeyDown={handleCepKeyDown}
                                placeholder="00000-000"
                                className="w-full px-4 py-3 bg-slate-100 border-0 rounded-xl text-slate-900 text-center text-lg font-medium tracking-widest placeholder-slate-400 focus:ring-2 focus:ring-emerald-500/20 focus:bg-white transition-all"
                                maxLength={8}
                            />
                            <p className="text-xs text-slate-400 text-center mt-2">
                                Digite os 8 dígitos do CEP
                            </p>
                        </div>

                        {/* Button */}
                        <button
                            onClick={handleSaveCep}
                            disabled={cepInput.length !== 8 || isLoadingCep}
                            className={`w-full py-3 rounded-xl font-medium flex items-center justify-center gap-2 transition-all ${cepInput.length === 8 && !isLoadingCep
                                ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                                }`}
                        >
                            {isLoadingCep ? (
                                <>
                                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    Buscando...
                                </>
                            ) : (
                                <>
                                    <Check className="w-4 h-4" />
                                    Confirmar CEP
                                </>
                            )}
                        </button>

                        {/* Link */}
                        <p className="text-xs text-slate-400 text-center mt-4">
                            Não sabe seu CEP?{' '}
                            <a
                                href="https://buscacepinter.correios.com.br/app/endereco/index.php"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-emerald-600 hover:underline"
                            >
                                Consulte aqui
                            </a>
                        </p>
                    </div>
                </div>
            )}
        </>
    )
}
