import { supabase } from '@/lib/db'
import VouchersManager from './components/VouchersManager'

export default async function VouchersPage() {
    // Buscar vouchers com info do plano
    // NOTE: 'plans' relation must exist in Supabase.
    // Assuming schema-postgres.sql handles FKs correctly Supabase auto-detects relations.
    const { data: vouchers, error } = await supabase
        .from('vouchers')
        .select(`
            *,
            plans (name)
        `)
        .order('created_at', { ascending: false });

    // Flatten result if needed
    const safeVouchers = vouchers ? vouchers.map((v: any) => ({
        ...v,
        plan_name: v.plans?.name,
        plans: undefined
    })) : [];

    // The rest of the code expects 'vouchers' array. 
    // We already have it as safeVouchers.
    // Override the next lines.

    // Sanitizar dados para props
    const sanitizedVouchers = safeVouchers.map(v => ({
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
