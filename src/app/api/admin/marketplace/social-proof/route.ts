import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { supabase } from '@/lib/db'

export async function GET() {
    try {
        const session = await getSession()
        if (!session || session.role !== 'admin') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const { data: items, error } = await supabase
            .from('social_proof')
            .select('*')
            .order('display_order', { ascending: true });

        if (error) throw error;

        return NextResponse.json(items)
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
        const { id, author_name, author_role, content, rating, active, avatar } = body

        if (id) {
            const { error } = await supabase
                .from('social_proof')
                .update({
                    author_name,
                    author_role,
                    content,
                    rating,
                    author_avatar: avatar,
                    is_active: active ? 1 : 0,
                    updated_at: new Date().toISOString()
                })
                .eq('id', id);

            if (error) throw error;
        } else {
            const { error } = await supabase
                .from('social_proof')
                .insert({
                    author_name,
                    author_role,
                    content,
                    rating,
                    author_avatar: avatar,
                    is_active: active ? 1 : 0
                });

            if (error) throw error;
        }

        return NextResponse.json({ success: true })
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}
