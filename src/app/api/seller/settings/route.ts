import { NextResponse } from 'next/server'
import getDb from '@/lib/db'
import { getSession } from '@/lib/auth'
import { v4 as uuidv4 } from 'uuid'

// GET - Fetch store settings
export async function GET() {
    try {
        const session = await getSession()
        if (!session || !['seller', 'admin'].includes(session.role)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const db = getDb()
        const store = db.prepare('SELECT * FROM stores WHERE owner_id = ?').get(session.id) as any

        if (!store) {
            return NextResponse.json({ error: 'Store not found' }, { status: 404 })
        }

        // Fetch hours
        const hours = db.prepare('SELECT * FROM store_hours WHERE store_id = ? ORDER BY day_of_week').all(store.id)

        // Initialize default hours if none exist
        if (hours.length === 0) {
            const defaultHours = []
            for (let i = 0; i < 7; i++) {
                const hourId = uuidv4()
                const isWeekend = i === 0 || i === 6 // 0=Sunday, 6=Saturday
                const open = isWeekend ? '09:00' : '09:00'
                const close = isWeekend ? '13:00' : '18:00'
                const closed = i === 0 // Closed on Sunday by default

                db.prepare(`
                    INSERT INTO store_hours (id, store_id, day_of_week, open_time, close_time, is_closed)
                    VALUES (?, ?, ?, ?, ?, ?)
                `).run(hourId, store.id, i, open, close, closed ? 1 : 0)

                defaultHours.push({
                    id: hourId,
                    day_of_week: i,
                    open_time: open,
                    close_time: close,
                    is_closed: closed ? 1 : 0
                })
            }
            store.hours = defaultHours
        } else {
            store.hours = hours
        }

        return NextResponse.json(store)
    } catch (error) {
        console.error('Error fetching settings:', error)
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}

// POST - Update store settings
export async function POST(request: Request) {
    try {
        const session = await getSession()
        if (!session || !['seller', 'admin'].includes(session.role)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const db = getDb()
        const body = await request.json()
        const { storeData, hoursData } = body

        // Validate store ownership
        const store = db.prepare('SELECT id FROM stores WHERE owner_id = ?').get(session.id) as any
        if (!store) {
            return NextResponse.json({ error: 'Store not found' }, { status: 404 })
        }

        // Update Store Base Data
        if (storeData) {
            const fields = []
            const values = []

            Object.keys(storeData).forEach(key => {
                // Ensure we only update allowed fields to prevent SQL injection or overwriting sensitive data
                if ([
                    'name', 'description', 'category_id', 'delivery_estimate', 'whatsapp', 'motoboy_whatsapp',
                    'pix_key', 'pix_key_type', 'pix_instructions', 'primary_color',
                    'logo_url', 'banner_url', 'marketplace_logo_url',
                    'facebook_url', 'instagram_url', 'twitter_url', 'tiktok_url', 'youtube_url',
                    'payment_pix', 'payment_link', 'payment_cash', 'payment_card', 'payment_mercadopago_active'
                ].includes(key)) {
                    fields.push(`${key} = ?`)
                    // Convert boolean to integer for SQLite
                    let value = storeData[key]
                    if (typeof value === 'boolean') value = value ? 1 : 0
                    values.push(value)
                }
            })

            if (fields.length > 0) {
                values.push(store.id)
                db.prepare(`UPDATE stores SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`).run(...values)
            }
        }

        // Update Hours
        if (hoursData && Array.isArray(hoursData)) {
            const updateHour = db.prepare(`
                UPDATE store_hours 
                SET open_time = ?, close_time = ?, is_closed = ?
                WHERE id = ? AND store_id = ?
            `)

            const tx = db.transaction(() => {
                for (const hour of hoursData) {
                    updateHour.run(
                        hour.open_time,
                        hour.close_time,
                        hour.is_closed ? 1 : 0,
                        hour.id,
                        store.id
                    )
                }
            })
            tx()
        }

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error('Error updating settings:', error)
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}
