import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import Database from 'better-sqlite3'
import path from 'path'

const dbPath = path.join(process.cwd(), 'database', 'marketplace.db')

export async function GET() {
    try {
        const session = await getSession()
        if (!session || session.role !== 'admin') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const db = new Database(dbPath)
        const banners = db.prepare('SELECT * FROM marketplace_banners ORDER BY display_order ASC').all()

        return NextResponse.json(banners)
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}

export async function POST(request: NextRequest) {
    try {
        const session = await getSession()
        if (!session || session.role !== 'admin') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const body = await request.json()
        const { id, title, image_url, link_url, is_active, active, media_type, width, height, position, display_order, duration } = body
        const { v4: uuidv4 } = require('uuid')

        // Handle both active and is_active to be safe from frontend
        const isActive = is_active !== undefined ? is_active : active

        const db = new Database(dbPath)

        if (id) {
            db.prepare(`
                UPDATE marketplace_banners 
                SET title = ?, image_url = ?, link_url = ?, is_active = ?, media_type = ?, width = ?, height = ?, position = ?, display_order = ?, duration = ?, updated_at = CURRENT_TIMESTAMP 
                WHERE id = ?
            `).run(title, image_url, link_url, is_active ? 1 : 0, media_type, width, height, position, display_order, duration, id)
        } else {
            const newId = uuidv4()
            db.prepare(`
                INSERT INTO marketplace_banners (id, title, image_url, link_url, is_active, media_type, width, height, position, display_order, duration) 
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `).run(newId, title, image_url, link_url, is_active ? 1 : 0, media_type, width, height, position, display_order, duration)
        }

        return NextResponse.json({ success: true })
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}

