import { NextRequest, NextResponse } from 'next/server';
import supabase from '@/lib/db';
import bcrypt from 'bcryptjs';

export async function POST(request: NextRequest) {
    try {
        const { token, password } = await request.json();

        if (!token || !password) {
            return NextResponse.json(
                { error: 'Token e senha são obrigatórios' },
                { status: 400 }
            );
        }

        if (password.length < 6) {
            return NextResponse.json(
                { error: 'A senha deve ter pelo menos 6 caracteres' },
                { status: 400 }
            );
        }

        // Buscar usuário pelo token
        const { data: user, error: fetchError } = await supabase
            .from('users')
            .select('id, reset_token, reset_token_expiry')
            .eq('reset_token', token)
            .single();

        if (fetchError || !user) {
            return NextResponse.json(
                { error: 'Token inválido ou expirado' },
                { status: 400 }
            );
        }

        // Verificar se o token expirou
        if (new Date(user.reset_token_expiry) < new Date()) {
            return NextResponse.json(
                { error: 'Token expirado. Solicite um novo link de recuperação.' },
                { status: 400 }
            );
        }

        // Hash da nova senha
        const hashedPassword = await bcrypt.hash(password, 10);

        // Atualizar senha e limpar token
        const { error: updateError } = await supabase
            .from('users')
            .update({
                password: hashedPassword,
                reset_token: null,
                reset_token_expiry: null,
                updated_at: new Date().toISOString()
            })
            .eq('id', user.id);

        if (updateError) {
            console.error('Error resetting password:', updateError);
            return NextResponse.json(
                { error: 'Erro ao redefinir senha' },
                { status: 500 }
            );
        }

        console.log(`Password reset successfully for user ${user.id}`);

        return NextResponse.json({
            success: true,
            message: 'Senha redefinida com sucesso! Você já pode fazer login.'
        });
    } catch (error) {
        console.error('Error in reset password:', error);
        return NextResponse.json(
            { error: 'Erro interno do servidor' },
            { status: 500 }
        );
    }
}
