import { NextResponse } from 'next/server'
import getDb from '@/lib/db'
import { getSession } from '@/lib/auth'
import { v4 as uuidv4 } from 'uuid'

// GET - Buscar configurações da Live Shop
export async function GET() {
    try {
        const session = await getSession()
        if (!session || !['seller', 'admin'].includes(session.role)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const db = getDb()

        // Buscar loja do usuário
        const store = db.prepare('SELECT id, slug FROM stores WHERE owner_id = ?').get(session.id) as any
        if (!store) {
            return NextResponse.json({ error: 'Store not found' }, { status: 404 })
        }

        // Buscar configurações
        let settings = db.prepare('SELECT * FROM live_shop_settings WHERE store_id = ?').get(store.id) as any

        // Se não existir, criar configuração padrão
        if (!settings) {
            const id = uuidv4()
            db.prepare(`
                INSERT INTO live_shop_settings (id, store_id, is_active, fake_viewers_min, fake_viewers_max)
                VALUES (?, ?, 0, 50, 500)
            `).run(id, store.id)
            settings = db.prepare('SELECT * FROM live_shop_settings WHERE id = ?').get(id)
        }

        // Buscar produtos da live shop
        const products = db.prepare(`
            SELECT id, title, price, image_url, is_live_shop
            FROM products 
            WHERE store_id = ? AND is_live_shop = 1 AND status = 'published'
            ORDER BY created_at DESC
        `).all(store.id)

        // Buscar mensagens automáticas
        const messages = db.prepare(`
            SELECT * FROM live_shop_messages 
            WHERE store_id = ? 
            ORDER BY display_order ASC
        `).all(store.id)

        return NextResponse.json({
            settings,
            products,
            messages,
            storeSlug: store.slug
        })
    } catch (error) {
        console.error('Error fetching live shop settings:', error)
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}

// POST - Salvar configurações da Live Shop
export async function POST(request: Request) {
    try {
        const session = await getSession()
        if (!session || !['seller', 'admin'].includes(session.role)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const db = getDb()
        const body = await request.json()

        // Buscar loja do usuário
        const store = db.prepare('SELECT id FROM stores WHERE owner_id = ?').get(session.id) as any
        if (!store) {
            return NextResponse.json({ error: 'Store not found' }, { status: 404 })
        }

        const {
            is_active,
            youtube_url,
            pix_discount,
            notification_sound_url,
            fake_viewers_min,
            fake_viewers_max
        } = body

        // Verificar se já existe configuração
        const existing = db.prepare('SELECT id FROM live_shop_settings WHERE store_id = ?').get(store.id) as any

        if (existing) {
            db.prepare(`
                UPDATE live_shop_settings SET
                    is_active = ?,
                    youtube_url = ?,
                    pix_discount = ?,
                    notification_sound_url = ?,
                    fake_viewers_min = ?,
                    fake_viewers_max = ?,
                    updated_at = CURRENT_TIMESTAMP
                WHERE store_id = ?
            `).run(
                is_active ? 1 : 0,
                youtube_url || null,
                pix_discount || 0,
                notification_sound_url || null,
                fake_viewers_min || 50,
                fake_viewers_max || 500,
                store.id
            )
        } else {
            const id = uuidv4()
            db.prepare(`
                INSERT INTO live_shop_settings (id, store_id, is_active, youtube_url, pix_discount, notification_sound_url, fake_viewers_min, fake_viewers_max)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            `).run(
                id,
                store.id,
                is_active ? 1 : 0,
                youtube_url || null,
                pix_discount || 0,
                notification_sound_url || null,
                fake_viewers_min || 50,
                fake_viewers_max || 500
            )
        }

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error('Error saving live shop settings:', error)
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}
