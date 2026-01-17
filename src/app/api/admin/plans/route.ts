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
        const plans = db.prepare(`
            SELECT * FROM plans 
            ORDER BY display_order ASC, monthly_price ASC
        `).all()
        db.close()

        return NextResponse.json(plans)
    } catch (error: any) {
        console.error('Error fetching plans:', error)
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
        const {
            name, description, product_limit, image_per_product_limit,
            monthly_price, quarterly_price, semiannual_price, annual_price,
            quarterly_discount, semiannual_discount, annual_discount,
            has_featured_products, has_priority_support, is_active
        } = body

        const db = new Database(dbPath)
        const id = crypto.randomUUID()
        const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '')

        db.prepare(`
            INSERT INTO plans (
                id, name, slug, description, product_limit, image_per_product_limit,
                monthly_price, quarterly_price, semiannual_price, annual_price,
                quarterly_discount, semiannual_discount, annual_discount,
                has_featured_products, has_priority_support, is_active
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
            id, name, slug, description, product_limit, image_per_product_limit,
            monthly_price, quarterly_price, semiannual_price, annual_price,
            quarterly_discount, semiannual_discount, annual_discount,
            has_featured_products ? 1 : 0, has_priority_support ? 1 : 0, is_active ? 1 : 0
        )

        db.close()

        return NextResponse.json({ success: true, id })
    } catch (error: any) {
        console.error('Error creating plan:', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}
