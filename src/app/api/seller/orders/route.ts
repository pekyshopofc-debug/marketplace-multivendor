import { NextResponse } from 'next/server';
import { supabase } from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function POST(request: Request) {
    const session = await getSession();

    if (!session || !['seller', 'admin'].includes(session.role)) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();

    const { customer_id, items, total_amount, discount_amount, payment_method } = body;

    try {
        // Buscar a loja do usuário logado
        const { data: store } = await supabase
            .from('stores')
            .select('id')
            .eq('owner_id', session.id)
            .single();

        if (!store) {
            return NextResponse.json({ error: 'Store not found' }, { status: 404 });
        }

        // 1. Inserir o pedido
        const { data: order, error: orderError } = await supabase
            .from('orders')
            .insert({
                store_id: store.id,
                customer_id,
                total_amount,
                discount_amount,
                payment_method,
                status: 'completed',
                type: 'pos'
            })
            .select()
            .single();

        if (orderError) throw orderError;
        const orderId = order.id;

        // 2. Inserir os itens e atualizar estoque
        // Bulk insert items
        const orderItems = items.map((item: any) => ({
            order_id: orderId,
            product_id: item.product_id,
            quantity: item.quantity,
            unit_price: item.unit_price,
            total_price: item.total_price
        }));

        const { error: itemsError } = await supabase
            .from('order_items')
            .insert(orderItems);

        if (itemsError) throw itemsError;

        // Update stock/sales for each matching product
        // Ideally we use RPC, but loop is feasible for small item count
        for (const item of items) {
            // We need to fetch current stock to decrement safely if we care about concurrency, 
            // but Supabase doesn't have `update set stock = stock - 1` easily without RPC.
            // We will assume "last write wins" or just fetch-update for MVP.
            // Or better: create a simple RPC eventually. 
            // For now: fetch, calc, update.

            const { data: product } = await supabase
                .from('products')
                .select('stock_quantity, sales, track_inventory')
                .eq('id', item.product_id)
                .single();

            if (product && product.track_inventory) {
                const newStock = (product.stock_quantity || 0) - item.quantity;
                const newSales = (product.sales || 0) + item.quantity;

                await supabase
                    .from('products')
                    .update({ stock_quantity: newStock, sales: newSales })
                    .eq('id', item.product_id);
            } else if (product) {
                // Update sales only
                const newSales = (product.sales || 0) + item.quantity;
                await supabase.from('products').update({ sales: newSales }).eq('id', item.product_id);
            }
        }

        // 3. Atualizar total de vendas da loja (RPC 'increment_store_sales' would be best)
        // Fetch-update for MVP
        const { data: currentStore } = await supabase.from('stores').select('total_sales').eq('id', store.id).single();
        if (currentStore) {
            await supabase
                .from('stores')
                .update({ total_sales: (currentStore.total_sales || 0) + 1 })
                .eq('id', store.id);
        }

        return NextResponse.json({ success: true, orderId });
    } catch (error) {
        console.error('Error creating order:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
