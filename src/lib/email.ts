import { Resend } from 'resend';

// Inicializa Resend com a API key
// Em produção, configure RESEND_API_KEY na Vercel
const resend = new Resend(process.env.RESEND_API_KEY || 're_123');

// Email padrão do remetente (precisa ser verificado no Resend)
// Use o domínio onboarding@resend.dev para testes
const FROM_EMAIL = process.env.EMAIL_FROM || 'PekyShop <onboarding@resend.dev>';

interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

/**
 * Envia um email usando Resend
 * Em desenvolvimento sem API key, apenas loga no console
 */
export async function sendEmail({ to, subject, html, text }: SendEmailOptions) {
  // Se não tiver API key, simula o envio
  if (!process.env.RESEND_API_KEY) {
    console.log('====================================');
    console.log('📧 EMAIL SIMULADO (configure RESEND_API_KEY)');
    console.log('====================================');
    console.log(`Para: ${to}`);
    console.log(`Assunto: ${subject}`);
    console.log('------------------------------------');
    console.log(html.replace(/<[^>]*>/g, '')); // Remove HTML tags para log
    console.log('====================================');
    return { success: true, simulated: true };
  }

  try {
    const { data, error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: [to],
      subject,
      html,
      text: text || html.replace(/<[^>]*>/g, '')
    });

    if (error) {
      console.error('Erro ao enviar email:', error);
      return { success: false, error };
    }

    console.log(`Email enviado com sucesso para ${to}:`, data?.id);
    return { success: true, id: data?.id };
  } catch (error) {
    console.error('Erro ao enviar email:', error);
    return { success: false, error };
  }
}

/**
 * Envia email de recuperação de senha
 */
export async function sendPasswordResetEmail(
  to: string,
  userName: string,
  resetLink: string
) {
  const subject = 'Recuperação de Senha - PekyShop';

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; background-color: #f5f5f5;">
  <div style="max-width: 600px; margin: 0 auto; padding: 40px 20px;">
    <div style="background-color: white; border-radius: 16px; padding: 40px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
      <!-- Header -->
      <div style="text-align: center; margin-bottom: 30px;">
        <h1 style="color: #0d9488; margin: 0; font-size: 28px;">PekyShop</h1>
        <p style="color: #6b7280; margin-top: 5px;">O Marketplace do Centro-Oeste</p>
      </div>
      
      <!-- Content -->
      <h2 style="color: #1f2937; margin-bottom: 16px;">Olá, ${userName}!</h2>
      
      <p style="color: #4b5563; line-height: 1.6; margin-bottom: 24px;">
        Recebemos uma solicitação para redefinir a senha da sua conta. 
        Clique no botão abaixo para criar uma nova senha:
      </p>
      
      <!-- Button -->
      <div style="text-align: center; margin: 32px 0;">
        <a href="${resetLink}" 
           style="display: inline-block; background-color: #0d9488; color: white; text-decoration: none; 
                  padding: 14px 32px; border-radius: 8px; font-weight: 600; font-size: 16px;">
          Redefinir Senha
        </a>
      </div>
      
      <p style="color: #6b7280; font-size: 14px; line-height: 1.6;">
        Se você não solicitou esta alteração, ignore este email. 
        Sua senha permanecerá a mesma.
      </p>
      
      <p style="color: #9ca3af; font-size: 13px; margin-top: 24px;">
        ⏱️ Este link expira em <strong>1 hora</strong>.
      </p>
      
      <!-- Footer -->
      <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 32px 0;">
      
      <p style="color: #9ca3af; font-size: 12px; text-align: center; margin: 0;">
        Se o botão não funcionar, copie e cole este link no navegador:<br>
        <a href="${resetLink}" style="color: #0d9488; word-break: break-all;">${resetLink}</a>
      </p>
    </div>
    
    <p style="color: #9ca3af; font-size: 11px; text-align: center; margin-top: 24px;">
      © 2026 PekyShop. Todos os direitos reservados.
    </p>
  </div>
</body>
</html>
`;

  return sendEmail({ to, subject, html });
}

/**
 * Envia email de boas-vindas ao novo usuário
 */
export async function sendWelcomeEmail(to: string, userName: string) {
  const subject = 'Bem-vindo ao PekyShop! 🎉';

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
</head>
<body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; background-color: #f5f5f5;">
  <div style="max-width: 600px; margin: 0 auto; padding: 40px 20px;">
    <div style="background-color: white; border-radius: 16px; padding: 40px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
      <div style="text-align: center; margin-bottom: 30px;">
        <h1 style="color: #0d9488; margin: 0; font-size: 28px;">🎉 Bem-vindo ao PekyShop!</h1>
      </div>
      
      <h2 style="color: #1f2937; margin-bottom: 16px;">Olá, ${userName}!</h2>
      
      <p style="color: #4b5563; line-height: 1.6;">
        Sua conta foi criada com sucesso! Agora você pode:
      </p>
      
      <ul style="color: #4b5563; line-height: 2;">
        <li>🛒 Comprar produtos incríveis</li>
        <li>💰 Aproveitar ofertas exclusivas</li>
        <li>📦 Acompanhar seus pedidos</li>
      </ul>
      
      <div style="text-align: center; margin: 32px 0;">
        <a href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}" 
           style="display: inline-block; background-color: #0d9488; color: white; text-decoration: none; 
                  padding: 14px 32px; border-radius: 8px; font-weight: 600;">
          Começar a Comprar
        </a>
      </div>
      
      <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 32px 0;">
      
      <p style="color: #9ca3af; font-size: 12px; text-align: center;">
        © 2026 PekyShop. Todos os direitos reservados.
      </p>
    </div>
  </div>
</body>
</html>
`;

  return sendEmail({ to, subject, html });
}
