import { NextResponse } from 'next/server'
import { supabase } from '@/lib/db'
import { getSession } from '@/lib/auth'

// GET - Buscar configurações da Live Shop
export async function GET() {
    try {
        const session = await getSession()
        if (!session || !['seller', 'admin'].includes(session.role)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        // Buscar loja do usuário
        const { data: store } = await supabase
            .from('stores')
            .select('id, slug')
            .eq('owner_id', session.id)
            .single();

        if (!store) {
            return NextResponse.json({ error: 'Store not found' }, { status: 404 })
        }

        // Buscar configurações
        let { data: settings } = await supabase
            .from('live_shop_settings')
            .select('*')
            .eq('store_id', store.id)
            .single();

        // Se não existir, criar configuração padrão
        if (!settings) {
            const { data: newSettings, error } = await supabase
                .from('live_shop_settings')
                .insert({
                    store_id: store.id,
                    is_active: false,
                    fake_viewers_min: 50,
                    fake_viewers_max: 500
                })
                .select()
                .single();

            if (error) throw error;
            settings = newSettings;
        }

        // Buscar produtos da live shop
        const { data: products } = await supabase
            .from('products')
            .select('id, title, price, image_url, is_live_shop')
            .eq('store_id', store.id)
            .eq('is_live_shop', 1)
            .eq('status', 'published')
            .order('created_at', { ascending: false });

        // Buscar mensagens automáticas
        const { data: messages } = await supabase
            .from('live_shop_messages')
            .select('*')
            .eq('store_id', store.id)
            .order('display_order', { ascending: true });

        return NextResponse.json({
            settings,
            products: products || [],
            messages: messages || [],
            storeSlug: store.slug
        })
    } catch (error: any) {
        console.error('Error fetching live shop settings:', error)
        return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 })
    }
}

// POST - Salvar configurações da Live Shop
export async function POST(request: Request) {
    try {
        const session = await getSession()
        if (!session || !['seller', 'admin'].includes(session.role)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const body = await request.json()

        // Buscar loja do usuário
        const { data: store } = await supabase
            .from('stores')
            .select('id')
            .eq('owner_id', session.id)
            .single();

        if (!store) {
            return NextResponse.json({ error: 'Store not found' }, { status: 404 })
        }

        const {
            is_active,
            youtube_url,
            pix_discount,
            notification_sound_url,
            fake_viewers_min,
            fake_viewers_max
        } = body

        // Verificar se já existe configuração
        const { data: existing } = await supabase
            .from('live_shop_settings')
            .select('id')
            .eq('store_id', store.id)
            .single();

        const settingsData = {
            is_active: !!is_active, // Ensure boolean
            youtube_url: youtube_url || null,
            pix_discount: Math.round(pix_discount || 0), // Ensure integer
            notification_sound_url: notification_sound_url || null,
            fake_viewers_min: Math.round(fake_viewers_min || 50),
            fake_viewers_max: Math.round(fake_viewers_max || 500),
            updated_at: new Date().toISOString()
        }

        if (existing) {
            const { error } = await supabase
                .from('live_shop_settings')
                .update(settingsData)
                .eq('store_id', store.id);

            if (error) throw error;
        } else {
            const { error } = await supabase
                .from('live_shop_settings')
                .insert({
                    store_id: store.id,
                    ...settingsData,
                    created_at: new Date().toISOString(), // Add created_at for insert
                });

            if (error) throw error;
        }

        return NextResponse.json({ success: true })
    } catch (error: any) {
        console.error('Error saving live shop settings:', error)
        return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 })
    }
}
