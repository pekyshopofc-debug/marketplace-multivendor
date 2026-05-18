import { NextResponse } from 'next/server';
import { supabase } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { ProductSchema } from '@/lib/schemas';
import { z } from 'zod';

export async function GET() {
    const session = await getSession();

    if (!session || !['seller', 'admin'].includes(session.role)) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        // Buscar a loja do usuário logado
        const { data: store } = await supabase
            .from('stores')
            .select('id')
            .eq('owner_id', session.id)
            .single();

        if (!store) {
            return NextResponse.json({ error: 'Store not found' }, { status: 404 });
        }

        // Supabase Join: categories(name) - assume FK exists
        const { data: products, error } = await supabase
            .from('products')
            .select('*, categories:category_id(name)')
            .eq('store_id', store.id)
            .eq('status', 'published')
            .order('created_at', { ascending: false });

        if (error) throw error;

        // Flatten category_name if needed by frontend
        const formattedProducts = products.map((p: any) => ({
            ...p,
            category_name: p.categories?.name,
            categories: undefined
        }));

        return NextResponse.json(formattedProducts);
    } catch (error) {
        console.error('Error fetching seller products:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    const session = await getSession();

    if (!session || !['seller', 'admin'].includes(session.role)) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const body = await request.json();
        const validatedData = ProductSchema.parse(body);

        const { id, title, description, price, sku, code, barcode, category_id, stock_quantity, track_inventory, image_url } = validatedData;

        // Fallback: use 'code' if 'barcode' is missing, or vice-versa
        const finalBarcode = barcode || code;

        // Buscar a loja do usuário logado
        const { data: store } = await supabase
            .from('stores')
            .select('id')
            .eq('owner_id', session.id)
            .single();

        if (!store) {
            return NextResponse.json({ error: 'Store not found' }, { status: 404 });
        }

        const { v4: uuidv4 } = require('uuid');

        const productData = {
            store_id: store.id,
            title,
            description,
            price: price || 0,
            sku: sku || null,
            barcode: finalBarcode || null,
            category_id: category_id || null, // Ensure string or null
            stock_quantity: stock_quantity,
            track_inventory: track_inventory ? 1 : 0,
            image_url: image_url || null,
            updated_at: new Date().toISOString()
        };

        if (id) {
            const { error } = await supabase
                .from('products')
                .update(productData)
                .eq('id', id)
                .eq('store_id', store.id);

            if (error) throw error;
        } else {
            const { error } = await supabase
                .from('products')
                .insert({
                    id: uuidv4(),
                    ...productData,
                    status: 'published',
                    created_at: new Date().toISOString()
                });
            if (error) throw error;
        }

        return NextResponse.json({ success: true });
    } catch (error) {
        if (error instanceof z.ZodError) {
            return NextResponse.json({ error: 'Erro de validação', details: error.errors }, { status: 400 });
        }
        console.error('Error saving product:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function DELETE(request: Request) {
    const session = await getSession();

    if (!session || !['seller', 'admin'].includes(session.role)) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const body = await request.json();
        const { id } = body;

        if (!id) {
            return NextResponse.json({ error: 'Product id required' }, { status: 400 });
        }

        // Confirm store ownership
        const { data: store } = await supabase
            .from('stores')
            .select('id')
            .eq('owner_id', session.id)
            .single();

        if (!store) return NextResponse.json({ error: 'Store not found' }, { status: 404 });

        const { error } = await supabase
            .from('products')
            .delete()
            .eq('id', id)
            .eq('store_id', store.id);

        if (error) throw error;

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error deleting product:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
