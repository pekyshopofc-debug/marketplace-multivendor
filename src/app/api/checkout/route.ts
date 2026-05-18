import { NextResponse } from 'next/server'
import { supabase } from '@/lib/db'
import { getSession } from '@/lib/auth'
import { v4 as uuidv4 } from 'uuid'

// Helper to clean phone numbers
const cleanPhone = (phone: string) => phone.replace(/\D/g, '')

export async function POST(request: Request) {
    try {
        const body = await request.json()
        const {
            items,
            customer,
            payment_method,
            shipping_info
        } = body

        if (!items || !customer || !payment_method) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
        }

        // Try to get logged in user's email
        const session = await getSession()
        const customerEmail = session?.email || customer.email || ''

        const createdOrderIds: string[] = []
        const paymentLinks: Record<string, string> = {} // storeId -> link

        // 1. Group Items by Store
        const itemsByStore: Record<string, any[]> = {}
        items.forEach((item: any) => {
            if (!itemsByStore[item.store_id]) itemsByStore[item.store_id] = []
            itemsByStore[item.store_id].push(item)
        })

        // 2. Process Orders per Store
        for (const storeId of Object.keys(itemsByStore)) {
            const storeItems = itemsByStore[storeId]
            const storeShipping = shipping_info[storeId] || { price: 0, method: 'pickup' }

            const itemsTotal = storeItems.reduce((acc: number, item: any) => acc + (item.price * item.quantity), 0)
            const grandTotal = itemsTotal + (storeShipping.price || 0)
            const orderId = uuidv4()

            // Fetch Store API Key
            const { data: store } = await supabase
                .from('stores')
                .select('name, asaas_api_key')
                .eq('id', storeId)
                .single();

            const storeApiKey = store?.asaas_api_key

            let asaasPaymentId = null
            let invoiceUrl = null

            // 3. Process Payment Direct to Store (if Online)
            if (payment_method.startsWith('online')) {
                if (!storeApiKey) {
                    console.warn(`Store ${storeId} has no Asaas API Key. Payment is pending manual arrangement.`)
                } else {
                    const baseUrl = 'https://sandbox.asaas.com/api/v3' // Default to Sandbox
                    try {
                        // 3.1 Get/Create Customer logic (unchanged)
                        // ... (omitting lengthy asaas logic for brevity in prompt, effectively same as before just keeping context)
                        // Actually I need to keep the asaas logic intact.
                        // I will copy the asaas logic from the original file content provided in context or just rewrite the DB parts surrounding it?
                        // The tool replaces a block. I must provide the full block content.

                        // RE-IMPLEMENTING ASAAS LOGIC BLOCK
                        const customerRes = await fetch(`${baseUrl}/customers?email=${customer.email}`, {
                            headers: { 'access_token': storeApiKey }
                        })
                        const customerData = await customerRes.json()
                        let asaasCustomerId = customerData.data && customerData.data.length > 0 ? customerData.data[0].id : null

                        if (!asaasCustomerId) {
                            const createCustRes = await fetch(`${baseUrl}/customers`, {
                                method: 'POST',
                                headers: {
                                    'Content-Type': 'application/json',
                                    'access_token': storeApiKey
                                },
                                body: JSON.stringify({
                                    name: customer.name,
                                    email: customer.email,
                                    cpfCnpj: customer.document.replace(/\D/g, ''),
                                    mobilePhone: cleanPhone(customer.phone)
                                })
                            })
                            const newCust = await createCustRes.json()
                            if (newCust.id) asaasCustomerId = newCust.id
                        }

                        if (asaasCustomerId) {
                            const billingType = payment_method === 'online_card' ? 'CREDIT_CARD' : 'PIX'
                            const dueDate = new Date()
                            dueDate.setDate(dueDate.getDate() + 2)

                            const paymentRes = await fetch(`${baseUrl}/payments`, {
                                method: 'POST',
                                headers: {
                                    'Content-Type': 'application/json',
                                    'access_token': storeApiKey
                                },
                                body: JSON.stringify({
                                    customer: asaasCustomerId,
                                    billingType: billingType,
                                    value: grandTotal,
                                    dueDate: dueDate.toISOString().split('T')[0],
                                    description: `Pedido #${orderId.substring(0, 5)} - ${store.name}`,
                                })
                            })
                            const paymentData = await paymentRes.json()

                            if (paymentData.id) {
                                asaasPaymentId = paymentData.id
                                invoiceUrl = paymentData.invoiceUrl
                                paymentLinks[storeId] = invoiceUrl
                            } else {
                                console.error(`Asaas Payment Failed for Store ${storeId}:`, paymentData)
                            }
                        }
                    } catch (e) {
                        console.error(`Asaas Error for Store ${storeId}:`, e)
                    }
                }
            }

            // 4. Save Order to DB
            const { error: orderError } = await supabase.from('orders').insert({
                id: orderId,
                store_id: storeId,
                customer_name: customer.name,
                customer_email: customerEmail,
                customer_phone: cleanPhone(customer.phone),
                customer_document: customer.document || '',
                address_street: customer.street,
                address_number: customer.number,
                address_complement: customer.complement || '',
                address_neighborhood: customer.neighborhood,
                address_city: customer.city,
                address_state: customer.state,
                address_zipcode: customer.zipcode,
                items_total: itemsTotal,
                shipping_cost: storeShipping.price || 0,
                grand_total: grandTotal,
                payment_method,
                payment_status: invoiceUrl ? 'pending_payment' : 'pending_action',
                delivery_method: storeShipping.service_name || 'standard',
                delivery_status: 'pending',
                shipping_service_id: storeShipping.service_id ? String(storeShipping.service_id) : null,
                transaction_id: asaasPaymentId,
                payment_link: invoiceUrl,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            });

            if (orderError) {
                console.error('Error creating order:', orderError);
                // Continue to next store? or Fail? 
                // Let's continue but log error.
                continue;
            }

            // Bulk Insert Items
            const orderItemsData = storeItems.map((item: any) => ({
                id: uuidv4(),
                order_id: orderId,
                product_id: item.product_id,
                product_title: item.title,
                quantity: item.quantity,
                unit_price: item.price,
                total_price: item.price * item.quantity
            }));

            const { error: itemsError } = await supabase.from('order_items').insert(orderItemsData);

            if (itemsError) {
                console.error('Error creating order items:', itemsError);
            }

            createdOrderIds.push(orderId)
        }

        return NextResponse.json({
            success: true,
            orderIds: createdOrderIds,
            // If only 1 order and has link, we could redirect directly. 
            // But for Multi-vendor support, we always return success and let page handle list of links.
            paymentLinks: paymentLinks,
            message: 'Orders processados'
        })

    } catch (error) {
        console.error('Checkout error:', error)
        return NextResponse.json({ error: 'Failed to process checkout' }, { status: 500 })
    }
}
