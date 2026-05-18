import { NextResponse } from 'next/server'
import { supabase } from '@/lib/db'
import { getSession } from '@/lib/auth'
import { v4 as uuidv4 } from 'uuid'

// GET - Fetch shipping settings
export async function GET() {
    try {
        const session = await getSession()
        if (!session || !['seller', 'admin'].includes(session.role)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        // Get store
        const { data: store } = await supabase
            .from('stores')
            .select('id')
            .eq('owner_id', session.id)
            .single();

        if (!store) {
            return NextResponse.json({ error: 'Store not found' }, { status: 404 })
        }

        // Get settings
        let { data: settings } = await supabase
            .from('shipping_settings')
            .select('*')
            .eq('store_id', store.id)
            .maybeSingle();

        // Create default if not exists
        if (!settings) {
            console.log(`[Shipping] Creating default settings for store ${store.id}`)
            const newSettings = {
                id: uuidv4(),
                store_id: store.id,
                local_delivery_active: false,
                local_fixed_price: 0,
                local_base_price: 0,
                local_base_km: 0,
                local_price_per_km: 0,
                free_shipping_threshold: null,
                national_delivery_active: false,
                melhor_envio_token: null,
                melhor_envio_app_name: null,
                melhor_envio_email: null,
                melhor_envio_sandbox: true
            }

            const { data: createdSettings, error } = await supabase
                .from('shipping_settings')
                .insert(newSettings)
                .select()
                .single();

            if (error) {
                console.error('[Shipping] Error inserting settings:', error)
                throw error
            }
            settings = createdSettings;
        }

        return NextResponse.json(settings)
    } catch (error) {
        console.error('Error fetching shipping settings:', error)
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}

// POST - Update shipping settings
export async function POST(request: Request) {
    try {
        const session = await getSession()
        if (!session || !['seller', 'admin'].includes(session.role)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const body = await request.json()

        // Get store
        const { data: store } = await supabase
            .from('stores')
            .select('id')
            .eq('owner_id', session.id)
            .single();

        if (!store) {
            return NextResponse.json({ error: 'Store not found' }, { status: 404 })
        }

        console.log(`[Shipping] Updating settings for store ${store.id}`, body)

        // Update settings
        const { error } = await supabase
            .from('shipping_settings')
            .update({
                local_delivery_active: body.local_delivery_active,
                local_fixed_price: body.local_fixed_price || 0,
                local_base_price: body.local_base_price || 0,
                local_base_km: body.local_base_km || 0,
                local_price_per_km: body.local_price_per_km || 0,
                free_shipping_threshold: body.free_shipping_threshold || null,
                local_free_shipping_threshold: body.local_free_shipping_threshold || null,
                local_free_shipping_active: body.local_free_shipping_active,
                national_free_shipping_threshold: body.national_free_shipping_threshold || null,
                national_free_shipping_active: body.national_free_shipping_active,
                combine_delivery_active: body.combine_delivery_active,
                national_delivery_active: body.national_delivery_active,
                melhor_envio_token: body.melhor_envio_token || null,
                melhor_envio_app_name: body.melhor_envio_app_name || null,
                melhor_envio_email: body.melhor_envio_email || null,
                melhor_envio_sandbox: body.melhor_envio_sandbox,
                updated_at: new Date().toISOString()
            })
            .eq('store_id', store.id);

        if (error) {
            console.error('[Shipping] Supabase Update Error:', JSON.stringify(error, null, 2))
            return NextResponse.json({
                error: error.message,
                details: error.details || error.hint || 'Check database permissions and columns'
            }, { status: 400 })
        }

        return NextResponse.json({ success: true })
    } catch (error: any) {
        console.error('Error updating shipping settings:', error)
        return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 })
    }
}

