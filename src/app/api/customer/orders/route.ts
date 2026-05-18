import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { supabase } from '@/lib/db';

export async function GET(request: NextRequest) {
    try {
        const session = await getSession();

        if (!session) {
            return NextResponse.json(
                { error: 'Não autenticado' },
                { status: 401 }
            );
        }

        // Buscar dados completos do usuário para pegar o telefone
        const { data: userData } = await supabase
            .from('users')
            .select('phone')
            .eq('id', session.id)
            .single();

        const userPhone = (userData?.phone || '').replace(/\D/g, '');
        console.log('Fetching orders for:', { email: session.email, phone: userPhone });


        // Buscar pedidos do cliente pelo email ou telefone
        // Build OR query parts
        const orParts: string[] = [];
        if (session.email) {
            orParts.push(`customer_email.eq.${session.email}`);
        }
        if (userPhone) {
            orParts.push(`customer_phone.eq.${userPhone}`);
        }

        const orQuery = orParts.join(',');
        console.log('[Orders API] OR Query:', orQuery);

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
                address_zipcode,
                store_id
            `)
            .or(orQuery)
            .order('created_at', { ascending: false });

        console.log('[Orders API] Found orders:', orders?.length || 0);
        console.log('[Orders API] Error:', error?.message || 'none');


        if (error) {
            console.error('Error fetching orders:', error);
            return NextResponse.json(
                { error: 'Erro ao buscar pedidos' },
                { status: 500 }
            );
        }

        // Buscar itens e info da loja para cada pedido
        const ordersWithItems = await Promise.all(
            (orders || []).map(async (order: any) => {
                const { data: items } = await supabase
                    .from('order_items')
                    .select('id, product_title, quantity, unit_price, total_price')
                    .eq('order_id', order.id);

                // Buscar info da loja separadamente
                let storeName = 'Loja';
                let storePhone = '';
                if (order.store_id) {
                    const { data: store } = await supabase
                        .from('stores')
                        .select('name, phone')
                        .eq('id', order.store_id)
                        .single();
                    if (store) {
                        storeName = store.name || 'Loja';
                        storePhone = store.phone || '';
                    }
                }

                return {
                    ...order,
                    store_name: storeName,
                    store_phone: storePhone,
                    items: items || [],
                    items_count: items?.length || 0
                };
            })
        );

        return NextResponse.json({ orders: ordersWithItems });
    } catch (error) {
        console.error('Error in customer orders:', error);
        return NextResponse.json(
            { error: 'Erro interno do servidor' },
            { status: 500 }
        );
    }
}

// PATCH - Cliente confirma entrega
export async function PATCH(request: NextRequest) {
    try {
        const session = await getSession();

        if (!session) {
            return NextResponse.json(
                { error: 'Não autenticado' },
                { status: 401 }
            );
        }

        const body = await request.json();
        const { orderId, action } = body;

        if (!orderId) {
            return NextResponse.json(
                { error: 'ID do pedido é obrigatório' },
                { status: 400 }
            );
        }

        // Verificar se o pedido pertence ao cliente
        const { data: order, error: fetchError } = await supabase
            .from('orders')
            .select('id, customer_email, delivery_status')
            .eq('id', orderId)
            .eq('customer_email', session.email)
            .single();

        if (fetchError || !order) {
            return NextResponse.json(
                { error: 'Pedido não encontrado' },
                { status: 404 }
            );
        }

        // Cliente só pode confirmar entrega se status for 'shipped' (enviado)
        if (action === 'confirm_delivery') {
            if (order.delivery_status !== 'shipped') {
                return NextResponse.json(
                    { error: 'Pedido ainda não foi enviado pela loja' },
                    { status: 400 }
                );
            }

            const { error: updateError } = await supabase
                .from('orders')
                .update({
                    delivery_status: 'delivered',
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

            return NextResponse.json({ success: true, message: 'Entrega confirmada!' });
        }

        return NextResponse.json({ error: 'Ação inválida' }, { status: 400 });
    } catch (error) {
        console.error('Error in customer orders PATCH:', error);
        return NextResponse.json(
            { error: 'Erro interno do servidor' },
            { status: 500 }
        );
    }
}
