import { NextRequest, NextResponse } from 'next/server';
import supabase from '@/lib/db';
import crypto from 'crypto';
import { sendPasswordResetEmail } from '@/lib/email';

export async function POST(request: NextRequest) {
    try {
        const { email } = await request.json();

        if (!email) {
            return NextResponse.json(
                { error: 'Email é obrigatório' },
                { status: 400 }
            );
        }

        // Verificar se o email existe
        const { data: user, error: fetchError } = await supabase
            .from('users')
            .select('id, email, full_name')
            .eq('email', email.toLowerCase())
            .single();

        // Por segurança, sempre retornamos sucesso mesmo se o email não existir
        // para não expor quais emails estão cadastrados
        if (fetchError || !user) {
            console.log(`Password reset requested for non-existent email: ${email}`);
            return NextResponse.json({
                success: true,
                message: 'Se o email existir em nossa base, você receberá um link de recuperação.'
            });
        }

        // Gerar token de reset
        const resetToken = crypto.randomBytes(32).toString('hex');
        const resetTokenExpiry = new Date(Date.now() + 3600000).toISOString(); // 1 hora

        // Salvar token no banco
        const { error: updateError } = await supabase
            .from('users')
            .update({
                reset_token: resetToken,
                reset_token_expiry: resetTokenExpiry
            })
            .eq('id', user.id);

        if (updateError) {
            console.error('Error saving reset token:', updateError);
            return NextResponse.json(
                { error: 'Erro ao processar solicitação' },
                { status: 500 }
            );
        }

        // Gerar link de reset
        const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
        const resetLink = `${baseUrl}/redefinir-senha?token=${resetToken}`;

        // Enviar email de recuperação (usa Resend em produção, simula em dev)
        const emailResult = await sendPasswordResetEmail(
            user.email,
            user.full_name || 'Cliente',
            resetLink
        );

        if (!emailResult.success && !emailResult.simulated) {
            console.error('Failed to send password reset email:', emailResult.error);
            // Não retornar erro ao usuário por segurança
        }

        return NextResponse.json({
            success: true,
            message: 'Se o email existir em nossa base, você receberá um link de recuperação.'
        });
    } catch (error) {
        console.error('Error in forgot password:', error);
        return NextResponse.json(
            { error: 'Erro interno do servidor' },
            { status: 500 }
        );
    }
}
