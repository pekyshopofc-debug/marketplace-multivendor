import { NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import Database from 'better-sqlite3'
import path from 'path'

const dbPath = path.join(process.cwd(), 'database', 'marketplace.db')

export async function PUT(
    request: Request,
    { params }: { params: { id: string } }
) {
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
        const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '')

        db.prepare(`
            UPDATE plans SET
                name = ?, slug = ?, description = ?, product_limit = ?, image_per_product_limit = ?,
                monthly_price = ?, quarterly_price = ?, semiannual_price = ?, annual_price = ?,
                quarterly_discount = ?, semiannual_discount = ?, annual_discount = ?,
                has_featured_products = ?, has_priority_support = ?, is_active = ?,
                updated_at = datetime('now')
            WHERE id = ?
        `).run(
            name, slug, description, product_limit, image_per_product_limit,
            monthly_price, quarterly_price, semiannual_price, annual_price,
            quarterly_discount, semiannual_discount, annual_discount,
            has_featured_products ? 1 : 0, has_priority_support ? 1 : 0, is_active ? 1 : 0,
            params.id
        )

        db.close()

        return NextResponse.json({ success: true })
    } catch (error: any) {
        console.error('Error updating plan:', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}

export async function DELETE(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const session = await getSession()
        if (!session || session.role !== 'admin') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const db = new Database(dbPath)

        // Verificar se há assinaturas ativas usando este plano
        const activeSubs = db.prepare('SELECT COUNT(*) as count FROM subscriptions WHERE plan_id = ? AND status IN ("active", "trial")').get(params.id) as { count: number }

        if (activeSubs.count > 0) {
            db.close()
            return NextResponse.json(
                { error: 'Não é possível excluir um plano que possui assinaturas ativas. Arquive-o em vez disso.' },
                { status: 400 }
            )
        }

        db.prepare('DELETE FROM plans WHERE id = ?').run(params.id)
        db.close()

        return NextResponse.json({ success: true })
    } catch (error: any) {
        console.error('Error deleting plan:', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}
