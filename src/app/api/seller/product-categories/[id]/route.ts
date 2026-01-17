import { NextResponse } from 'next/server'
import getDb from '@/lib/db'
import { getSession } from '@/lib/auth'

// GET - Buscar categoria específica
export async function GET(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const db = getDb()
        const category = db.prepare('SELECT * FROM product_categories WHERE id = ?').get(params.id)

        if (!category) {
            return NextResponse.json({ error: 'Categoria não encontrada' }, { status: 404 })
        }

        return NextResponse.json(category)
    } catch (error) {
        console.error('Error fetching category:', error)
        return NextResponse.json({ error: 'Erro ao buscar categoria' }, { status: 500 })
    }
}

// PUT - Atualizar categoria
export async function PUT(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const session = await getSession()
        if (!session) {
            return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
        }

        const db = getDb()
        const body = await request.json()
        const { name, description, icon } = body

        if (!name) {
            return NextResponse.json({ error: 'Nome é obrigatório' }, { status: 400 })
        }

        const slug = name.toLowerCase()
            .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '')

        db.prepare(`
            UPDATE product_categories 
            SET name = ?, slug = ?, description = ?, icon = ?, updated_at = datetime('now')
            WHERE id = ?
        `).run(name, slug, description || null, icon || null, params.id)

        const category = db.prepare('SELECT * FROM product_categories WHERE id = ?').get(params.id)

        return NextResponse.json(category)
    } catch (error) {
        console.error('Error updating category:', error)
        return NextResponse.json({ error: 'Erro ao atualizar categoria' }, { status: 500 })
    }
}

// DELETE - Excluir categoria
export async function DELETE(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const session = await getSession()
        if (!session) {
            return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
        }

        const db = getDb()

        // Verificar se há produtos usando esta categoria
        const productsCount = db.prepare(`
            SELECT COUNT(*) as count FROM products WHERE category_id = ?
        `).get(params.id) as { count: number }

        if (productsCount.count > 0) {
            return NextResponse.json({
                error: `Não é possível excluir. ${productsCount.count} produto(s) estão usando esta categoria.`
            }, { status: 400 })
        }

        db.prepare('DELETE FROM product_categories WHERE id = ?').run(params.id)

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error('Error deleting category:', error)
        return NextResponse.json({ error: 'Erro ao excluir categoria' }, { status: 500 })
    }
}
