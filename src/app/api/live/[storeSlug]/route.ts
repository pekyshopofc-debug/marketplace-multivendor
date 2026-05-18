import { NextResponse } from 'next/server'
import { supabase } from '@/lib/db'

// GET - Public API to get live shop data for a store
export async function GET(
    request: Request,
    { params }: { params: { storeSlug: string } }
) {
    try {
        const { storeSlug } = params

        // Buscar loja pelo slug (sem filtro de status para debug)
        const { data: store } = await supabase
            .from('stores')
            .select('id, name, slug, logo_url, status')
            .eq('slug', storeSlug)
            .single();

        if (!store) {
            console.error('Store fetch error or null:', params.storeSlug)
            return NextResponse.json({ error: 'Store not found in DB', details: storeSlug }, { status: 404 })
        }

        // EMERGENCY FIX: Bypass status check temporarily to unblock user
        /*if (store.status !== 'active') {
            return NextResponse.json({
                error: 'Store is not active',
                debug: { status: store.status, slug: storeSlug }
            }, { status: 404 })
        }*/

        // Buscar configurações da live shop
        const { data: settings } = await supabase
            .from('live_shop_settings')
            .select('*')
            .eq('store_id', store.id)
            .eq('is_active', true)
            .single();

        if (!settings) {
            // Debug: Tentar buscar sem o filtro is_active para saber se existe
            const { data: anySettings } = await supabase
                .from('live_shop_settings')
                .select('*')
                .eq('store_id', store.id)
                .single();

            return NextResponse.json({
                error: 'Live shop not active or not configured',
                debug: {
                    storeId: store.id,
                    exists: !!anySettings,
                    isActiveInDb: anySettings?.is_active,
                    table: 'live_shop_settings'
                }
            }, { status: 404 })
        }

        // Buscar produtos da live shop
        const { data: products } = await supabase
            .from('products')
            .select('id, title, price, image_url, compare_at_price')
            .eq('store_id', store.id)
            .eq('is_live_shop', 1)
            .eq('status', 'published')
            .order('created_at', { ascending: false });

        // Gerar número fake de espectadores
        const viewerCount = Math.floor(
            Math.random() * (settings.fake_viewers_max - settings.fake_viewers_min + 1) +
            settings.fake_viewers_min
        )

        return NextResponse.json({
            store: {
                name: store.name,
                slug: store.slug,
                logo: store.logo_url
            },
            settings: {
                youtube_url: settings.youtube_url,
                pix_discount: settings.pix_discount,
                notification_sound_url: settings.notification_sound_url
            },
            products: products || [],
            viewerCount
        })
    } catch (error) {
        console.error('Error fetching public live shop:', error)
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}
