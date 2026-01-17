import { NextResponse } from 'next/server';
import getDb from '@/lib/db';
import { getSession } from '@/lib/auth';
import { v4 as uuidv4 } from 'uuid';

export async function POST(request: Request) {
    const session = await getSession();

    if (!session || !['seller', 'admin'].includes(session.role)) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const db = getDb();
    const body = await request.json();

    const { customer_id, items, total_amount, discount_amount, payment_method } = body;

    try {
        // Buscar a loja do usuário logado
        const store = db.prepare('SELECT id FROM stores WHERE owner_id = ?').get(session.id) as { id: string } | undefined;

        if (!store) {
            return NextResponse.json({ error: 'Store not found' }, { status: 404 });
        }

        const orderId = uuidv4();

        // Iniciar Transação
        const transaction = db.transaction(() => {
            // 1. Inserir o pedido
            db.prepare(`
        INSERT INTO orders (id, store_id, customer_id, total_amount, discount_amount, payment_method, status, type)
        VALUES (?, ?, ?, ?, ?, ?, 'completed', 'pos')
      `).run(orderId, store.id, customer_id, total_amount, discount_amount, payment_method);

            // 2. Inserir os itens e atualizar estoque
            for (const item of items) {
                const itemId = uuidv4();
                db.prepare(`
          INSERT INTO order_items (id, order_id, product_id, quantity, unit_price, total_price)
          VALUES (?, ?, ?, ?, ?, ?)
        `).run(itemId, orderId, item.product_id, item.quantity, item.unit_price, item.total_price);

                // Baixa de estoque se configurado
                db.prepare(`
          UPDATE products 
          SET stock_quantity = stock_quantity - ?, sales = sales + ?
          WHERE id = ? AND track_inventory = 1
        `).run(item.quantity, item.quantity, item.product_id);
            }

            // 3. Atualizar total de vendas da loja
            db.prepare('UPDATE stores SET total_sales = total_sales + 1 WHERE id = ?').run(store.id);
        });

        transaction();

        return NextResponse.json({ success: true, orderId });
    } catch (error) {
        console.error('Error creating order:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
