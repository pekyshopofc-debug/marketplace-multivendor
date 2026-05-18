import { NextResponse } from 'next/server'
import { supabase } from '@/lib/db'

export async function GET(
    request: Request,
    { params }: { params: { storeId: string } }
) {
    try {
        const { data: store, error } = await supabase
            .from('stores')
            .select('id, name, phone, address_city, address_state')
            .eq('id', params.storeId)
            .single()

        if (error || !store) {
            return NextResponse.json({ error: 'Store not found' }, { status: 404 })
        }

        return NextResponse.json(store)
    } catch (error) {
        console.error('Error fetching store:', error)
        return NextResponse.json({ error: 'Internal error' }, { status: 500 })
    }
}
