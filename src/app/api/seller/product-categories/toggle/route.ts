
import { NextResponse } from 'next/server'
import { supabase } from '@/lib/db'
import { getSession } from '@/lib/auth'

export async function POST(request: Request) {
    try {
        const session = await getSession()
        if (!session || session.role !== 'seller') {
            return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
        }

        const body = await request.json()
        const { categoryId, enabled } = body

        if (!categoryId) {
            return NextResponse.json({ error: 'ID da categoria obrigatório' }, { status: 400 })
        }

        // Buscar a loja do vendedor
        const { data: store } = await supabase
            .from('stores')
            .select('id')
            .eq('owner_id', session.id)
            .single();

        if (!store) {
            return NextResponse.json({ error: 'Loja não encontrada' }, { status: 404 })
        }

        if (enabled) {
            // Upsert to ensure it exists and is active
            const { error } = await supabase
                .from('store_categories')
                .upsert({
                    store_id: store.id,
                    category_id: categoryId,
                    is_active: true
                }, { onConflict: 'store_id,category_id' })

            if (error) throw error
        } else {
            // We can strictly delete it, or set is_active = false.
            // For now, let's delete to keep table clean, or set false if history matters. 
            // The prompt implied toggle, let's just delete for "disabled".
            // Actually, best practice often is soft delete or flag. 
            // The table has is_active default true. Let's delete for simplicity of "not selected".
            // But wait, if we delete, we lose any custom order if we ever implemented it.
            // Let's stick to deleting for now as per plan "Se enabled=false: DELETE".

            const { error } = await supabase
                .from('store_categories')
                .delete()
                .match({ store_id: store.id, category_id: categoryId })

            if (error) throw error
        }

        return NextResponse.json({ success: true })

    } catch (error: any) {
        console.error('Error toggling category:', error)
        return NextResponse.json({ error: 'Erro ao atualizar categoria' }, { status: 500 })
    }
}
