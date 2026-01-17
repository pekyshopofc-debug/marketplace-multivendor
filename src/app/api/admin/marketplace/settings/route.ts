import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import getDb from '@/lib/db'

export async function GET() {
    try {
        const session = await getSession()
        if (!session || session.role !== 'admin') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const db = getDb()
        const res = await db.query('SELECT * FROM system_settings')
        const settings = res.rows

        // Convert array of settings to object key-value
        // SQLite might have been doing this automatically or the frontend expects array? 
        // Based on original code `db.prepare(...).all()`, it returned an array of objects.
        // Frontend likely iterates or reduces it. 
        // Wait, original code returned `settings` which is `[{key, value, ...}]`. This is fine.

        return NextResponse.json(settings)
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}

export async function POST(request: NextRequest) {
    try {
        const session = await getSession()
        if (!session || session.role !== 'admin') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const body = await request.json()
        const db = getDb() // This is the Pool
        const client = await db.connect() // Get a client for transaction

        try {
            await client.query('BEGIN')

            for (const [key, value] of Object.entries(body)) {
                await client.query(`
                    INSERT INTO system_settings (key, value, updated_at) 
                    VALUES ($1, $2, NOW()) 
                    ON CONFLICT (key) 
                    DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()
                `, [key, String(value)])
            }

            await client.query('COMMIT')
        } catch (e) {
            await client.query('ROLLBACK')
            throw e
        } finally {
            client.release()
        }

        return NextResponse.json({ success: true })
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}
