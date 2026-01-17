import { NextResponse } from 'next/server';
import getDb from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function GET() {
    const session = await getSession();

    if (!session || !['seller', 'admin'].includes(session.role)) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const db = getDb();

    try {
        // Buscar a loja do usuário logado
        const store = db.prepare('SELECT id FROM stores WHERE owner_id = ?').get(session.id) as { id: string } | undefined;

        if (!store) {
            return NextResponse.json({ error: 'Store not found' }, { status: 404 });
        }

        const products = db.prepare(`
      SELECT p.*, c.name as category_name 
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.store_id = ? AND p.status = 'published'
      ORDER BY p.created_at DESC
    `).all(store.id);

        return NextResponse.json(products);
    } catch (error) {
        console.error('Error fetching seller products:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    const session = await getSession();

    if (!session || !['seller', 'admin'].includes(session.role)) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const db = getDb();
    const body = await request.json();

    const { id, title, description, price, sku, code, category_id, stock_quantity, track_inventory, image_url } = body;

    try {
        // Buscar a loja do usuário logado
        const store = db.prepare('SELECT id FROM stores WHERE owner_id = ?').get(session.id) as { id: string } | undefined;

        if (!store) {
            return NextResponse.json({ error: 'Store not found' }, { status: 404 });
        }

        const { v4: uuidv4 } = require('uuid');

                if (id) {
                        db.prepare(`
                UPDATE products SET title = ?, description = ?, price = ?, sku = ?, code = ?, category_id = ?, stock_quantity = ?, track_inventory = ?, image_url = ?, updated_at = CURRENT_TIMESTAMP
                WHERE id = ? AND store_id = ?
            `).run(title, description, price, sku, code, category_id, stock_quantity || 0, track_inventory ? 1 : 0, image_url || null, id, store.id);
                } else {
                        const newId = uuidv4();
                        db.prepare(`
                INSERT INTO products (id, store_id, title, description, price, sku, code, category_id, stock_quantity, track_inventory, image_url, status, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'published', CURRENT_TIMESTAMP)
            `).run(newId, store.id, title, description, price || 0, sku || null, code || null, category_id || null, stock_quantity || 0, track_inventory ? 1 : 0, image_url || null);
                }

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error saving product:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function DELETE(request: Request) {
    const session = await getSession();

    if (!session || !['seller', 'admin'].includes(session.role)) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const db = getDb();
    try {
        const body = await request.json();
        const { id } = body;

        if (!id) {
            return NextResponse.json({ error: 'Product id required' }, { status: 400 });
        }

        // Confirm store ownership
        const store = db.prepare('SELECT id FROM stores WHERE owner_id = ?').get(session.id) as { id: string } | undefined;
        if (!store) return NextResponse.json({ error: 'Store not found' }, { status: 404 });

        db.prepare('DELETE FROM products WHERE id = ? AND store_id = ?').run(id, store.id);

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error deleting product:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
