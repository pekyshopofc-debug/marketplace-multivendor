import { NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { supabase } from '@/lib/db'

export async function GET() {
    try {
        const session = await getSession()
        if (!session || session.role !== 'admin') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const { data: vouchers, error } = await supabase
            .from('vouchers')
            .select('*, plans(name)')
            .order('created_at', { ascending: false });

        if (error) throw error;

        // Flatten
        const flatVouchers = vouchers?.map((v: any) => ({
            ...v,
            plan_name: v.plans?.name,
            plans: undefined
        })) || []

        return NextResponse.json(flatVouchers)
    } catch (error: any) {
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
        const { code, description, plan_id, max_uses, trial_days, valid_until, is_active } = body

        if (!code || !plan_id) {
            return NextResponse.json({ error: 'Code and Plan are required' }, { status: 400 })
        }

        // Verificar unicidade do código
        const { data: existing } = await supabase
            .from('vouchers')
            .select('id')
            .eq('code', code)
            .single();

        if (existing) {
            return NextResponse.json({ error: 'Este código de voucher já existe.' }, { status: 400 })
        }

        const { data: voucher, error } = await supabase
            .from('vouchers')
            .insert({
                code: code.toUpperCase(),
                description,
                plan_id,
                max_uses: max_uses || null,
                trial_days: trial_days || 0,
                valid_until: valid_until || null,
                is_active: is_active ? 1 : 0,
                created_by: session.id
            })
            .select()
            .single();

        if (error) throw error;

        return NextResponse.json({ success: true, id: voucher.id })
    } catch (error: any) {
        console.error('Error creating voucher:', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}
