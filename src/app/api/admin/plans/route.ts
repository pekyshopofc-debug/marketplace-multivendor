import { NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { supabase } from '@/lib/db'

export async function GET() {
    try {
        const session = await getSession()
        if (!session || session.role !== 'admin') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const { data: plans, error } = await supabase
            .from('plans')
            .select('*')
            .order('display_order', { ascending: true })
            .order('monthly_price', { ascending: true });

        if (error) throw error;

        return NextResponse.json(plans)
    } catch (error: any) {
        console.error('Error fetching plans:', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}

export async function POST(request: Request) {
    try {
        const session = await getSession()
        if (!session || session.role !== 'admin') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const body = await request.json()
        const {
            name, description, product_limit, image_per_product_limit,
            monthly_price, quarterly_price, semiannual_price, annual_price,
            quarterly_discount, semiannual_discount, annual_discount,
            has_featured_products, has_priority_support, is_active
        } = body

        const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '')

        const { data: plan, error } = await supabase
            .from('plans')
            .insert({
                name,
                slug,
                description,
                product_limit,
                image_per_product_limit,
                monthly_price,
                quarterly_price,
                semiannual_price,
                annual_price,
                quarterly_discount,
                semiannual_discount,
                annual_discount,
                has_featured_products: has_featured_products ? 1 : 0,
                has_priority_support: has_priority_support ? 1 : 0,
                is_active: is_active ? 1 : 0
            })
            .select()
            .single();

        if (error) throw error;

        return NextResponse.json({ success: true, id: plan.id })
    } catch (error: any) {
        console.error('Error creating plan:', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}
