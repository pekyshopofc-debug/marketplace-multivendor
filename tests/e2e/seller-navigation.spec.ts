import { test, expect } from '@playwright/test';

// Define the menu items to test based on Sidebar.tsx
const menuItems = [
    { label: 'Dashboard', href: '/seller/dashboard' },
    { label: 'PDV', href: '/seller/pos' },
    { label: 'Produtos', href: '/seller/products' },
    { label: 'Categorias', href: '/seller/categories' },
    { label: 'Itens Base', href: '/seller/base-items' },
    { label: 'Pedidos', href: '/seller/orders' },
    { label: 'Funcionários', href: '/seller/employees' },
    { label: 'Entregas', href: '/seller/shipping' },
    { label: 'Financeiro', href: '/seller/finance' },
    { label: 'Estatísticas', href: '/seller/stats' },
    { label: 'Minha Loja', href: '/seller/settings' },
    { label: 'Configurações de Frete', href: '/seller/shipping-settings' },
    { label: 'Config. Impressão', href: '/seller/print-settings' },
    { label: 'Live Shop', href: '/seller/live-shop' },
    { label: 'Config. Legais', href: '/seller/legal-settings' },
    { label: 'Ofertas Relâmpago', href: '/seller/flash-offers' },
    // { label: 'Assistente IA', href: '/seller/ai-assistant' }, // Skipping AI for now as it might be beta
];

test.describe('Seller Dashboard Navigation', () => {

    test.beforeEach(async ({ page }) => {
        // Login before each test (recalling state could be optimized but sticking to simple for now)
        await page.goto('/login');
        const email = process.env.TEST_SELLER_EMAIL || 'lojista@teste.com';
        const password = process.env.TEST_SELLER_PASSWORD || '123546';

        await page.fill('input[type="email"]', email);
        await page.fill('input[type="password"]', password);
        await page.click('button[type="submit"]');
        await expect(page).toHaveURL(/.*\/seller.*/, { timeout: 15000 });
    });

    for (const item of menuItems) {
        test(`Should load page: ${item.label}`, async ({ page }) => {
            console.log(`Navigating to ${item.label} (${item.href})...`);

            // Navigate directly or click sidebar?
            // Testing direct navigation to ensure route works
            await page.goto(item.href);

            // Assertions
            // 1. URL should match
            await expect(page).toHaveURL(new RegExp(item.href));

            // 2. Main content should be visible
            // The layout.tsx has a <main> tag.
            await expect(page.locator('main')).toBeVisible();

            // 3. Check for obvious errors
            const bodyText = await page.locator('body').innerText();
            expect(bodyText).not.toContain('404');
            expect(bodyText).not.toContain('This page could not be found');
            expect(bodyText).not.toContain('Internal Server Error');

            // 4. For 'Minha Loja', verify specific element if possible
            if (item.label === 'Minha Loja') {
                // Settings page usually has a form or heading
                // Looking for 'Configurações' or 'Minha Loja' heading
                // Trying a generic wait for now
                await page.waitForLoadState('networkidle');
            }
        });
    }
});
