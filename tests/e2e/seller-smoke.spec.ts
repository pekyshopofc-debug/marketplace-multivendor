import { test, expect } from '@playwright/test';

test.describe('Smoke Test - Seller Dashboard', () => {

    test('Login and Access Dashboard', async ({ page }) => {
        // 1. Acessar a página de login
        await page.goto('/login');
        await expect(page).toHaveTitle(/PekyShop/);

        // 2. Preencher credenciais (Use variáveis de ambiente ou altere aqui)
        const email = process.env.TEST_SELLER_EMAIL || 'lojista@teste.com';
        const password = process.env.TEST_SELLER_PASSWORD || '123546';

        console.log(`Tentando login com: ${email}`);

        // Preencher formulário
        await page.fill('input[type="email"]', email);
        await page.fill('input[type="password"]', password);

        // 3. Clicar em Entrar
        await page.click('button[type="submit"]');

        // Check for error message
        const errorToast = page.locator('.sonner-toast-error'); // Assuming Sonner uses this class or typical toast text
        // Or check for text "Email ou senha incorretos"
        try {
            await expect(page.getByText('Email ou senha incorretos')).toBeVisible({ timeout: 2000 });
            throw new Error('Login falhou: Email ou senha incorretos');
        } catch (e) {
            // Ignore timeout error (means no error message appeared)
            if ((e as Error).message?.includes('Login falhou')) throw e;
        }

        // 4. Validar redirecionamento e Dashboard
        // Aguarda redirecionamento para /seller/dashboard
        await expect(page).toHaveURL(/.*\/seller.*/, { timeout: 15000 });

        // Validar presença de elemento genérico do painel (Sidebar ou Header)
        // O layout tem <header> e <aside> (Sidebar)
        await expect(page.locator('main')).toBeVisible();
    });

});
