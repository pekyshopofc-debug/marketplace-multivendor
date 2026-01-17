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
        const { code, description, plan_id, max_uses, trial_days, valid_until, is_active } = body

        const db = new Database(dbPath)

        // Verificar se código duplicado (se mudou)
        const existing = db.prepare('SELECT id FROM vouchers WHERE code = ? AND id != ?').get(code, params.id)
        if (existing) {
            db.close()
            return NextResponse.json({ error: 'Este código de voucher já existe.' }, { status: 400 })
        }

        db.prepare(`
            UPDATE vouchers SET
                code = ?, description = ?, plan_id = ?, max_uses = ?, trial_days = ?,
                valid_until = ?, is_active = ?, updated_at = datetime('now')
            WHERE id = ?
        `).run(
            code.toUpperCase(),
            description,
            plan_id,
            max_uses || null,
            trial_days || 0,
            valid_until || null,
            is_active ? 1 : 0,
            params.id
        )

        db.close()

        return NextResponse.json({ success: true })
    } catch (error: any) {
        console.error('Error updating voucher:', error)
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

        // Verificar usos antes de deletar? 
        // Talvez apenas desativar se já tiver uso, mas o delete vai funcionar.
        // Se quisermos impedir delete com uso:
        const usage = db.prepare('SELECT current_uses FROM vouchers WHERE id = ?').get(params.id) as { current_uses: number }

        if (usage && usage.current_uses > 0) {
            db.close()
            return NextResponse.json({ error: 'Este voucher já foi usado e não pode ser excluído. Desative-o.' }, { status: 400 })
        }

        db.prepare('DELETE FROM vouchers WHERE id = ?').run(params.id)
        db.close()

        return NextResponse.json({ success: true })
    } catch (error: any) {
        console.error('Error deleting voucher:', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}
