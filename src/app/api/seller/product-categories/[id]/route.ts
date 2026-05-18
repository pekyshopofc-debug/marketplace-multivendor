import { NextResponse } from 'next/server'
import { supabase } from '@/lib/db'
import { getSession } from '@/lib/auth'

// GET - Buscar categoria específica
export async function GET(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const { data: category } = await supabase
            .from('product_categories')
            .select('*')
            .eq('id', params.id)
            .single();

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

        const body = await request.json()
        const { name, description, icon } = body

        if (!name) {
            return NextResponse.json({ error: 'Nome é obrigatório' }, { status: 400 })
        }

        const slug = name.toLowerCase()
            .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '')

        const { data: category, error } = await supabase
            .from('product_categories')
            .update({
                name,
                slug,
                description: description || null,
                icon: icon || null,
                updated_at: new Date().toISOString()
            })
            .eq('id', params.id)
            .select()
            .single();

        if (error) throw error;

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

        // Verificar se há produtos usando esta categoria
        const { count, error: countError } = await supabase
            .from('products')
            .select('*', { count: 'exact', head: true })
            .eq('category_id', params.id);

        if (countError) throw countError;

        if (count && count > 0) {
            return NextResponse.json({
                error: `Não é possível excluir. ${count} produto(s) estão usando esta categoria.`
            }, { status: 400 })
        }

        const { error } = await supabase
            .from('product_categories')
            .delete()
            .eq('id', params.id);

        if (error) throw error;

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error('Error deleting category:', error)
        return NextResponse.json({ error: 'Erro ao excluir categoria' }, { status: 500 })
    }
}
