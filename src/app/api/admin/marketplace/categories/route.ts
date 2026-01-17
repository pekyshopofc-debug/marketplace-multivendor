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
        const categories = db.prepare('SELECT * FROM categories ORDER BY display_order ASC').all()

        // Count products
        const productsCount = db.prepare('SELECT category_id, COUNT(*) as count FROM products GROUP BY category_id').all()

        const categoriesWithCount = categories.map((cat: any) => ({
            ...cat,
            count: (productsCount.find((p: any) => p.category_id === cat.id) as any)?.count || 0
        }))

        return NextResponse.json(categoriesWithCount)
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
        const { id, name, slug, description, icon, color, display_order, type } = body
        const { v4: uuidv4 } = require('uuid')

        const db = new Database(dbPath)

        // Generate slug from name if not provided
        const finalSlug = slug || name.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '')

        if (id) {
            db.prepare(`
                UPDATE categories 
                SET name = ?, slug = ?, description = ?, icon = ?, color = ?, display_order = ?, type = ?, updated_at = CURRENT_TIMESTAMP
                WHERE id = ?
             `).run(name, finalSlug, description, icon, color, display_order, type, id)
        } else {
            const newId = uuidv4()
            db.prepare(`
                INSERT INTO categories (id, name, slug, description, icon, color, display_order, type) 
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
             `).run(newId, name, finalSlug, description, icon, color, display_order, type)
        }

        return NextResponse.json({ success: true })
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}

export async function DELETE(request: NextRequest) {
    try {
        const session = await getSession()
        if (!session || session.role !== 'admin') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const body = await request.json()
        const { id } = body
        if (!id) return NextResponse.json({ error: 'Category id required' }, { status: 400 })

        const db = new Database(dbPath)

        // Set category_id to NULL for products that used this category
        db.prepare('UPDATE products SET category_id = NULL WHERE category_id = ?').run(id)

        db.prepare('DELETE FROM categories WHERE id = ?').run(id)

        return NextResponse.json({ success: true })
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}
