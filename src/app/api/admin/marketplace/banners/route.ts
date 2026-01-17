import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { supabase } from '@/lib/db'

export async function GET() {
    try {
        const session = await getSession()
        if (!session || session.role !== 'admin') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const { data: banners, error } = await supabase
            .from('marketplace_banners')
            .select('*')
            .order('display_order', { ascending: true });

        if (error) throw error;

        return NextResponse.json(banners)
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}

export async function POST(request: NextRequest) {
    try {
        const session = await getSession()
        if (!session || session.role !== 'admin') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const body = await request.json()
        const { id, title, image_url, link_url, is_active, active, media_type, width, height, position, display_order, duration } = body

        // Handle both active and is_active to be safe from frontend
        const isActive = is_active !== undefined ? is_active : active

        if (id) {
            const { error } = await supabase
                .from('marketplace_banners')
                .update({
                    title,
                    image_url,
                    link_url,
                    is_active: isActive ? 1 : 0,
                    media_type,
                    width,
                    height,
                    position,
                    display_order,
                    duration,
                    updated_at: new Date().toISOString()
                })
                .eq('id', id);

            if (error) throw error;
        } else {
            const { error } = await supabase
                .from('marketplace_banners')
                .insert({
                    title,
                    image_url,
                    link_url,
                    is_active: isActive ? 1 : 0,
                    media_type,
                    width,
                    height,
                    position,
                    display_order,
                    duration
                });

            if (error) throw error;
        }

        return NextResponse.json({ success: true })
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}

