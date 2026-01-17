import { NextResponse } from 'next/server'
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
        const stores = db.prepare(`
            SELECT 
                s.*,
                u.full_name as owner_name,
                u.email as owner_email,
                u.phone,
                p.name as plan_name,
                sub.current_period_end as plan_expires
            FROM stores s
            LEFT JOIN users u ON s.owner_id = u.id
            LEFT JOIN subscriptions sub ON s.id = sub.store_id AND sub.status IN ('active', 'trial')
            LEFT JOIN plans p ON sub.plan_id = p.id
            ORDER BY s.created_at DESC
        `).all()

        return NextResponse.json(stores)
    } catch (error: any) {
        console.error('Error fetching stores:', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}
