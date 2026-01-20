import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { supabase } from '@/lib/db';

// GET - Listar pedidos da loja do vendedor
export async function GET(request: NextRequest) {
    try {
        const session = await getSession();

        if (!session || session.role !== 'seller') {
            return NextResponse.json(
                { error: 'Não autorizado' },
                { status: 401 }
            );
        }

        // Buscar a loja do vendedor
        const { data: store, error: storeError } = await supabase
            .from('stores')
            .select('id')
            .eq('owner_id', session.id)
            .single();

        console.log('[Seller Orders] User ID:', session.id);
        console.log('[Seller Orders] Store found:', store?.id || 'NONE');
        console.log('[Seller Orders] Store error:', storeError?.message || 'none');

        if (!store) {
            return NextResponse.json(
                { error: 'Loja não encontrada' },
                { status: 404 }
            );
        }

        // Buscar pedidos da loja
        const { data: orders, error } = await supabase
            .from('orders')
            .select(`
                id,
                created_at,
                updated_at,
                customer_name,
                customer_phone,
                customer_email,
                grand_total,
                items_total,
                shipping_cost,
                payment_method,
                payment_status,
                delivery_status,
                address_street,
                address_number,
                address_complement,
                address_neighborhood,
                address_city,
                address_state,
                address_zipcode
            `)
            .eq('store_id', store.id)
            .order('created_at', { ascending: false });

        if (error) {
            console.error('Error fetching seller orders:', error);
            return NextResponse.json(
                { error: 'Erro ao buscar pedidos' },
                { status: 500 }
            );
        }

        // Buscar itens para cada pedido
        const ordersWithItems = await Promise.all(
            (orders || []).map(async (order: any) => {
                const { data: items } = await supabase
                    .from('order_items')
                    .select('id, product_title, quantity, unit_price, total_price')
                    .eq('order_id', order.id);

                return {
                    ...order,
                    items: items || [],
                    items_count: items?.length || 0
                };
            })
        );

        return NextResponse.json({ orders: ordersWithItems });
    } catch (error) {
        console.error('Error in seller orders:', error);
        return NextResponse.json(
            { error: 'Erro interno do servidor' },
            { status: 500 }
        );
    }
}

// PATCH - Vendedor atualiza status do pedido
export async function PATCH(request: NextRequest) {
    try {
        const session = await getSession();

        if (!session || session.role !== 'seller') {
            return NextResponse.json(
                { error: 'Não autorizado' },
                { status: 401 }
            );
        }

        const body = await request.json();
        const { orderId, delivery_status } = body;

        if (!orderId || !delivery_status) {
            return NextResponse.json(
                { error: 'ID do pedido e status são obrigatórios' },
                { status: 400 }
            );
        }

        // Validar status permitidos
        const validStatuses = ['pending', 'processing', 'shipped', 'delivered', 'completed', 'cancelled'];
        if (!validStatuses.includes(delivery_status)) {
            return NextResponse.json(
                { error: 'Status inválido' },
                { status: 400 }
            );
        }

        // Buscar a loja do vendedor
        const { data: store } = await supabase
            .from('stores')
            .select('id')
            .eq('owner_id', session.id)
            .single();

        if (!store) {
            return NextResponse.json(
                { error: 'Loja não encontrada' },
                { status: 404 }
            );
        }

        // Verificar se o pedido pertence à loja do vendedor
        const { data: order, error: fetchError } = await supabase
            .from('orders')
            .select('id, store_id')
            .eq('id', orderId)
            .eq('store_id', store.id)
            .single();

        if (fetchError || !order) {
            return NextResponse.json(
                { error: 'Pedido não encontrado' },
                { status: 404 }
            );
        }

        // Atualizar status
        const { error: updateError } = await supabase
            .from('orders')
            .update({
                delivery_status,
                updated_at: new Date().toISOString()
            })
            .eq('id', orderId);

        if (updateError) {
            console.error('Error updating order:', updateError);
            return NextResponse.json(
                { error: 'Erro ao atualizar pedido' },
                { status: 500 }
            );
        }

        return NextResponse.json({
            success: true,
            message: `Status atualizado para ${delivery_status}`
        });
    } catch (error) {
        console.error('Error in seller orders PATCH:', error);
        return NextResponse.json(
            { error: 'Erro interno do servidor' },
            { status: 500 }
        );
    }
}
