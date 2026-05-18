import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import supabase from '@/lib/db';

export async function PUT(request: NextRequest) {
    try {
        const session = await getSession();

        if (!session) {
            return NextResponse.json(
                { error: 'Não autenticado' },
                { status: 401 }
            );
        }

        const { full_name, phone, address, city, state, zip_code, complement } = await request.json();

        // Atualizar dados do usuário
        const { data, error } = await supabase
            .from('users')
            .update({
                full_name,
                phone: phone ? phone.replace(/\D/g, '') : null,
                address,
                city,
                state,
                zip_code,
                complement,
                updated_at: new Date().toISOString()
            })
            .eq('id', session.id)
            .select()
            .single();

        if (error) {
            console.error('Error updating profile:', error);
            return NextResponse.json(
                { error: 'Erro ao atualizar perfil' },
                { status: 500 }
            );
        }

        return NextResponse.json({ user: data });
    } catch (error) {
        console.error('Error in profile update:', error);
        return NextResponse.json(
            { error: 'Erro interno do servidor' },
            { status: 500 }
        );
    }
}

export async function GET(request: NextRequest) {
    try {
        const session = await getSession();

        if (!session) {
            return NextResponse.json(
                { error: 'Não autenticado' },
                { status: 401 }
            );
        }

        const { data, error } = await supabase
            .from('users')
            .select('id, email, full_name, phone, cpf, address, city, state, zip_code, complement')
            .eq('id', session.id)
            .single();

        if (error) {
            console.error('Error fetching profile:', error);
            return NextResponse.json(
                { error: 'Erro ao buscar perfil' },
                { status: 500 }
            );
        }

        return NextResponse.json({ user: data });
    } catch (error) {
        console.error('Error in profile fetch:', error);
        return NextResponse.json(
            { error: 'Erro interno do servidor' },
            { status: 500 }
        );
    }
}
