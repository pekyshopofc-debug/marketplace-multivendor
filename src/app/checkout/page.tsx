'use client'

import { useState, useEffect } from 'react'
import { useCart } from '@/context/CartContext'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from 'sonner'
import { MessageCircle, CreditCard, Truck, MapPin } from 'lucide-react'

export default function CheckoutPage() {
    const { items, getItemsByStore, cartTotal, isLoaded, savedCep, clearCart } = useCart()
    const router = useRouter()

    // States
    const [step, setStep] = useState(1) // 1: Address, 2: Payment
    const [loading, setLoading] = useState(false)
    const [customer, setCustomer] = useState({
        name: '',
        phone: '',
        document: '',
        zipcode: '',
        street: '',
        number: '',
        complement: '', // Quadra/Lote
        neighborhood: '',
        city: '',
        state: '',
        notes: '' // Observações
    })
    const [paymentMethod, setPaymentMethod] = useState<'whatsapp' | 'online_card'>('whatsapp')
    const [shippingInfo, setShippingInfo] = useState<Record<string, any>>({})
    const [isCalculatingShip, setIsCalculatingShip] = useState(false)
    const [addressLoaded, setAddressLoaded] = useState(false)

    // Redirect if cart empty (only after cart is loaded from localStorage)
    useEffect(() => {
        if (isLoaded && items.length === 0) {
            router.push('/')
        }
    }, [items, router, isLoaded])

    // Auto-load address from saved CEP when cart context loads
    useEffect(() => {
        if (isLoaded && savedCep && savedCep.length === 8 && !addressLoaded) {
            console.log('[Checkout] Loading saved CEP:', savedCep)
            setCustomer(prev => ({ ...prev, zipcode: savedCep }))
            loadAddressFromCep(savedCep)
        }
    }, [isLoaded, savedCep, addressLoaded])

    const loadAddressFromCep = async (cep: string) => {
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
    }

    const handleCepBlur = async () => {
        await loadAddressFromCep(customer.zipcode)
    }

    const itemsByStore = getItemsByStore()
    const totalShipping = Object.values(shippingInfo).reduce((acc: number, opt: any) => acc + opt.price, 0)
    const grandTotal = cartTotal + totalShipping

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
                    shipping_info: shippingInfo
                })
            })

            if (res.ok) {
                const data = await res.json()

                // If WhatsApp payment, redirect directly to WhatsApp
                if (paymentMethod === 'whatsapp') {
                    // Get store info for each order group
                    const storeIds = Array.from(new Set(items.map((item: any) => item.store_id)))

                    // For simplicity, handle first store (most common case)
                    const firstStoreId = storeIds[0]
                    const storeRes = await fetch(`/api/stores/${firstStoreId}`)
                    const storeData = storeRes.ok ? await storeRes.json() : null

                    const storePhone = storeData?.phone || '62933003461' // Fallback phone
                    const storeName = storeData?.name || 'Loja'

                    // Build WhatsApp message like the example
                    const orderTotal = grandTotal
                    const shippingCost = totalShipping
                    const itemsList = items.map((item: any) =>
                        `*${item.quantity}* x *${item.title}*: R$ ${(item.price * item.quantity).toFixed(2).replace('.', ',')}`
                    ).join('\n')

                    const address = `${customer.street}, ${customer.number}${customer.complement ? ', ' + customer.complement : ''} - ${customer.neighborhood}, ${customer.city}/${customer.state} - CEP: ${customer.zipcode}`

                    const message = `Olá, meu nome é *${customer.name}*, esse é o meu pedido realizado através da loja *${storeName}*
--------

${itemsList}

--------
Quantidade de itens: *${items.reduce((acc: number, i: any) => acc + i.quantity, 0)}*
Total dos itens: *R$ ${cartTotal.toFixed(2).replace('.', ',')}*
Frete: *R$ ${shippingCost.toFixed(2).replace('.', ',')}*
Valor Total: *R$ ${orderTotal.toFixed(2).replace('.', ',')}*
Forma de pagamento: *PIX/Combinar*
--------
Endereço de entrega:
${address}
--------
Contato: *${customer.phone}*${customer.notes ? `\nObservação: *${customer.notes}*` : ''}
Pedido #${data.orderIds[0]?.substring(0, 8) || 'novo'}`

                    const whatsappUrl = `https://api.whatsapp.com/send?phone=55${storePhone.replace(/\D/g, '')}&text=${encodeURIComponent(message)}`

                    // Clear cart and redirect to WhatsApp
                    clearCart()
                    window.open(whatsappUrl, '_blank')
                    router.push(`/checkout/success/${data.orderIds.join(',')}`)
                } else {
                    // For other payment methods, go to success page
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

    // Show loading while cart is being loaded from localStorage
    if (!isLoaded) {
        return (
            <div className="container mx-auto px-4 py-8 max-w-4xl">
                <h1 className="text-3xl font-bold mb-8">Carregando...</h1>
                <div className="animate-pulse space-y-4">
                    <div className="h-40 bg-gray-200 rounded-lg" />
                    <div className="h-40 bg-gray-200 rounded-lg" />
                </div>
            </div>
        )
    }

    return (
        <div className="container mx-auto px-4 py-8 max-w-4xl">
            <h1 className="text-3xl font-bold mb-8">Finalizar Pedido</h1>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Left Column: Form */}
                <div className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <MapPin className="w-5 h-5" />
                                Endereço de Entrega
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>CEP <span className="text-red-500">*</span></Label>
                                    <Input
                                        value={customer.zipcode}
                                        onChange={e => setCustomer({ ...customer, zipcode: e.target.value.replace(/\D/g, '') })}
                                        onBlur={handleCepBlur}
                                        maxLength={8}
                                        placeholder="00000000"
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>WhatsApp <span className="text-red-500">*</span></Label>
                                    <Input
                                        value={customer.phone}
                                        onChange={e => setCustomer({ ...customer, phone: e.target.value })}
                                        placeholder="(00) 00000-0000"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label>Nome Completo</Label>
                                <Input
                                    value={customer.name}
                                    onChange={e => setCustomer({ ...customer, name: e.target.value })}
                                />
                            </div>

                            <div className="grid grid-cols-3 gap-4">
                                <div className="col-span-2 space-y-2">
                                    <Label>Rua <span className="text-red-500">*</span></Label>
                                    <Input
                                        value={customer.street}
                                        onChange={e => setCustomer({ ...customer, street: e.target.value })}
                                        readOnly={!!customer.street}
                                        className={customer.street ? 'bg-gray-50' : ''}
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Número <span className="text-red-500">*</span></Label>
                                    <Input
                                        value={customer.number}
                                        onChange={e => setCustomer({ ...customer, number: e.target.value })}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label>Complemento (Quadra/Lote/Apt)</Label>
                                <Input
                                    value={customer.complement}
                                    onChange={e => setCustomer({ ...customer, complement: e.target.value })}
                                    placeholder="Ex: Quadra 5, Lote 10 ou Apt 201"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>Bairro</Label>
                                    <Input value={customer.neighborhood} readOnly className="bg-gray-50" />
                                </div>
                                <div className="space-y-2">
                                    <Label>Cidade/UF</Label>
                                    <Input value={customer.city ? `${customer.city}/${customer.state}` : ''} readOnly className="bg-gray-50" />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label>Observações (opcional)</Label>
                                <textarea
                                    value={customer.notes}
                                    onChange={e => setCustomer({ ...customer, notes: e.target.value })}
                                    placeholder="Instruções para entrega, ponto de referência, etc."
                                    className="w-full min-h-[80px] px-3 py-2 text-sm border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                                />
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <CreditCard className="w-5 h-5" />
                                Forma de Pagamento
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div
                                className={`border rounded-lg p-4 flex items-center gap-4 cursor-pointer transition-all ${paymentMethod === 'whatsapp' ? 'border-green-500 bg-green-50 ring-1 ring-green-500' : 'hover:bg-gray-50'}`}
                                onClick={() => setPaymentMethod('whatsapp')}
                            >
                                <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-green-600">
                                    <MessageCircle className="w-6 h-6" />
                                </div>
                                <div className="flex-1">
                                    <h4 className="font-bold text-gray-900">Finalizar pelo WhatsApp</h4>
                                    <p className="text-sm text-gray-500">Envie o pedido para a loja e combine o pagamento e entrega.</p>
                                </div>
                                <div className="w-4 h-4 rounded-full border border-gray-300 flex items-center justify-center">
                                    {paymentMethod === 'whatsapp' && <div className="w-2 h-2 rounded-full bg-green-600" />}
                                </div>
                            </div>

                            {/* Payment Online Temporarily Disabled
                            <div
                                className={`border rounded-lg p-4 flex items-center gap-4 cursor-pointer transition-all ${paymentMethod === 'online_card' ? 'border-blue-500 bg-blue-50 ring-1 ring-blue-500' : 'hover:bg-gray-50' opacity-50 cursor-not-allowed hidden'}`}
                            >
                                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
                                    <CreditCard className="w-6 h-6" />
                                </div>
                                <div className="flex-1">
                                    <h4 className="font-bold text-gray-900">Pagar Online Agora</h4>
                                    <p className="text-sm text-gray-500">Em breve</p>
                                </div>
                            </div>
                            */}
                        </CardContent>
                    </Card>
                </div>

                {/* Right Column: Summary */}
                <div className="space-y-6">
                    <Card className="bg-gray-50/50">
                        <CardHeader>
                            <CardTitle>Resumo do Pedido</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            {Object.entries(itemsByStore).map(([storeId, storeItems]) => (
                                <div key={storeId} className="space-y-2">
                                    <div className="font-medium text-sm text-gray-500 border-b pb-1 mb-2">
                                        Loja: {storeItems[0].store_id.substring(0, 8)}...
                                    </div>
                                    {storeItems.map((item, idx) => (
                                        <div key={idx} className="flex justify-between text-sm">
                                            <span>{item.quantity}x {item.title}</span>
                                            <span>{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(item.price * item.quantity)}</span>
                                        </div>
                                    ))}

                                    <div className="flex justify-between text-sm text-gray-600 bg-blue-50/50 p-2 rounded">
                                        <span className="flex items-center gap-1">
                                            <Truck className="w-3 h-3" />
                                            Frete ({shippingInfo[storeId]?.service_name || 'Calculando...'})
                                        </span>
                                        <span>
                                            {shippingInfo[storeId]
                                                ? new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(shippingInfo[storeId].price)
                                                : '--'}
                                        </span>
                                    </div>
                                </div>
                            ))}

                            <div className="border-t pt-4 space-y-2">
                                <div className="flex justify-between text-lg font-bold">
                                    <span>Total</span>
                                    <span>{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(grandTotal)}</span>
                                </div>
                            </div>

                            <Button
                                className="w-full h-12 text-lg bg-green-600 hover:bg-green-700"
                                disabled={loading || !customer.zipcode}
                                onClick={handleCheckout}
                            >
                                {loading ? 'Processando...' : 'Confirmar Pedido'}
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    )
}
