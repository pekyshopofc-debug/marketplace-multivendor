import { NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { supabase } from '@/lib/db'

interface Plan {
    id: string
    monthly_price: number
    quarterly_price: number
    semiannual_price: number
    annual_price: number
    is_active: number
}

interface Voucher {
    id: string
    code: string
    trial_days: number
    max_uses: number
    current_uses: number
    is_active: number
    valid_until: string | null
}

export async function POST(
    request: Request,
    { params }: { params: { storeId: string } }
) {
    try {
        const session = await getSession()
        if (!session || session.role !== 'admin') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const { planId, period, voucherCode } = await request.json()

        if (!planId || !period) {
            return NextResponse.json(
                { error: 'Plan ID and period are required' },
                { status: 400 }
            )
        }

        // Verificar se a loja existe
        const { data: store } = await supabase
            .from('stores')
            .select('id')
            .eq('id', params.storeId)
            .single();

        if (!store) {
            return NextResponse.json({ error: 'Store not found' }, { status: 404 })
        }

        // Verificar se o plano existe e está ativo
        const { data: plan } = await supabase
            .from('plans')
            .select('*')
            .eq('id', planId)
            .eq('is_active', 1)
            .single() as { data: Plan | null, error: any };

        if (!plan) {
            return NextResponse.json({ error: 'Plan not found or inactive' }, { status: 404 })
        }

        // Calcular o preço baseado no período
        let amount: number
        switch (period) {
            case 'monthly':
                amount = plan.monthly_price
                break
            case 'quarterly':
                amount = plan.quarterly_price
                break
            case 'semiannual':
                amount = plan.semiannual_price
                break
            case 'annual':
                amount = plan.annual_price
                break
            default:
                return NextResponse.json({ error: 'Invalid period' }, { status: 400 })
        }

        let voucherId = null
        let trialEndsAt = null
        let status = 'active'
        let voucherToUpdate = null

        // Se um voucher foi fornecido, validar e aplicar
        if (voucherCode) {
            // Check voucher validity
            const { data: voucher } = await supabase
                .from('vouchers')
                .select('*')
                .eq('code', voucherCode)
                .eq('is_active', 1)
                // .gt('valid_until', new Date().toISOString()) // Can't easily mix OR NULL in one filter string for GT. 
                // We'll filter date in JS or complex query.
                // Supabase filter: valid_until is null OR valid_until > now.
                // .or(`valid_until.is.null,valid_until.gt.${new Date().toISOString()}`)
                .single() as { data: Voucher | null, error: any };

            // Re-check date logic carefully
            // if voucher valid_until is set check it.
            let isValidDate = true;
            if (voucher && (voucher as any).valid_until) {
                if (new Date((voucher as any).valid_until) < new Date()) {
                    isValidDate = false;
                }
            }

            if (!voucher || !isValidDate) {
                return NextResponse.json({ error: 'Invalid or expired voucher' }, { status: 400 })
            }

            // Verificar número de usos
            if (voucher.max_uses && voucher.current_uses >= voucher.max_uses) {
                return NextResponse.json({ error: 'Voucher usage limit reached' }, { status: 400 })
            }

            voucherId = voucher.id
            status = 'trial'
            voucherToUpdate = voucher

            // Calcular trial_ends_at
            const trialDays = voucher.trial_days || 7
            const trialEnd = new Date()
            trialEnd.setDate(trialEnd.getDate() + trialDays)
            trialEndsAt = trialEnd.toISOString()
        }

        // Calcular período de assinatura
        const now = new Date()
        const periodEnd = new Date(now)

        switch (period) {
            case 'monthly':
                periodEnd.setMonth(periodEnd.getMonth() + 1)
                break
            case 'quarterly':
                periodEnd.setMonth(periodEnd.getMonth() + 3)
                break
            case 'semiannual':
                periodEnd.setMonth(periodEnd.getMonth() + 6)
                break
            case 'annual':
                periodEnd.setFullYear(periodEnd.getFullYear() + 1)
                break
        }

        // 1. Criar assinatura
        const { data: subscription, error: subError } = await supabase
            .from('subscriptions')
            .insert({
                store_id: params.storeId,
                plan_id: planId,
                status,
                period,
                started_at: new Date().toISOString(),
                current_period_start: new Date().toISOString(),
                current_period_end: periodEnd.toISOString(),
                trial_ends_at: trialEndsAt,
                amount,
                voucher_id: voucherId
            })
            .select()
            .single();

        if (subError) throw subError;

        // 2. Ativar a loja
        const { error: storeError } = await supabase
            .from('stores')
            .update({
                status: 'active',
                approved_at: new Date().toISOString(),
                approved_by: session.id
            })
            .eq('id', params.storeId);

        if (storeError) {
            // Try to rollback subscription?
            await supabase.from('subscriptions').delete().eq('id', subscription.id);
            throw storeError;
        }

        // 3. Incrementar uso do voucher (se houver)
        if (voucherToUpdate) {
            await supabase
                .from('vouchers')
                .update({ current_uses: voucherToUpdate.current_uses + 1 })
                .eq('id', voucherToUpdate.id);
        }

        return NextResponse.json({
            success: true,
            message: voucherCode ? 'Store activated with voucher' : 'Store activated successfully',
            subscriptionId: subscription.id,
            status
        })
    } catch (error: any) {
        console.error('Error activating store:', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}
