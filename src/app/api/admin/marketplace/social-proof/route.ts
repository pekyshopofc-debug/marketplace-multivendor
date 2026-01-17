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
        const items = db.prepare('SELECT * FROM social_proof ORDER BY display_order ASC').all()

        return NextResponse.json(items)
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
        const { id, author_name, author_role, content, rating, active, avatar } = body
        const { v4: uuidv4 } = require('uuid')

        const db = new Database(dbPath)

        if (id) {
            db.prepare(`
                UPDATE social_proof 
                SET author_name = ?, author_role = ?, content = ?, rating = ?, author_avatar = ?, is_active = ?, updated_at = CURRENT_TIMESTAMP 
                WHERE id = ?
            `).run(author_name, author_role, content, rating, avatar, active ? 1 : 0, id)
        } else {
            const newId = uuidv4()
            db.prepare(`
                INSERT INTO social_proof (id, author_name, author_role, content, rating, author_avatar, is_active) 
                VALUES (?, ?, ?, ?, ?, ?, ?)
            `).run(newId, author_name, author_role, content, rating, avatar, active ? 1 : 0)
        }

        return NextResponse.json({ success: true })
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}
