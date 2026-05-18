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
        const { code, description, plan_id, max_uses, trial_days, valid_until, is_active } = body

        // Verificar se código duplicado (se mudou)
        // eq('code', code).neq('id', params.id)
        const { data: existing } = await supabase
            .from('vouchers')
            .select('id')
            .eq('code', code)
            .neq('id', params.id)
            .single();

        if (existing) {
            return NextResponse.json({ error: 'Este código de voucher já existe.' }, { status: 400 })
        }

        const { error } = await supabase
            .from('vouchers')
            .update({
                code: code.toUpperCase(),
                description,
                plan_id,
                max_uses: max_uses || null,
                trial_days: trial_days || 0,
                valid_until: valid_until || null,
                is_active: is_active ? 1 : 0,
                updated_at: new Date().toISOString()
            })
            .eq('id', params.id);

        if (error) throw error;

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

        // Verificar usos antes de deletar
        const { data: usage } = await supabase
            .from('vouchers')
            .select('current_uses')
            .eq('id', params.id)
            .single();

        if (usage && usage.current_uses > 0) {
            return NextResponse.json({ error: 'Este voucher já foi usado e não pode ser excluído. Desative-o.' }, { status: 400 })
        }

        const { error } = await supabase
            .from('vouchers')
            .delete()
            .eq('id', params.id);

        if (error) throw error;

        return NextResponse.json({ success: true })
    } catch (error: any) {
        console.error('Error deleting voucher:', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}
