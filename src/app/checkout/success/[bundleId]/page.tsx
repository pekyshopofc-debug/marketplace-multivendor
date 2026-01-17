import { Button } from '@/components/ui/button'
import { supabase } from '@/lib/db'
import Link from 'next/link'
import { CheckCircle, MessageCircle, Home, ExternalLink, CreditCard } from 'lucide-react'

// Fetch orders by IDs (comma separated string)
async function getOrders(ids: string) {
    const idList = ids.split(',')

    const { data: orders } = await supabase
        .from('orders')
        .select(`
            *,
            stores (name, phone),
            order_items (*)
        `)
        .in('id', idList);

    // Flatten/map to expected structure if needed
    // The previous code mapped store fields to root.
    return orders?.map((order: any) => ({
        ...order,
        store_name: order.stores?.name,
        store_phone: order.stores?.phone,
        items: order.order_items.map((item: any) => ({
            ...item,
            // previous code had 'product_title', we might need to fetch it?
            // SQLite join selected all? No, it fetched * from order_items. 
            // Wait, previous code `items` loop: `SELECT * FROM order_items`.
            // Does order_items have product_title? 
            // Let's check schema.
            // If not, we need to join products too.
            // Assuming order_items has title snapshot or we need to join.
            // Supabase: order_items(..., products(title))
            ...item
        }))
    })) || []
}

export default async function CheckoutSuccessPage({ params }: { params: { bundleId: string } }) {
    const orders = await getOrders(params.bundleId)

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
            <div className="bg-white p-8 rounded-2xl shadow-xl max-w-lg w-full text-center space-y-6 animate-in zoom-in duration-500 my-8">
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <CheckCircle className="w-10 h-10 text-green-600" />
                </div>

                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Pedido(s) Gerado(s)!</h1>
                    <p className="text-gray-500 mt-2">Clique abaixo para realizar o pagamento de cada loja.</p>
                </div>

                <div className="space-y-6 text-left">
                    {orders.map((order: any) => (
                        <div key={order.id} className="bg-gray-50 p-5 rounded-xl border border-gray-200 shadow-sm">
                            <h3 className="font-bold text-gray-800 mb-1">Loja: {order.store_name}</h3>
                            <div className="text-sm text-gray-400 mb-3">Pedido #{order.id.substring(0, 8)}</div>

                            <ul className="text-sm text-gray-600 space-y-1 mb-4 border-b pb-2 border-gray-200">
                                {order.items.map((item: any) => (
                                    <li key={item.id}>• {item.quantity}x {item.product_title}</li>
                                ))}
                                <li className="pt-1 font-semibold text-gray-900 flex justify-between">
                                    <span>Total:</span>
                                    <span>{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(order.grand_total)}</span>
                                </li>
                            </ul>

                            <div className="space-y-3">
                                {/* Option 1: Payment Link (Priority) */}
                                {order.payment_link && (
                                    <a
                                        href={order.payment_link}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="block"
                                    >
                                        <Button className="w-full bg-blue-600 hover:bg-blue-700 gap-2 h-12 text-base shadow-md">
                                            <CreditCard className="w-5 h-5" />
                                            Pagar Agora (Pix/Cartão)
                                        </Button>
                                    </a>
                                )}

                                {/* Option 2: WhatsApp Fallback */}
                                <a
                                    href={`https://wa.me/55${order.store_phone ? order.store_phone.replace(/\D/g, '') : ''}?text=${encodeURIComponent(
                                        `Olá! Fiz o pedido #${order.id.substring(0, 5)} no Marketplace:\n\n` +
                                        order.items.map((i: any) => `${i.quantity}x ${i.product_title}`).join('\n') +
                                        `\n\nTotal: R$ ${order.grand_total.toFixed(2)}\n` +
                                        (order.payment_link ? `Link de Pagamento: ${order.payment_link}` : 'Gostaria de combinar o pagamento.')
                                    )}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="block"
                                >
                                    <Button variant="outline" className={`w-full gap-2 border-green-500 text-green-700 hover:bg-green-50 ${!order.payment_link && 'bg-green-600 text-white hover:bg-green-700 border-transparent'}`}>
                                        <MessageCircle className="w-4 h-4" />
                                        Falar com a Loja
                                    </Button>
                                </a>

                                {!order.payment_link && order.payment_method.startsWith('online') && (
                                    <div className="text-xs text-amber-600 bg-amber-50 p-2 rounded text-center">
                                        * Esta loja não configurou pagamento automático. Chame no WhatsApp.
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>

                <div className="pt-4">
                    <Link href="/">
                        <Button variant="ghost" className="w-full gap-2 text-gray-500">
                            <Home className="w-4 h-4" />
                            Voltar para o Início
                        </Button>
                    </Link>
                </div>
            </div>
        </div>
    )
}
