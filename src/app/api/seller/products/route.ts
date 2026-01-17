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
        const storeRes = await db.query('SELECT id FROM stores WHERE owner_id = $1', [session.id]);
        const store = storeRes.rows[0];

        if (!store) {
            return NextResponse.json({ error: 'Store not found' }, { status: 404 });
        }

        const productsRes = await db.query(`
          SELECT p.*, c.name as category_name 
          FROM products p
          LEFT JOIN categories c ON p.category_id = c.id
          WHERE p.store_id = $1 AND p.status = 'published'
          ORDER BY p.created_at DESC
        `, [store.id]);

        return NextResponse.json(productsRes.rows);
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

    const { id, title, description, price, sku, code, barcode, category_id, stock_quantity, track_inventory, image_url } = body;

    // Fallback: use 'code' if 'barcode' is missing, or vice-versa
    const finalBarcode = barcode || code;

    try {
        // Buscar a loja do usuário logado
        const storeRes = await db.query('SELECT id FROM stores WHERE owner_id = $1', [session.id]);
        const store = storeRes.rows[0];

        if (!store) {
            return NextResponse.json({ error: 'Store not found' }, { status: 404 });
        }

        const { v4: uuidv4 } = require('uuid');

        if (id) {
            await db.query(`
                UPDATE products SET title = $1, description = $2, price = $3, sku = $4, barcode = $5, category_id = $6, stock_quantity = $7, track_inventory = $8, image_url = $9, updated_at = NOW()
                WHERE id = $10 AND store_id = $11
            `, [
                title,
                description,
                price,
                sku,
                finalBarcode,
                category_id,
                stock_quantity || 0,
                track_inventory ? 1 : 0,
                image_url || null,
                id,
                store.id
            ]);
        } else {
            const newId = uuidv4();
            await db.query(`
                INSERT INTO products (id, store_id, title, description, price, sku, barcode, category_id, stock_quantity, track_inventory, image_url, status, created_at)
                VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 'published', NOW())
            `, [
                newId,
                store.id,
                title,
                description,
                price || 0,
                sku || null,
                finalBarcode || null,
                category_id || null,
                stock_quantity || 0,
                track_inventory ? 1 : 0,
                image_url || null
            ]);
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
        const storeRes = await db.query('SELECT id FROM stores WHERE owner_id = $1', [session.id]);
        const store = storeRes.rows[0];

        if (!store) return NextResponse.json({ error: 'Store not found' }, { status: 404 });

        await db.query('DELETE FROM products WHERE id = $1 AND store_id = $2', [id, store.id]);

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error deleting product:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
