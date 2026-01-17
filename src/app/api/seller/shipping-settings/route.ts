import { NextResponse } from 'next/server'
import getDb from '@/lib/db'
import { getSession } from '@/lib/auth'
import { v4 as uuidv4 } from 'uuid'

// GET - Fetch shipping settings
export async function GET() {
    try {
        const session = await getSession()
        if (!session || !['seller', 'admin'].includes(session.role)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const db = getDb()

        // Get store
        const store = db.prepare('SELECT id FROM stores WHERE owner_id = ?').get(session.id) as { id: string }
        if (!store) {
            return NextResponse.json({ error: 'Store not found' }, { status: 404 })
        }

        // Get settings
        let settings = db.prepare('SELECT * FROM shipping_settings WHERE store_id = ?').get(store.id)

        // Create default if not exists
        if (!settings) {
            const id = uuidv4()
            db.prepare('INSERT INTO shipping_settings (id, store_id) VALUES (?, ?)').run(id, store.id)
            settings = {
                id,
                store_id: store.id,
                local_delivery_active: 0,
                local_fixed_price: 0,
                local_base_price: 0,
                local_base_km: 0,
                local_price_per_km: 0,
                free_shipping_threshold: null,
                national_delivery_active: 0,
                melhor_envio_token: null,
                melhor_envio_app_name: null,
                melhor_envio_email: null,
                melhor_envio_sandbox: 1
            }
        }

        return NextResponse.json(settings)
    } catch (error) {
        console.error('Error fetching shipping settings:', error)
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}

// POST - Update shipping settings
export async function POST(request: Request) {
    try {
        const session = await getSession()
        if (!session || !['seller', 'admin'].includes(session.role)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const db = getDb()
        const body = await request.json()

        // Get store
        const store = db.prepare('SELECT id FROM stores WHERE owner_id = ?').get(session.id) as { id: string }
        if (!store) {
            return NextResponse.json({ error: 'Store not found' }, { status: 404 })
        }

        // Update settings
        db.prepare(`
            UPDATE shipping_settings 
            SET 
                local_delivery_active = ?,
                local_fixed_price = ?,
                local_base_price = ?,
                local_base_km = ?,
                local_price_per_km = ?,
                free_shipping_threshold = ?,
                national_delivery_active = ?,
                melhor_envio_token = ?,
                melhor_envio_app_name = ?,
                melhor_envio_email = ?,
                melhor_envio_sandbox = ?,
                updated_at = CURRENT_TIMESTAMP
            WHERE store_id = ?
        `).run(
            body.local_delivery_active ? 1 : 0,
            body.local_fixed_price || 0,
            body.local_base_price || 0,
            body.local_base_km || 0,
            body.local_price_per_km || 0,
            body.free_shipping_threshold || null,
            body.national_delivery_active ? 1 : 0,
            body.melhor_envio_token || null,
            body.melhor_envio_app_name || null,
            body.melhor_envio_email || null,
            body.melhor_envio_sandbox ? 1 : 0,
            store.id
        )

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error('Error updating shipping settings:', error)
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}
