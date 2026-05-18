import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/db'
import { getSession } from '@/lib/auth'

export async function GET() {
    const session = await getSession()
    if (!session || !['seller', 'admin'].includes(session.role)) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    try {
        const { data: store } = await supabase
            .from('stores')
            .select('id')
            .eq('owner_id', session.id)
            .single();

        if (!store) return NextResponse.json({ error: 'Store not found' }, { status: 404 })

        const { data: rows } = await supabase
            .from('store_employees')
            .select('*')
            .eq('store_id', store.id)
            .order('created_at', { ascending: false });

        return NextResponse.json(rows || [])
    } catch (error: any) {
        console.error('fetch employees error', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}

export async function POST(request: NextRequest) {
    const session = await getSession()
    if (!session || !['seller', 'admin'].includes(session.role)) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { id, name, email, role, permissions } = body

    try {
        const { data: store } = await supabase
            .from('stores')
            .select('id')
            .eq('owner_id', session.id)
            .single();

        if (!store) return NextResponse.json({ error: 'Store not found' }, { status: 404 })

        if (id) {
            const { error } = await supabase
                .from('store_employees')
                .update({
                    name,
                    email,
                    role: role || 'staff',
                    permissions: permissions || [],
                    updated_at: new Date().toISOString()
                })
                .eq('id', id)
                .eq('store_id', store.id);

            if (error) throw error;
        } else {
            const { error } = await supabase
                .from('store_employees')
                .insert({
                    store_id: store.id,
                    name,
                    email,
                    role: role || 'staff',
                    permissions: permissions || []
                });

            if (error) throw error;
        }

        return NextResponse.json({ success: true })
    } catch (error: any) {
        console.error('save employee error', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}

export async function DELETE(request: NextRequest) {
    const session = await getSession()
    if (!session || !['seller', 'admin'].includes(session.role)) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    try {
        const body = await request.json()
        const { id } = body
        if (!id) return NextResponse.json({ error: 'Employee id required' }, { status: 400 })

        const { data: store } = await supabase
            .from('stores')
            .select('id')
            .eq('owner_id', session.id)
            .single();

        if (!store) return NextResponse.json({ error: 'Store not found' }, { status: 404 })

        const { error } = await supabase
            .from('store_employees')
            .delete()
            .eq('id', id)
            .eq('store_id', store.id);

        if (error) throw error;

        return NextResponse.json({ success: true })
    } catch (error: any) {
        console.error('delete employee error', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}
