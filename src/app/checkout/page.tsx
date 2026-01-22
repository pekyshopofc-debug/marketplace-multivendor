'use client'

import { useState, useEffect, useCallback } from 'react'
import { useCart } from '@/context/CartContext'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { MessageCircle, MapPin, Truck, ShoppingBag, User, Phone, FileText, CheckCircle, Package } from 'lucide-react'
import Link from 'next/link'
import { DesktopNavbar } from '@/components/marketplace/DesktopNavbar'
import { VoucherInput } from '@/components/marketplace/VoucherInput'

export default function CheckoutPage() {
    const { items, getItemsByStore, cartTotal, isLoaded, savedCep, clearCart, discountAmount, voucher } = useCart()
    const router = useRouter()

    // States
    const [loading, setLoading] = useState(false)
    const [customer, setCustomer] = useState({
        name: '',
        phone: '',
        document: '',
        zipcode: '',
        street: '',
        number: '',
        complement: '',
        neighborhood: '',
        city: '',
        state: '',
        notes: ''
    })
    const [paymentMethod, setPaymentMethod] = useState<'whatsapp' | 'online_card'>('whatsapp')
    const [shippingInfo, setShippingInfo] = useState<Record<string, any>>({})
    const [isCalculatingShip, setIsCalculatingShip] = useState(false)
    const [addressLoaded, setAddressLoaded] = useState(false)

    // Redirect if cart empty
    useEffect(() => {
        if (isLoaded && items.length === 0) {
            router.push('/')
        }
    }, [items, router, isLoaded])

    const loadAddressFromCep = useCallback(async (cep: string) => {
        if (cep.length < 8) return

        setIsCalculatingShip(true)
        try {
            const cepRes = await fetch(`https://brasilapi.com.br/api/cep/v2/${cep}`)
            if (cepRes.ok) {
                const data = await cepRes.json()
                setCustomer(prev => ({
                    ...prev,
                    street: data.street || '',
                    neighborhood: data.neighborhood || '',
                    city: data.city || '',
                    state: data.state || ''
                }))
                setAddressLoaded(true)

                // Calculate Shipping
                const shipRes = await fetch('/api/shipping/calculate', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        destination_cep: cep,
                        items: items
                    })
                })

                if (shipRes.ok) {
                    const shipData = await shipRes.json()
                    const selected: Record<string, any> = {}
                    Object.keys(shipData).forEach(storeId => {
                        const options = shipData[storeId].options
                        if (options && options.length > 0) {
                            options.sort((a: any, b: any) => a.price - b.price)
                            selected[storeId] = options[0]
                        }
                    })
                    setShippingInfo(selected)
                }
            }
        } catch (error) {
            console.error(error)
        } finally {
            setIsCalculatingShip(false)
        }
    }, [cartTotal, items])

    // Auto-load address from saved CEP
    useEffect(() => {
        if (isLoaded && savedCep && savedCep.length === 8 && !addressLoaded) {
            setCustomer(prev => ({ ...prev, zipcode: savedCep }))
            loadAddressFromCep(savedCep)
        }
    }, [isLoaded, savedCep, addressLoaded, loadAddressFromCep])

    const handleCepBlur = async () => {
        await loadAddressFromCep(customer.zipcode)
    }

    const itemsByStore = getItemsByStore()
    const totalShipping = Object.values(shippingInfo).reduce((acc: number, opt: any) => acc + opt.price, 0)
    const grandTotal = (cartTotal - discountAmount) + totalShipping

    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value || 0)
    }

    const handleCheckout = async () => {
        if (!customer.zipcode || !customer.phone || !customer.street || !customer.number) {
            toast.error('Preencha CEP, WhatsApp, Rua e Número')
            return
        }

        setLoading(true)
        try {
            const res = await fetch('/api/checkout', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    items,
                    customer,
                    payment_method: paymentMethod,
                    shipping_info: shippingInfo,
                    voucher_code: voucher?.code,
                    discount_value: discountAmount
                })
            })

            if (res.ok) {
                const data = await res.json()

                if (paymentMethod === 'whatsapp') {
                    const storeIds = Array.from(new Set(items.map((item: any) => item.store_id)))
                    const firstStoreId = storeIds[0]
                    const storeRes = await fetch(`/api/stores/${firstStoreId}`)
                    const storeData = storeRes.ok ? await storeRes.json() : null

                    const storePhone = storeData?.phone || '62933003461'
                    const storeName = storeData?.name || 'Loja'

                    const itemsList = items.map((item: any) =>
                        `*${item.quantity}* x *${item.title}*: R$ ${(item.price * item.quantity).toFixed(2).replace('.', ',')}`
                    ).join('\n')

                    const address = `${customer.street}, ${customer.number}${customer.complement ? ', ' + customer.complement : ''} - ${customer.neighborhood}, ${customer.city}/${customer.state} - CEP: ${customer.zipcode}`

                    const message = `Olá, meu nome é *${customer.name}*, esse é o meu pedido realizado através da loja *${storeName}*
--------

${itemsList}

--------
Quantidate de itens: *${items.reduce((acc: number, i: any) => acc + i.quantity, 0)}*
Total dos itens: *R$ ${cartTotal.toFixed(2).replace('.', ',')}*
${discountAmount > 0 ? `Desconto (${voucher?.code}): *- R$ ${discountAmount.toFixed(2).replace('.', ',')}*\n` : ''}Frete: *R$ ${totalShipping.toFixed(2).replace('.', ',')}*
Valor Total: *R$ ${grandTotal.toFixed(2).replace('.', ',')}*
Forma de pagamento: *PIX/Combinar*
--------
Endereço de entrega:
${address}
--------
Contato: *${customer.phone}*${customer.notes ? `\nObservação: *${customer.notes}*` : ''}
Pedido #${data.orderIds[0]?.substring(0, 8) || 'novo'}`

                    const whatsappUrl = `https://api.whatsapp.com/send?phone=55${storePhone.replace(/\D/g, '')}&text=${encodeURIComponent(message)}`

                    clearCart()
                    window.open(whatsappUrl, '_blank')
                    router.push(`/checkout/success/${data.orderIds.join(',')}`)
                } else {
                    clearCart()
                    const bundleId = data.orderIds.join(',')
                    router.push(`/checkout/success/${bundleId}`)
                }
            } else {
                const errData = await res.json()
                toast.error(errData.error || 'Erro ao processar pedido')
            }
        } catch (error) {
            toast.error('Erro de conexão')
        } finally {
            setLoading(false)
        }
    }

    const isFormValid = customer.zipcode && customer.phone && customer.street && customer.number

    // Loading state
    if (!isLoaded) {
        return (
            <div className="min-h-screen bg-[#FDFDFD]">
                <DesktopNavbar />
                <div className="flex items-center justify-center py-20">
                    <div className="flex flex-col items-center gap-4">
                        <div className="w-16 h-16 rounded-full border-4 border-emerald-100 border-t-emerald-600 animate-spin" />
                        <p className="text-slate-500 font-medium">Carregando checkout...</p>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-[#FDFDFD]">
            {/* Standard Desktop Navbar */}
            <DesktopNavbar />

            {/* Mobile Header - Simple */}
            <div className="lg:hidden bg-white p-4 flex items-center gap-2 shadow-sm sticky top-0 z-20">
                <Link href="/">
                    <div className="w-8 h-8 relative">
                        <img src="/logo-pekyshop.png" alt="Logo" className="object-contain" />
                    </div>
                </Link>
                <span className="font-bold text-lg text-gray-800">Finalizar Pedido</span>
            </div>

            {/* Checkout Title Banner (retained but styled to match) */}
            <div className="bg-gradient-to-r from-emerald-600 to-teal-700 text-white shadow-lg relative overflow-hidden">
                <div className="absolute inset-0 bg-black/5 pattern-grid-lg opacity-10" />
                <div className="max-w-[1400px] mx-auto px-6 py-10 relative z-10 flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center shadow-inner border border-white/20">
                            <ShoppingBag className="w-7 h-7 text-emerald-50" />
                        </div>
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight">Checkout Seguro</h1>
                            <p className="text-emerald-100 font-medium opacity-90">Finalize sua compra com tranquilidade e rapidez.</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-full border border-white/20 backdrop-blur-sm">
                        <ShoppingBag className="w-4 h-4 text-emerald-200" />
                        <span className="font-bold">{items.length} itens</span>
                    </div>
                </div>
            </div>

            <div className="max-w-6xl mx-auto px-4 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
                    {/* Left: Form (3 cols) */}
                    <div className="lg:col-span-3 space-y-6">
                        {/* Suas Informações */}
                        <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 overflow-hidden">
                            <div className="p-5 border-b border-slate-100">
                                <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                                    <User className="w-5 h-5 text-emerald-600" />
                                    Suas Informações
                                </h2>
                            </div>
                            <div className="p-5 space-y-4">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                            Nome Completo
                                        </label>
                                        <input
                                            type="text"
                                            value={customer.name}
                                            onChange={e => setCustomer({ ...customer, name: e.target.value })}
                                            placeholder="Seu nome completo"
                                            className="w-full px-4 py-3 bg-slate-50 border-0 rounded-xl text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-emerald-500/20 focus:bg-white transition-all"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                            WhatsApp <span className="text-red-500">*</span>
                                        </label>
                                        <div className="relative">
                                            <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                            <input
                                                type="tel"
                                                value={customer.phone}
                                                onChange={e => setCustomer({ ...customer, phone: e.target.value })}
                                                placeholder="(00) 00000-0000"
                                                className="w-full pl-11 pr-4 py-3 bg-slate-50 border-0 rounded-xl text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-emerald-500/20 focus:bg-white transition-all"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Endereço de Entrega */}
                        <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 overflow-hidden">
                            <div className="p-5 border-b border-slate-100">
                                <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                                    <MapPin className="w-5 h-5 text-emerald-600" />
                                    Endereço de Entrega
                                </h2>
                            </div>
                            <div className="p-5 space-y-4">
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                            CEP <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            value={customer.zipcode}
                                            onChange={e => setCustomer({ ...customer, zipcode: e.target.value.replace(/\D/g, '') })}
                                            onBlur={handleCepBlur}
                                            maxLength={8}
                                            placeholder="00000-000"
                                            className="w-full px-4 py-3 bg-slate-50 border-0 rounded-xl text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-emerald-500/20 focus:bg-white transition-all"
                                        />
                                    </div>
                                    <div className="col-span-2">
                                        <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                            Rua <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            value={customer.street}
                                            onChange={e => setCustomer({ ...customer, street: e.target.value })}
                                            placeholder="Nome da rua"
                                            readOnly={!!customer.street}
                                            className={`w-full px-4 py-3 bg-slate-50 border-0 rounded-xl text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-emerald-500/20 focus:bg-white transition-all ${customer.street ? 'cursor-not-allowed' : ''}`}
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                            Número <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            value={customer.number}
                                            onChange={e => setCustomer({ ...customer, number: e.target.value })}
                                            placeholder="Nº"
                                            className="w-full px-4 py-3 bg-slate-50 border-0 rounded-xl text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-emerald-500/20 focus:bg-white transition-all"
                                        />
                                    </div>
                                    <div className="col-span-3">
                                        <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                            Complemento
                                        </label>
                                        <input
                                            type="text"
                                            value={customer.complement}
                                            onChange={e => setCustomer({ ...customer, complement: e.target.value })}
                                            placeholder="Quadra, Lote, Apt, etc."
                                            className="w-full px-4 py-3 bg-slate-50 border-0 rounded-xl text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-emerald-500/20 focus:bg-white transition-all"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                            Bairro
                                        </label>
                                        <input
                                            type="text"
                                            value={customer.neighborhood}
                                            readOnly
                                            className="w-full px-4 py-3 bg-slate-100 border-0 rounded-xl text-slate-600 cursor-not-allowed"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                            Cidade/UF
                                        </label>
                                        <input
                                            type="text"
                                            value={customer.city ? `${customer.city}/${customer.state}` : ''}
                                            readOnly
                                            className="w-full px-4 py-3 bg-slate-100 border-0 rounded-xl text-slate-600 cursor-not-allowed"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Observações */}
                        <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 overflow-hidden">
                            <div className="p-5 border-b border-slate-100">
                                <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                                    <FileText className="w-5 h-5 text-emerald-600" />
                                    Observações
                                </h2>
                            </div>
                            <div className="p-5">
                                <textarea
                                    value={customer.notes}
                                    onChange={e => setCustomer({ ...customer, notes: e.target.value })}
                                    placeholder="Detalhes do seu pedido, ponto de referência, instruções para entrega..."
                                    rows={3}
                                    className="w-full px-4 py-3 bg-slate-50 border-0 rounded-xl text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-emerald-500/20 focus:bg-white transition-all resize-none"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Right: Summary (2 cols) */}
                    <div className="lg:col-span-2">
                        <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 overflow-hidden sticky top-4">
                            {/* Header */}
                            <div className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white p-5">
                                <h2 className="text-lg font-bold flex items-center gap-2">
                                    <Package className="w-5 h-5" />
                                    Confira seu pedido
                                </h2>
                            </div>

                            {/* Items */}
                            <div className="p-5 border-b border-slate-100">
                                {Object.entries(itemsByStore).map(([storeId, storeItems]) => (
                                    <div key={storeId} className="space-y-3">
                                        {storeItems.map((item: any, idx: number) => (
                                            <div key={idx} className="flex justify-between items-center">
                                                <div className="flex items-center gap-3">
                                                    {item.image_url && (
                                                        <img
                                                            src={item.image_url}
                                                            alt={item.title}
                                                            className="w-12 h-12 rounded-lg object-cover"
                                                        />
                                                    )}
                                                    <div>
                                                        <p className="font-medium text-slate-900 text-sm">{item.quantity}x {item.title}</p>
                                                    </div>
                                                </div>
                                                <span className="font-semibold text-slate-900">
                                                    {formatCurrency(item.price * item.quantity)}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                ))}
                            </div>

                            {/* Shipping */}
                            <div className="p-5 border-b border-slate-100">
                                <div className="flex items-center gap-2 text-sm text-slate-600 mb-3">
                                    <Truck className="w-4 h-4" />
                                    <span className="font-medium">Entrega</span>
                                </div>
                                {isCalculatingShip ? (
                                    <div className="flex items-center gap-2 text-sm text-slate-400">
                                        <div className="w-4 h-4 border-2 border-slate-200 border-t-emerald-500 rounded-full animate-spin" />
                                        Calculando frete...
                                    </div>
                                ) : Object.keys(shippingInfo).length > 0 ? (
                                    Object.entries(shippingInfo).map(([storeId, info]: [string, any]) => (
                                        <div key={storeId} className="flex justify-between text-sm">
                                            <span className="text-slate-600">{info.service_name || 'Frete'}</span>
                                            <span className="font-semibold text-slate-900">{formatCurrency(info.price)}</span>
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-sm text-slate-400">Digite o CEP para calcular</p>
                                )}
                            </div>

                            {/* Voucher */}
                            <div className="p-5 border-b border-slate-100">
                                <VoucherInput />
                            </div>

                            {/* Totals */}
                            <div className="p-5 space-y-3 border-b border-slate-100">
                                <div className="flex justify-between text-sm">
                                    <span className="text-slate-600">Subtotal</span>
                                    <span className="text-slate-900">{formatCurrency(cartTotal)}</span>
                                </div>
                                {discountAmount > 0 && (
                                    <div className="flex justify-between text-sm text-emerald-600 font-medium">
                                        <span>Desconto</span>
                                        <span>- {formatCurrency(discountAmount)}</span>
                                    </div>
                                )}
                                <div className="flex justify-between text-sm">
                                    <span className="text-slate-600">Frete</span>
                                    <span className="text-slate-900">{formatCurrency(totalShipping)}</span>
                                </div>
                                <div className="flex justify-between text-xl font-bold pt-3 border-t border-slate-100">
                                    <span className="text-slate-900">Total</span>
                                    <span className="text-emerald-600">{formatCurrency(grandTotal)}</span>
                                </div>
                            </div>

                            {/* CTA */}
                            <div className="p-5">
                                <button
                                    onClick={handleCheckout}
                                    disabled={loading || !isFormValid}
                                    className={`w-full py-4 rounded-xl font-bold text-white flex items-center justify-center gap-2 transition-all duration-300 ${isFormValid
                                        ? 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:shadow-lg hover:shadow-emerald-500/25'
                                        : 'bg-slate-300 cursor-not-allowed'
                                        }`}
                                >
                                    {loading ? (
                                        <>
                                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                            Processando...
                                        </>
                                    ) : (
                                        <>
                                            <MessageCircle className="w-5 h-5" />
                                            Finalizar pelo WhatsApp
                                        </>
                                    )}
                                </button>

                                {!isFormValid && (
                                    <p className="text-center text-xs text-slate-400 mt-3">
                                        Preencha CEP, WhatsApp, Rua e Número para continuar
                                    </p>
                                )}

                                <p className="text-center text-xs text-slate-500 mt-4">
                                    Ficou com alguma dúvida?{' '}
                                    <a href="#" className="text-emerald-600 hover:underline">Fale conosco</a>
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
