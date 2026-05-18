import { NextResponse } from 'next/server'
import { supabase } from '@/lib/db'

export async function GET() {
    try {
        // Fetch settings
        const { data: settings } = await supabase
            .from('system_settings')
            .select('key, value')
            .in('key', ['asaas_api_key', 'asaas_mode', 'asaas_webhook_secret', 'marketplace_commission']);

        // Convert array to object
        const config: any = (settings || []).reduce((acc: any, curr: any) => {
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

        const upserts = []
        if (asaas_api_key !== undefined) upserts.push({ key: 'asaas_api_key', value: asaas_api_key, description: 'Chave de API do Asaas', type: 'string', updated_at: new Date().toISOString() })
        if (asaas_mode !== undefined) upserts.push({ key: 'asaas_mode', value: asaas_mode, description: 'Modo do Asaas (sandbox/production)', type: 'string', updated_at: new Date().toISOString() })
        if (asaas_webhook_secret !== undefined) upserts.push({ key: 'asaas_webhook_secret', value: asaas_webhook_secret, description: 'Segredo do Webhook Asaas', type: 'string', updated_at: new Date().toISOString() })
        if (marketplace_commission !== undefined) upserts.push({ key: 'marketplace_commission', value: String(marketplace_commission), description: 'Comissão do Marketplace (%)', type: 'number', updated_at: new Date().toISOString() })

        if (upserts.length > 0) {
            const { error } = await supabase
                .from('system_settings')
                .upsert(upserts, { onConflict: 'key' });

            if (error) throw error;
        }

        return NextResponse.json({ success: true })

    } catch (error) {
        console.error('Error saving payment settings:', error)
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}
