import { NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { supabase } from '@/lib/db'

export async function GET() {
    try {
        const session = await getSession()
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        // Buscar a loja do seller
        const { data: store } = await supabase
            .from('stores')
            .select('id, status')
            .eq('owner_id', session.id)
            .single()

        if (!store) {
            return NextResponse.json({ error: 'Store not found' }, { status: 404 })
        }

        // Buscar a subscription ativa mais recente
        const { data: subscription } = await supabase
            .from('subscriptions')
            .select('status, trial_ends_at, current_period_end, plan_id')
            .eq('store_id', store.id)
            .order('created_at', { ascending: false })
            .limit(1)
            .single()

        return NextResponse.json({
            store_status: store.status,
            subscription: subscription || null
        })

    } catch (error) {
        console.error('Error fetching subscription:', error)
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}
