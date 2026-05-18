import { NextResponse } from 'next/server'
import { supabase } from '@/lib/db'

export async function GET(request: Request) {
    // In a real app, we would get the session/user ID here
    // For MVP, we'll assume a header 'x-store-id' or just hardcode the first store owned by 'user-1' (seller)
    // Or simpler: We pass the store_id as a query param since we don't have full auth middleware yet
    const { searchParams } = new URL(request.url)
    const storeId = searchParams.get('storeId') || 'store-1' // Defaulting for dev

    if (!storeId) return NextResponse.json({ error: 'Store ID required' }, { status: 400 })

    const { data: store } = await supabase
        .from('stores')
        .select('asaas_api_key')
        .eq('id', storeId)
        .single();

    if (!store) return NextResponse.json({ error: 'Store not found' }, { status: 404 })

    // Return masked key for security
    const key = store.asaas_api_key || ''
    const maskedKey = key ? `${key.substring(0, 4)}...${key.substring(key.length - 4)}` : ''

    return NextResponse.json({
        hasKey: !!key,
        maskedKey
    })
}

export async function POST(request: Request) {
    try {
        const body = await request.json()
        const { storeId, apiKey } = body

        if (!storeId || !apiKey) {
            return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
        }

        // Update store
        const { error } = await supabase
            .from('stores')
            .update({ asaas_api_key: apiKey })
            .eq('id', storeId);

        if (error) throw error;

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error('Error saving store api key:', error)
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}
