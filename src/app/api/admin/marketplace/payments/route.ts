import { NextResponse } from 'next/server'
import getDb from '@/lib/db' // Adjusted import path to match project structure

export async function GET() {
    try {
        const db = getDb()

        // Fetch settings individually or using a WHERE IN clause if preferred
        const settings = db.prepare(`
            SELECT key, value 
            FROM system_settings 
            WHERE key IN ('asaas_api_key', 'asaas_mode', 'asaas_webhook_secret', 'marketplace_commission')
        `).all() as any[]

        // Convert array to object
        const config = settings.reduce((acc, curr) => {
            acc[curr.key] = curr.value
            return acc
        }, {})

        return NextResponse.json({
            asaas_api_key: config.asaas_api_key || '',
            asaas_mode: config.asaas_mode || 'sandbox',
            asaas_webhook_secret: config.asaas_webhook_secret || '',
            marketplace_commission: Number(config.marketplace_commission) || 10
        })

    } catch (error) {
        console.error('Error fetching payment settings:', error)
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json()
        const { asaas_api_key, asaas_mode, asaas_webhook_secret, marketplace_commission } = body

        const db = getDb()

        const upsert = db.prepare(`
            INSERT INTO system_settings (key, value, description, type)
            VALUES (?, ?, ?, ?)
            ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = CURRENT_TIMESTAMP
        `)

        const transaction = db.transaction(() => {
            if (asaas_api_key !== undefined) upsert.run('asaas_api_key', asaas_api_key, 'Chave de API do Asaas', 'string')
            if (asaas_mode !== undefined) upsert.run('asaas_mode', asaas_mode, 'Modo do Asaas (sandbox/production)', 'string')
            if (asaas_webhook_secret !== undefined) upsert.run('asaas_webhook_secret', asaas_webhook_secret, 'Segredo do Webhook Asaas', 'string')
            if (marketplace_commission !== undefined) upsert.run('marketplace_commission', String(marketplace_commission), 'Comissão do Marketplace (%)', 'number')
        })

        transaction()

        return NextResponse.json({ success: true })

    } catch (error) {
        console.error('Error saving payment settings:', error)
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}
