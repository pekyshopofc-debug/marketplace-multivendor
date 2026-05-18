import { supabase } from '@/lib/db'
import PlansManager from './components/PlansManager'

export default async function PlansPage() {
    // Buscar todos os planos
    const { data: plans } = await supabase
        .from('plans')
        .select('*')
        .order('display_order', { ascending: true });

    // Fallback if needed
    const safePlans = plans || [];

    // Converter dados para garantir compatibilidade
    const sanitizedPlans = safePlans.map(p => ({
        ...p,
        monthly_price: p.monthly_price,
        quarterly_price: p.quarterly_price,
        semiannual_price: p.semiannual_price,
        annual_price: p.annual_price,
        has_featured_products: Boolean(p.has_featured_products),
        has_priority_support: Boolean(p.has_priority_support),
        can_have_team_members: Boolean(p.can_have_team_members),
        can_customize_domain: Boolean(p.can_customize_domain),
        is_active: Boolean(p.is_active)
    }))

    return <PlansManager initialPlans={sanitizedPlans} />
}
