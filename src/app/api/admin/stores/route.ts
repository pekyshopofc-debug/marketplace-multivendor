import { NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { supabase } from '@/lib/db'

export async function GET() {
    try {
        const session = await getSession()
        if (!session || session.role !== 'admin') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        // Fetch stores with owner and subscription info
        // Note: We fetch all subscriptions and filter in memory for 'active/trial' to simplify
        const { data: stores, error } = await supabase
            .from('stores')
            .select(`
                *,
                owner:users!owner_id(full_name, email, phone),
                subscriptions(
                    current_period_end,
                    status,
                    plans(name)
                )
            `)
            .order('created_at', { ascending: false })

        if (error) throw error

        // Transform data to match expected frontend format
        const formattedStores = stores.map((store: any) => {
            // Find active or trial subscription
            const activeSub = store.subscriptions?.find((sub: any) =>
                ['active', 'trial'].includes(sub.status)
            );

            return {
                ...store,
                owner_name: store.owner?.full_name,
                owner_email: store.owner?.email,
                phone: store.owner?.phone || store.phone, // Fallback
                plan_name: activeSub?.plans?.name,
                plan_expires: activeSub?.current_period_end,
                owner: undefined,
                subscriptions: undefined
            };
        });

        return NextResponse.json(formattedStores)
    } catch (error: any) {
        console.error('Error fetching stores:', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}
