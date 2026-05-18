import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import supabase from '@/lib/db';

export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    const productId = params.id;

    const { data: reviews, error } = await supabase
        .from('product_reviews')
        .select(`
            id,
            rating,
            comment,
            created_at,
            user_id,
            users (full_name)
        `)
        .eq('product_id', productId)
        .order('created_at', { ascending: false });

    if (error) {
        // If table doesn't exist yet, return empty array instead of 500
        if (error.code === '42P01') { // undefined_table
            return NextResponse.json([]);
        }
        return NextResponse.json({ error: 'Erro ao buscar avaliações' }, { status: 500 });
    }

    // Map the relation since supabase returns array
    const formattedReviews = reviews.map((r: any) => ({
        ...r,
        user: r.users // Rename users -> user for frontend consistency
    }));

    return NextResponse.json(formattedReviews);
}

export async function POST(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const session = await getSession();
        if (!session) {
            return NextResponse.json({ error: 'Você precisa estar logado para avaliar' }, { status: 401 });
        }

        const productId = params.id;
        const { rating, comment } = await request.json();

        if (!rating || rating < 1 || rating > 5) {
            return NextResponse.json({ error: 'Nota inválida' }, { status: 400 });
        }

        const { data, error } = await supabase
            .from('product_reviews')
            .insert({
                product_id: productId,
                user_id: session.id,
                rating,
                comment,
                created_at: new Date().toISOString()
            })
            .select()
            .single();

        if (error) {
            console.error('Review error:', error);
            if (error.code === '42P01') {
                return NextResponse.json({ error: 'Sistema de avaliações em manutenção (Tabela não encontrada)' }, { status: 503 });
            }
            return NextResponse.json({ error: 'Erro ao salvar avaliação' }, { status: 500 });
        }

        return NextResponse.json(data);
    } catch (e) {
        return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
    }
}
