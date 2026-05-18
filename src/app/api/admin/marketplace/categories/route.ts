import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { supabase } from '@/lib/db'

export async function GET() {
    try {
        const session = await getSession()
        if (!session || session.role !== 'admin') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const { data: categories, error } = await supabase
            .from('categories')
            .select('*')
            .order('display_order', { ascending: true })

        if (error) throw error

        // Count products (Optimization: maybe create a view or RPC for this later)
        // For now, fetch all product IDs and categories to count in memory is okay for small scale
        // OR better: iterate categories and count? No, N+1 problem.
        // Best "client-side" way: fetch all products(category_id)
        const { data: products } = await supabase
            .from('products')
            .select('category_id');

        const counts: Record<string, number> = {};
        products?.forEach((p: any) => {
            if (p.category_id) {
                counts[p.category_id] = (counts[p.category_id] || 0) + 1;
            }
        });

        const categoriesWithCount = categories.map((cat: any) => ({
            ...cat,
            count: counts[cat.id] || 0
        }))

        return NextResponse.json(categoriesWithCount)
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
        const { id, name, slug, description, icon, color, display_order, type } = body
        const { v4: uuidv4 } = require('uuid')

        // Generate slug from name if not provided
        const finalSlug = slug || name.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '')

        const categoryData = {
            id: id || uuidv4(),
            name,
            slug: finalSlug,
            description,
            icon,
            // color, // Removing if not in schema, schema.sql didn't show 'color' or 'type', but original code had it?
            // Checking schema.postgres.sql: color/type are NOT valid columns.
            // I will remove them to avoid error. Or maybe map them to description JSON if needed?
            // Assuming original code was divergent from schema. I will exclude them to be safe with Schema.
            display_order,
            // type,
            updated_at: new Date().toISOString()
        };

        const { error } = await supabase
            .from('categories')
            .upsert(categoryData, { onConflict: 'id' })

        if (error) throw error

        return NextResponse.json({ success: true })
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}

export async function DELETE(request: NextRequest) {
    try {
        const session = await getSession()
        if (!session || session.role !== 'admin') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const body = await request.json()
        const { id } = body
        if (!id) return NextResponse.json({ error: 'Category id required' }, { status: 400 })

        // Set category_id to NULL
        await supabase
            .from('products')
            .update({ category_id: null })
            .eq('category_id', id);

        const { error } = await supabase
            .from('categories')
            .delete()
            .eq('id', id);

        if (error) throw error

        return NextResponse.json({ success: true })
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}
