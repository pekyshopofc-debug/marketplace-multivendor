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
        const query = `
            SELECT v.*, p.name as plan_name 
            FROM vouchers v
            LEFT JOIN plans p ON v.plan_id = p.id
            ORDER BY v.created_at DESC
        `
        const vouchers = db.prepare(query).all()
        db.close()

        return NextResponse.json(vouchers)
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}

export async function POST(request: Request) {
    try {
        const session = await getSession()
        if (!session || session.role !== 'admin') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const body = await request.json()
        const { code, description, plan_id, max_uses, trial_days, valid_until, is_active } = body

        if (!code || !plan_id) {
            return NextResponse.json({ error: 'Code and Plan are required' }, { status: 400 })
        }

        const db = new Database(dbPath)
        const id = crypto.randomUUID()

        // Verificar unicidade do código
        const existing = db.prepare('SELECT id FROM vouchers WHERE code = ?').get(code)
        if (existing) {
            db.close()
            return NextResponse.json({ error: 'Este código de voucher já existe.' }, { status: 400 })
        }

        db.prepare(`
            INSERT INTO vouchers (
                id, code, description, plan_id, max_uses, trial_days, 
                valid_until, is_active, created_by
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
            id,
            code.toUpperCase(),
            description,
            plan_id,
            max_uses || null,
            trial_days || 0,
            valid_until || null,
            is_active ? 1 : 0,
            session.id
        )

        db.close()

        return NextResponse.json({ success: true, id })
    } catch (error: any) {
        console.error('Error creating voucher:', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}
