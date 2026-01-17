import { NextResponse } from 'next/server'
import getDb from '@/lib/db'
import { getSession } from '@/lib/auth'

// GET - Listar categorias de produtos (globais + da loja)
export async function GET(request: Request) {
    try {
        const db = getDb()
        const session = await getSession()

        const { searchParams } = new URL(request.url)
        const storeId = searchParams.get('store_id')

        // Buscar categorias globais (store_id IS NULL) e da loja específica se informada
        let query = `
            SELECT * FROM product_categories 
            WHERE is_active = 1 
            AND (store_id IS NULL ${storeId ? 'OR store_id = ?' : ''})
            ORDER BY display_order ASC, name ASC
        `

        const categories = storeId
            ? db.prepare(query).all(storeId)
            : db.prepare(query).all()

        return NextResponse.json(categories)
    } catch (error) {
        console.error('Error fetching product categories:', error)
        return NextResponse.json({ error: 'Erro ao buscar categorias' }, { status: 500 })
    }
}

// POST - Criar nova categoria de produto (para a loja)
export async function POST(request: Request) {
    try {
        const session = await getSession()
        if (!session) {
            return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
        }

        const db = getDb()
        const body = await request.json()
        const { name, description, icon, store_id, parent_id } = body

        if (!name) {
            return NextResponse.json({ error: 'Nome é obrigatório' }, { status: 400 })
        }

        const { v4: uuidv4 } = require('uuid')
        const id = uuidv4()
        const slug = name.toLowerCase()
            .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '')

        // Buscar próximo display_order
        const maxOrder = db.prepare(`
            SELECT MAX(display_order) as max FROM product_categories 
            WHERE store_id = ? OR store_id IS NULL
        `).get(store_id || null) as { max: number | null }

        const displayOrder = (maxOrder.max || 0) + 1

        db.prepare(`
            INSERT INTO product_categories (id, store_id, name, slug, description, icon, parent_id, display_order)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `).run(id, store_id || null, name, slug, description || null, icon || null, parent_id || null, displayOrder)

        const category = db.prepare('SELECT * FROM product_categories WHERE id = ?').get(id)

        return NextResponse.json(category, { status: 201 })
    } catch (error) {
        console.error('Error creating product category:', error)
        return NextResponse.json({ error: 'Erro ao criar categoria' }, { status: 500 })
    }
}
