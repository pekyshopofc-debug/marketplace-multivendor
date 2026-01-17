import { NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import Database from 'better-sqlite3'
import path from 'path'
import { v4 as uuidv4 } from 'uuid'

const dbPath = path.join(process.cwd(), 'database', 'marketplace.db')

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

        const db = new Database(dbPath)

        // Verificar se a loja existe
        const store = db.prepare('SELECT * FROM stores WHERE id = ?').get(params.storeId)
        if (!store) {
            return NextResponse.json({ error: 'Store not found' }, { status: 404 })
        }

        // Verificar se o plano existe e está ativo
        const plan = db.prepare('SELECT * FROM plans WHERE id = ? AND is_active = 1').get(planId) as Plan | undefined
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

        // Se um voucher foi fornecido, validar e aplicar
        if (voucherCode) {
            const voucher = db.prepare(`
                SELECT * FROM vouchers 
                WHERE code = ? 
                AND is_active = 1 
                AND (valid_until IS NULL OR valid_until > datetime('now'))
            `).get(voucherCode) as Voucher | undefined

            if (!voucher) {
                return NextResponse.json({ error: 'Invalid or expired voucher' }, { status: 400 })
            }

            // Verificar número de usos
            if (voucher.max_uses && voucher.current_uses >= voucher.max_uses) {
                return NextResponse.json({ error: 'Voucher usage limit reached' }, { status: 400 })
            }

            voucherId = voucher.id
            status = 'trial'

            // Calcular trial_ends_at
            const trialDays = voucher.trial_days || 7
            const trialEnd = new Date()
            trialEnd.setDate(trialEnd.getDate() + trialDays)
            trialEndsAt = trialEnd.toISOString()

            // Incrementar o contador de usos do voucher
            db.prepare('UPDATE vouchers SET current_uses = current_uses + 1 WHERE id = ?').run(voucher.id)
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

        // Criar assinatura
        const subscriptionId = uuidv4()
        db.prepare(`
            INSERT INTO subscriptions (
                id, store_id, plan_id, status, period, 
                started_at, current_period_start, current_period_end,
                trial_ends_at, amount, voucher_id
            ) VALUES (?, ?, ?, ?, ?, datetime('now'), datetime('now'), ?, ?, ?, ?)
        `).run(
            subscriptionId,
            params.storeId,
            planId,
            status,
            period,
            periodEnd.toISOString(),
            trialEndsAt,
            amount,
            voucherId
        )

        // Ativar a loja
        db.prepare(`
            UPDATE stores 
            SET status = 'active', 
                approved_at = datetime('now'),
                approved_by = ?
            WHERE id = ?
        `).run(session.id, params.storeId)

        db.close()

        return NextResponse.json({
            success: true,
            message: voucherCode ? 'Store activated with voucher' : 'Store activated successfully',
            subscriptionId,
            status
        })
    } catch (error: any) {
        console.error('Error activating store:', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}
