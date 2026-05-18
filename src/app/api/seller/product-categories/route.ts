import { NextResponse } from 'next/server'
import { supabase } from '@/lib/db'
import { getSession } from '@/lib/auth'

// GET - Listar categorias globais e status de ativação na loja
export async function GET(request: Request) {
    try {
        const session = await getSession()
        const { searchParams } = new URL(request.url)

        console.log('[Product Categories] Session:', session?.email, session?.role)

        // 1. Buscar todas as categorias globais (store_id IS NULL)
        const { data: globalCategories, error: catError } = await supabase
            .from('categories')
            .select('*')
            .is('store_id', null)
            .eq('is_active', 1)
            .order('display_order', { ascending: true })
            .order('name', { ascending: true });

        if (catError) throw catError;

        // Se não tiver loja (ex: admin ou erro), retorna só as globais sem status
        if (!session || session.role !== 'seller') {
            return NextResponse.json(globalCategories.map(c => ({ ...c, is_enabled: false })))
        }

        // 2. Buscar a loja do vendedor
        const { data: store } = await supabase
            .from('stores')
            .select('id')
            .eq('owner_id', session.id)
            .single();

        if (!store) {
            // Sem loja, nada habilitado
            return NextResponse.json(globalCategories.map(c => ({ ...c, is_enabled: false })))
        }

        // 3. Buscar quais categorias essa loja habilitou
        const { data: storeCats, error: storeCatError } = await supabase
            .from('store_categories')
            .select('category_id')
            .eq('store_id', store.id);

        if (storeCatError) {
            console.error('Error fetching store categories:', storeCatError);
            // Fallback
            return NextResponse.json(globalCategories.map(c => ({ ...c, is_enabled: false })))
        }

        const enabledIds = new Set(storeCats?.map(img => img.category_id));

        // 4. Merge
        const result = globalCategories.map(cat => ({
            ...cat,
            is_enabled: enabledIds.has(cat.id)
        }));

        return NextResponse.json(result)

    } catch (error) {
        console.error('Error fetching product categories:', error)
        return NextResponse.json({ error: 'Erro ao buscar categorias' }, { status: 500 })
    }
}

// POST - Criar nova categoria de produto (para a loja)
export async function POST(request: Request) {
    try {
        const session = await getSession()
        if (!session) {
            return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
        }

        const body = await request.json()
        const { name, description, icon, store_id, parent_id } = body
        let finalStoreId = store_id

        // Se for vendedor, forçar o ID da sua loja
        if (session.role === 'seller') {
            const { data: store } = await supabase
                .from('stores')
                .select('id')
                .eq('owner_id', session.id)
                .single();

            if (!store) {
                return NextResponse.json({ error: 'Você precisa ter uma loja para criar categorias' }, { status: 400 })
            }
            finalStoreId = store.id
        }

        if (!name) {
            return NextResponse.json({ error: 'Nome é obrigatório' }, { status: 400 })
        }

        const slug = name.toLowerCase()
            .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '')

        // Buscar próximo display_order
        // We can't do MAX easily. We can fetch limit 1 ordered by desc.
        let queryBuilder = supabase
            .from('categories')
            .select('display_order')
            .order('display_order', { ascending: false })
            .limit(1);

        if (finalStoreId) {
            queryBuilder = queryBuilder.or(`store_id.is.null,store_id.eq.${finalStoreId}`)
        } else {
            queryBuilder = queryBuilder.is('store_id', null)
        }

        const { data: maxOrderData } = await queryBuilder;
        const maxOrder = maxOrderData?.[0]?.display_order || 0;
        const displayOrder = maxOrder + 1

        const { data: category, error } = await supabase
            .from('categories')
            .insert({
                id: crypto.randomUUID(),
                store_id: finalStoreId || null,
                name,
                slug,
                description: description || null,
                icon: icon || null,
                parent_id: parent_id || null,
                display_order: displayOrder
            })
            .select()
            .single();

        if (error) throw error;

        return NextResponse.json(category, { status: 201 })
    } catch (error) {
        console.error('Error creating product category:', error)
        return NextResponse.json({ error: 'Erro ao criar categoria' }, { status: 500 })
    }
}
