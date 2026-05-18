import { NextResponse } from 'next/server';
import { supabase } from '@/lib/db';
import { getSession } from '@/lib/auth';

async function getSellerStore(userId: string) {
    const { data: store } = await supabase
        .from('stores')
        .select('id')
        .eq('owner_id', userId)
        .single();
    return store;
}

export async function GET() {
    const session = await getSession();
    if (!session || !['seller', 'admin'].includes(session.role)) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const store = await getSellerStore(session.id);
    if (!store) return NextResponse.json({ error: 'Store not found' }, { status: 404 });

    const { data, error } = await supabase
        .from('products')
        .select('id, title, name, price, image_url, sku, short_description, is_flash_sale_active, flash_sale_price, flash_sale_end_at')
        .eq('store_id', store.id)
        .eq('status', 'published')
        .order('title', { ascending: true });

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    // Normalize: some rows may use title, some name
    const products = (data || []).map((p: any) => ({
        ...p,
        name: p.title || p.name || '',
    }));

    return NextResponse.json(products);
}

export async function PATCH(request: Request) {
    const session = await getSession();
    if (!session || !['seller', 'admin'].includes(session.role)) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const store = await getSellerStore(session.id);
    if (!store) return NextResponse.json({ error: 'Store not found' }, { status: 404 });

    const body = await request.json();
    const { productId, active, flash_sale_price, flash_sale_end_at } = body;

    if (!productId) return NextResponse.json({ error: 'productId required' }, { status: 400 });

    const update = active
        ? { is_flash_sale_active: true, flash_sale_price, flash_sale_end_at }
        : { is_flash_sale_active: false, flash_sale_price: null, flash_sale_end_at: null };

    const { error } = await supabase
        .from('products')
        .update(update)
        .eq('id', productId)
        .eq('store_id', store.id);

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    return NextResponse.json({ success: true });
}
