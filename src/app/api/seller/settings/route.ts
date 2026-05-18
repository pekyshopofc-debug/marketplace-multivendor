import { NextResponse } from 'next/server'
import { supabase } from '@/lib/db'
import { getSession } from '@/lib/auth'

// GET - Fetch store settings
export async function GET() {
    try {
        const session = await getSession()
        if (!session || !['seller', 'admin'].includes(session.role)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const { data: store } = await supabase
            .from('stores')
            .select('*')
            .eq('owner_id', session.id)
            .single();

        if (!store) {
            return NextResponse.json({ error: 'Store not found' }, { status: 404 })
        }

        // Fetch hours
        const { data: hours } = await supabase
            .from('store_hours')
            .select('*')
            .eq('store_id', store.id)
            .order('day_of_week', { ascending: true });

        // Initialize default hours if none exist
        if (!hours || hours.length === 0) {
            const defaultHours = []
            const hoursToInsert = []

            for (let i = 0; i < 7; i++) {
                const isWeekend = i === 0 || i === 6 // 0=Sunday, 6=Saturday
                const open = isWeekend ? '09:00' : '09:00'
                const close = isWeekend ? '13:00' : '18:00'
                const closed = i === 0 // Closed on Sunday by default

                const hourRecord = {
                    store_id: store.id,
                    day_of_week: i,
                    open_time: open,
                    close_time: close,
                    is_closed: closed ? 1 : 0
                }

                hoursToInsert.push(hourRecord)
                defaultHours.push({ ...hourRecord })
            }

            // Bulk insert defaults
            await supabase.from('store_hours').insert(hoursToInsert)

            store.hours = defaultHours
        } else {
            store.hours = hours
        }

        return NextResponse.json(store)
    } catch (error) {
        console.error('Error fetching settings:', error)
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}

// POST - Update store settings
export async function POST(request: Request) {
    try {
        const session = await getSession()
        if (!session || !['seller', 'admin'].includes(session.role)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const body = await request.json()
        const { storeData, hoursData } = body

        // Validate store ownership
        const { data: store } = await supabase
            .from('stores')
            .select('id')
            .eq('owner_id', session.id)
            .single();

        if (!store) {
            return NextResponse.json({ error: 'Store not found' }, { status: 404 })
        }

        // Update Store Base Data
        if (storeData) {
            const updates: any = { updated_at: new Date().toISOString() }

            Object.keys(storeData).forEach(key => {
                // Ensure we only update allowed fields
                if ([
                    'name', 'description', 'category_id', 'delivery_estimate', 'whatsapp', 'motoboy_whatsapp',
                    'pix_key', 'pix_key_type', 'pix_instructions', 'primary_color',
                    'logo_url', 'banner_url', 'marketplace_logo_url',
                    'facebook_url', 'instagram_url', 'twitter_url', 'tiktok_url', 'youtube_url',
                    'payment_pix', 'payment_link', 'payment_cash', 'payment_card', 'payment_mercadopago_active',
                    'address_zipcode', 'address_street', 'address_number', 'address_complement', 'address_neighborhood', 'address_city', 'address_state'
                ].includes(key)) {
                    let value = storeData[key]
                    // Convert boolean to integer/boolean based on DB column types
                    // Assuming Postgres schema uses BOOLEAN for these fields, so boolean is fine.
                    // If SQLite used 0/1, Postgres likely uses true/false.
                    // Supabase handles boolean correctly.
                    updates[key] = value
                }
            })

            if (Object.keys(updates).length > 1) { // 1 because of updated_at
                const { error } = await supabase
                    .from('stores')
                    .update(updates)
                    .eq('id', store.id);

                if (error) throw error;
            }
        }

        // Update Hours
        if (hoursData && Array.isArray(hoursData)) {
            // Bulk Upsert hours
            const hoursToUpsert = hoursData.map((hour: any) => ({
                id: hour.id, // Only if existing, otherwise don't include or ensure it matches
                store_id: store.id,
                day_of_week: hour.day_of_week,
                open_time: hour.open_time,
                close_time: hour.close_time,
                is_closed: hour.is_closed ? 1 : 0 // Keep consistent with DB check
            }))

            // We need to valid IDs to upsert, or rely on composite unique key (store_id, day_of_week).
            // Postgres schema likely has `store_hours_pkey` on ID or (store_id, day_of_week).
            // Previous code used ID to update.
            // If we simply iterate and update, it's safer than Upsert if we are unsure about constraints.
            // But iteration is slow.
            // Let's assume we update each record individually since there are only 7.

            for (const hour of hoursData) {
                await supabase
                    .from('store_hours')
                    .update({
                        open_time: hour.open_time,
                        close_time: hour.close_time,
                        is_closed: hour.is_closed ? 1 : 0
                    })
                    .eq('id', hour.id)
                    .eq('store_id', store.id);
            }
        }

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error('Error updating settings:', error)
        const errorMessage = error instanceof Error ? error.message :
            (typeof error === 'object' && error !== null && 'message' in error) ? (error as any).message :
                JSON.stringify(error)

        return NextResponse.json({ error: errorMessage }, { status: 400 })
    }
}
