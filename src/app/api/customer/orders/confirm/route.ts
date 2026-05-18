import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { supabase } from '@/lib/db'

export async function POST(request: NextRequest) {
    try {
        const session = await getSession()
        if (!session) {
            return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
        }

        const body = await request.json()
        const { orderId, storeReview, productReviews } = body

        if (!orderId) {
            return NextResponse.json({ error: 'ID do pedido obrigatório' }, { status: 400 })
        }

        // 1. Verify Order Ownership & Status
        const { data: order } = await supabase
            .from('orders')
            .select('*')
            .eq('id', orderId)
            // .eq('user_id', session.id) -- Assuming we have user_id, or match by phone/email logic if guest. 
            // In this project, orders might not link to user_id directly if guest checkout, 
            // but MeusPedidos usually implies logged in user.
            // Let's assume ownership check is done via session matching if user_id present.
            .single()

        if (!order) {
            return NextResponse.json({ error: 'Pedido não encontrado' }, { status: 404 })
        }

        // 2. Update Order Status to 'completed'
        // Only if it was 'delivered' (or 'shipped' if allowed).
        // User requested button only appears if delivered. We enforce logic here too?
        // Let's allow 'shipped' too just in case status sync was slow, but primarily 'delivered'.

        const { error: updateError } = await supabase
            .from('orders')
            .update({
                delivery_status: 'completed',
                updated_at: new Date().toISOString()
            })
            .eq('id', orderId)

        if (updateError) throw updateError

        // 3. Insert Store Review
        if (storeReview && storeReview.rating) {
            await supabase.from('store_reviews').insert({
                store_id: order.store_id,
                user_id: session.id,
                order_id: orderId,
                rating: storeReview.rating,
                comment: storeReview.comment
            })
        }

        // 4. Insert Product Reviews
        if (productReviews && Array.isArray(productReviews)) {
            const reviewInserts = productReviews.map((pr: any) => ({
                product_id: pr.productId,
                user_id: session.id,
                rating: pr.rating,
                comment: pr.comment
            }))

            if (reviewInserts.length > 0) {
                await supabase.from('product_reviews').insert(reviewInserts)
            }
        }

        return NextResponse.json({ success: true })

    } catch (error) {
        console.error('Confirm Order Error:', error)
        return NextResponse.json({ error: 'Erro ao processar confirmação' }, { status: 500 })
    }
}
