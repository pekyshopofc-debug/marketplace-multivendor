import { NextResponse } from 'next/server'
import getDb from '@/lib/db'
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

        const db = getDb()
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
            const storeRes = await db.query('SELECT name, asaas_api_key FROM stores WHERE id = $1', [storeId])
            const store = storeRes.rows[0]
            const storeApiKey = store?.asaas_api_key

            let asaasPaymentId = null
            let invoiceUrl = null

            // 3. Process Payment Direct to Store (if Online)
            if (payment_method.startsWith('online')) {
                if (!storeApiKey) {
                    console.warn(`Store ${storeId} has no Asaas API Key. Payment is pending manual arrangement.`)
                } else {
                    const baseUrl = 'https://sandbox.asaas.com/api/v3' // Default to Sandbox for safety/MVP. Ideally store has 'asaas_mode' too.

                    try {
                        // 3.1 Get/Create Customer in Store's Account
                        // Since each Asaas account has its own customer database, we MUST find/create the customer in THIS store's account.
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

                        // 3.2 Create Charge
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
            await db.query(`
                INSERT INTO orders (
                    id, store_id, customer_name, customer_email, customer_phone, customer_document,
                    address_street, address_number, address_complement, address_neighborhood, address_city, address_state, address_zipcode,
                    items_total, shipping_cost, grand_total,
                    payment_method, payment_status,
                    delivery_method, delivery_status,
                    transaction_id, payment_link
                ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22)
            `, [
                orderId, storeId,
                customer.name, customer.email || '', customer.phone, customer.document || '',
                customer.street, customer.number, customer.complement || '', customer.neighborhood, customer.city, customer.state, customer.zipcode,
                itemsTotal, storeShipping.price || 0, grandTotal,
                payment_method,
                invoiceUrl ? 'pending_payment' : 'pending_action', // If no link generated (e.g. no key), manual action needed
                storeShipping.service_name || 'standard',
                'pending',
                asaasPaymentId,
                invoiceUrl
            ])

            for (const item of storeItems) {
                await db.query(`
                    INSERT INTO order_items (id, order_id, product_id, product_title, quantity, unit_price, total_price)
                    VALUES ($1, $2, $3, $4, $5, $6, $7)
                `, [uuidv4(), orderId, item.product_id, item.title, item.quantity, item.price, item.price * item.quantity])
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
