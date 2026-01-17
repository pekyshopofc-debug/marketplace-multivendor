import getDb from '@/lib/db'
import VouchersManager from './components/VouchersManager'

export default async function VouchersPage() {
    const db = getDb()

    // Buscar vouchers com info do plano
    const query = `
        SELECT v.*, p.name as plan_name 
        FROM vouchers v
        LEFT JOIN plans p ON v.plan_id = p.id
        ORDER BY v.created_at DESC
    `
    const vouchers = db.prepare(query).all() as any[]

    // Sanitizar dados para props
    const sanitizedVouchers = vouchers.map(v => ({
        ...v,
        max_uses: v.max_uses,
        trial_days: v.trial_days,
        current_uses: v.current_uses,
        valid_until: v.valid_until,
        is_active: Boolean(v.is_active),
        created_at: v.created_at
    }))

    return <VouchersManager initialVouchers={sanitizedVouchers} />
}
