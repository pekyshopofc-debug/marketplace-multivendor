import { NextResponse } from 'next/server'
import getDb from '@/lib/db'

// GET - Public API to get live shop data for a store
export async function GET(
    request: Request,
    { params }: { params: { storeSlug: string } }
) {
    try {
        const db = getDb()
        const { storeSlug } = params

        // Buscar loja pelo slug
        const store = db.prepare(`
            SELECT id, name, slug, logo_url 
            FROM stores 
            WHERE slug = ? AND status = 'active'
        `).get(storeSlug) as any

        if (!store) {
            return NextResponse.json({ error: 'Store not found' }, { status: 404 })
        }

        // Buscar configurações da live shop
        const settings = db.prepare(`
            SELECT * FROM live_shop_settings 
            WHERE store_id = ? AND is_active = 1
        `).get(store.id) as any

        if (!settings) {
            return NextResponse.json({ error: 'Live shop not active' }, { status: 404 })
        }

        // Buscar produtos da live shop
        const products = db.prepare(`
            SELECT id, title, price, image_url, compare_at_price
            FROM products 
            WHERE store_id = ? AND is_live_shop = 1 AND status = 'published'
            ORDER BY created_at DESC
        `).all(store.id)

        // Gerar número fake de espectadores
        const viewerCount = Math.floor(
            Math.random() * (settings.fake_viewers_max - settings.fake_viewers_min + 1) +
            settings.fake_viewers_min
        )

        return NextResponse.json({
            store: {
                name: store.name,
                slug: store.slug,
                logo: store.logo_url
            },
            settings: {
                youtube_url: settings.youtube_url,
                pix_discount: settings.pix_discount,
                notification_sound_url: settings.notification_sound_url
            },
            products,
            viewerCount
        })
    } catch (error) {
        console.error('Error fetching public live shop:', error)
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}
