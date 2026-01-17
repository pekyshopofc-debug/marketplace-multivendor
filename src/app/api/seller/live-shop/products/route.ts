import { NextResponse } from 'next/server'
import getDb from '@/lib/db'
import { getSession } from '@/lib/auth'

// POST - Toggle product live shop status
export async function POST(request: Request) {
    try {
        const session = await getSession()
        if (!session || !['seller', 'admin'].includes(session.role)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const db = getDb()
        const { productId, isLiveShop } = await request.json()

        if (!productId) {
            return NextResponse.json({ error: 'Product ID required' }, { status: 400 })
        }

        // Buscar loja do usuário
        const store = db.prepare('SELECT id FROM stores WHERE owner_id = ?').get(session.id) as any
        if (!store) {
            return NextResponse.json({ error: 'Store not found' }, { status: 404 })
        }

        // Atualizar produto (verificar se pertence à loja)
        const result = db.prepare(`
            UPDATE products 
            SET is_live_shop = ?, updated_at = CURRENT_TIMESTAMP
            WHERE id = ? AND store_id = ?
        `).run(isLiveShop ? 1 : 0, productId, store.id)

        if (result.changes === 0) {
            return NextResponse.json({ error: 'Product not found' }, { status: 404 })
        }

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error('Error updating product live shop status:', error)
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}
