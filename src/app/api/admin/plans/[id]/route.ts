import { NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { supabase } from '@/lib/db'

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

        const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '')

        const { error } = await supabase
            .from('plans')
            .update({
                name,
                slug,
                description,
                product_limit,
                image_per_product_limit,
                monthly_price,
                quarterly_price,
                semiannual_price,
                annual_price,
                quarterly_discount,
                semiannual_discount,
                annual_discount,
                has_featured_products: has_featured_products ? 1 : 0,
                has_priority_support: has_priority_support ? 1 : 0,
                is_active: is_active ? 1 : 0,
                updated_at: new Date().toISOString()
            })
            .eq('id', params.id);

        if (error) throw error;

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

        // Verificar se há assinaturas ativas usando este plano
        const { count, error: countError } = await supabase
            .from('subscriptions')
            .select('*', { count: 'exact', head: true })
            .eq('plan_id', params.id)
            .in('status', ['active', 'trial']);

        if (countError) throw countError;

        if (count && count > 0) {
            return NextResponse.json(
                { error: 'Não é possível excluir um plano que possui assinaturas ativas. Arquive-o em vez disso.' },
                { status: 400 }
            )
        }

        const { error } = await supabase
            .from('plans')
            .delete()
            .eq('id', params.id);

        if (error) throw error;

        return NextResponse.json({ success: true })
    } catch (error: any) {
        console.error('Error deleting plan:', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}
