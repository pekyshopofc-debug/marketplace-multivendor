import { supabase } from '@/lib/db'
import Link from 'next/link'
import { CheckCircle, MessageCircle, Home, CreditCard, Store, Package } from 'lucide-react'

async function getOrders(ids: string) {
  const idList = ids.split(',').filter(Boolean)

  const { data: orders } = await supabase
    .from('orders')
    .select(`
      id,
      store_id,
      customer_name,
      customer_phone,
      address_street,
      address_number,
      address_complement,
      address_neighborhood,
      address_city,
      address_state,
      address_zipcode,
      items_total,
      shipping_cost,
      grand_total,
      payment_method,
      payment_link,
      notes,
      stores (name, phone),
      order_items (id, product_title, quantity, unit_price, total_price)
    `)
    .in('id', idList)

  return (orders ?? []).map((order: any) => ({
    ...order,
    store_name: order.stores?.name ?? 'Loja',
    store_phone: order.stores?.phone ?? '',
    items: order.order_items ?? [],
  }))
}

function buildWhatsAppMessage(order: any): string {
  const address = [
    order.address_street,
    order.address_number,
    order.address_complement,
    order.address_neighborhood,
    `${order.address_city}/${order.address_state}`,
    order.address_zipcode ? `CEP ${order.address_zipcode}` : '',
  ].filter(Boolean).join(', ')

  const fmt = (v: number) =>
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v || 0)

  const lines = order.items
    .map((i: any) => `• *${i.quantity}x* ${i.product_title} — ${fmt(i.total_price)}`)
    .join('\n')

  return [
    `Olá, *${order.store_name}*! 👋`,
    `Sou *${order.customer_name}* e acabei de fazer um pedido pelo *PekyShop*. 🛍️`,
    ``,
    `📋 *Pedido #${order.id.substring(0, 8).toUpperCase()}*`,
    ``,
    lines,
    ``,
    `━━━━━━━━━━━━━━━`,
    `🛒 Subtotal: ${fmt(order.items_total)}`,
    order.shipping_cost > 0 ? `🚚 Frete: ${fmt(order.shipping_cost)}` : `🚚 Frete: a combinar`,
    `💰 *Total: ${fmt(order.grand_total)}*`,
    `━━━━━━━━━━━━━━━`,
    `📍 *Entrega:*`,
    address,
    ``,
    `📱 Meu WhatsApp: ${order.customer_phone}`,
    order.notes ? `📝 Obs: ${order.notes}` : '',
    ``,
    `Aguardo confirmação! ✅`,
  ].filter(s => s !== undefined && s !== null).join('\n')
}

export default async function CheckoutSuccessPage({
  params,
}: {
  params: { bundleId: string }
}) {
  const orders = await getOrders(params.bundleId)
  const multiStore = orders.length > 1

  const fmt = (v: number) =>
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v || 0)

  return (
    <div className="min-h-screen bg-[#F3F4F6] flex flex-col items-center py-8 px-4">
      <div className="w-full max-w-lg space-y-4">

        {/* Header card */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 text-center">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-10 h-10 text-green-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">
            {multiStore ? 'Pedidos gerados!' : 'Pedido gerado!'}
          </h1>
          <p className="text-gray-500 mt-2 text-sm leading-relaxed">
            {multiStore
              ? `Você comprou em ${orders.length} lojas diferentes. Toque no botão de cada loja para confirmar seu pedido pelo WhatsApp.`
              : 'Toque no botão abaixo para confirmar seu pedido com o lojista pelo WhatsApp.'}
          </p>

          {multiStore && (
            <div className="mt-4 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-xs text-amber-700 text-left">
              <strong>Atenção:</strong> Como você comprou em {orders.length} lojas, envie uma mensagem para <strong>cada lojista separadamente</strong>. Cada um recebe apenas os seus produtos.
            </div>
          )}
        </div>

        {/* One card per store */}
        {orders.map((order: any, i: number) => {
          const waMessage = buildWhatsAppMessage(order)
          const waPhone = order.store_phone?.replace(/\D/g, '') || ''
          const waUrl = waPhone
            ? `https://wa.me/55${waPhone}?text=${encodeURIComponent(waMessage)}`
            : `https://wa.me/?text=${encodeURIComponent(waMessage)}`

          return (
            <div key={order.id} className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
              {/* Store header */}
              <div className="bg-gradient-to-r from-[#2E7D32] to-[#43A047] px-5 py-4 flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0">
                  <Store className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-white font-bold text-sm">{order.store_name}</p>
                  <p className="text-green-200 text-xs">Pedido #{order.id.substring(0, 8).toUpperCase()}</p>
                </div>
                {multiStore && (
                  <span className="ml-auto bg-white/20 text-white text-xs font-bold px-2.5 py-1 rounded-full">
                    {i + 1}/{orders.length}
                  </span>
                )}
              </div>

              {/* Items */}
              <div className="px-5 py-4 border-b border-gray-100">
                <div className="flex items-center gap-2 text-xs font-semibold text-gray-500 uppercase mb-3">
                  <Package className="w-3.5 h-3.5" />
                  Itens do pedido
                </div>
                <ul className="space-y-2">
                  {order.items.map((item: any) => (
                    <li key={item.id} className="flex justify-between text-sm">
                      <span className="text-gray-700">
                        <span className="font-semibold text-gray-900">{item.quantity}x</span> {item.product_title}
                      </span>
                      <span className="font-semibold text-gray-900 ml-4 flex-shrink-0">
                        {fmt(item.total_price)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Totals */}
              <div className="px-5 py-3 border-b border-gray-100 space-y-1.5">
                <div className="flex justify-between text-sm text-gray-500">
                  <span>Subtotal</span>
                  <span>{fmt(order.items_total)}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-500">
                  <span>Frete</span>
                  <span>{order.shipping_cost > 0 ? fmt(order.shipping_cost) : 'A combinar'}</span>
                </div>
                <div className="flex justify-between text-base font-bold text-gray-900 pt-1 border-t border-gray-100">
                  <span>Total</span>
                  <span className="text-green-700">{fmt(order.grand_total)}</span>
                </div>
              </div>

              {/* Actions */}
              <div className="px-5 py-4 space-y-3">
                {/* Payment link (if available) */}
                {order.payment_link && (
                  <a
                    href={order.payment_link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-2xl transition-colors text-sm"
                  >
                    <CreditCard className="w-4 h-4" />
                    Pagar agora (Pix/Cartão)
                  </a>
                )}

                {/* WhatsApp — primary action */}
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 w-full bg-[#25D366] hover:bg-[#20BA5A] text-white font-bold py-3.5 rounded-2xl transition-colors shadow-md shadow-green-200 text-sm"
                >
                  <MessageCircle className="w-5 h-5" />
                  {order.payment_link ? 'Falar com a loja' : `Confirmar pedido no WhatsApp`}
                </a>

                {!waPhone && (
                  <p className="text-xs text-center text-amber-600">
                    Esta loja ainda não configurou o número de WhatsApp. Entre em contato pela PekyShop.
                  </p>
                )}
              </div>
            </div>
          )
        })}

        {/* Back home */}
        <Link
          href="/"
          className="flex items-center justify-center gap-2 w-full bg-white border border-gray-200 text-gray-600 hover:bg-gray-50 font-medium py-3.5 rounded-2xl transition-colors text-sm"
        >
          <Home className="w-4 h-4" />
          Voltar para o início
        </Link>
      </div>
    </div>
  )
}
