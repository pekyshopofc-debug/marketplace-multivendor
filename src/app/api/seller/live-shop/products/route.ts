import { NextResponse } from 'next/server'
import { supabase } from '@/lib/db'
import { getSession } from '@/lib/auth'

// POST - Toggle product live shop status
export async function POST(request: Request) {
    try {
        const session = await getSession()
        if (!session || !['seller', 'admin'].includes(session.role)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const { productId, isLiveShop } = await request.json()

        if (!productId) {
            return NextResponse.json({ error: 'Product ID required' }, { status: 400 })
        }

        // Buscar loja do usuário
        const { data: store } = await supabase
            .from('stores')
            .select('id')
            .eq('owner_id', session.id)
            .single();

        if (!store) {
            return NextResponse.json({ error: 'Store not found' }, { status: 404 })
        }

        // Atualizar produto (verificar se pertence à loja)
        const { data, error } = await supabase
            .from('products')
            .update({
                is_live_shop: isLiveShop ? 1 : 0,
                updated_at: new Date().toISOString()
            })
            .eq('id', productId)
            .eq('store_id', store.id)
            .select();

        if (error) throw error;

        // data is array of updated rows
        if (!data || data.length === 0) {
            return NextResponse.json({ error: 'Product not found' }, { status: 404 })
        }

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error('Error updating product live shop status:', error)
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}
