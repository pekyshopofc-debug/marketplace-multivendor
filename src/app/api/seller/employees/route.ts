import { NextRequest, NextResponse } from 'next/server'
import getDb from '@/lib/db'
import { getSession } from '@/lib/auth'
import { v4 as uuidv4 } from 'uuid'

export async function GET() {
    const session = await getSession()
    if (!session || !['seller', 'admin'].includes(session.role)) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const db = getDb()
    try {
        const store = db.prepare('SELECT id FROM stores WHERE owner_id = ?').get(session.id) as any
        if (!store) return NextResponse.json({ error: 'Store not found' }, { status: 404 })

        const rows = db.prepare('SELECT * FROM store_employees WHERE store_id = ? ORDER BY created_at DESC').all(store.id)
        return NextResponse.json(rows)
    } catch (error: any) {
        console.error('fetch employees error', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}

export async function POST(request: NextRequest) {
    const session = await getSession()
    if (!session || !['seller', 'admin'].includes(session.role)) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const db = getDb()
    const body = await request.json()
    const { id, name, email, role } = body

    try {
        const store = db.prepare('SELECT id FROM stores WHERE owner_id = ?').get(session.id) as any
        if (!store) return NextResponse.json({ error: 'Store not found' }, { status: 404 })

        if (id) {
            db.prepare('UPDATE store_employees SET name = ?, email = ?, role = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND store_id = ?').run(name, email, role || 'staff', id, store.id)
        } else {
            const newId = uuidv4()
            db.prepare('INSERT INTO store_employees (id, store_id, name, email, role) VALUES (?, ?, ?, ?, ?)').run(newId, store.id, name, email, role || 'staff')
        }

        return NextResponse.json({ success: true })
    } catch (error: any) {
        console.error('save employee error', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}

export async function DELETE(request: NextRequest) {
    const session = await getSession()
    if (!session || !['seller', 'admin'].includes(session.role)) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const db = getDb()
    try {
        const body = await request.json()
        const { id } = body
        if (!id) return NextResponse.json({ error: 'Employee id required' }, { status: 400 })

        const store = db.prepare('SELECT id FROM stores WHERE owner_id = ?').get(session.id) as any
        if (!store) return NextResponse.json({ error: 'Store not found' }, { status: 404 })

        db.prepare('DELETE FROM store_employees WHERE id = ? AND store_id = ?').run(id, store.id)
        return NextResponse.json({ success: true })
    } catch (error: any) {
        console.error('delete employee error', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}
