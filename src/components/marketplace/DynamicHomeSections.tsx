import { supabase } from '@/lib/db'
import { SectionProductRow } from './SectionProductRow'

// Force dynamic because we fetch sections from DB
export const dynamic = 'force-dynamic'

async function getSections() {
    const { data } = await supabase
        .from('homepage_sections')
        .select('*')
        .eq('is_active', true)
        .order('order_index', { ascending: true })

    return data || []
}

async function getProductsForSection(config: any) {
    let query = supabase.from('products')
        .select(`*, stores!inner(*)`)
        .eq('stores.status', 'active')

    // Sort
    if (config.sort === 'price_asc') query = query.order('price', { ascending: true })
    else if (config.sort === 'price_desc') query = query.order('price', { ascending: false })
    else if (config.sort === 'created_at_desc') query = query.order('created_at', { ascending: false })
    // Default or priority

    // Limit
    if (config.limit) query = query.limit(config.limit)

    const { data } = await query
    return data || []
}

export async function DynamicHomeSections() {
    const sections = await getSections()

    // Fetch data for all sections parallelly
    const sectionsWithData = await Promise.all(
        sections.map(async (section) => {
            if (section.type === 'featured_products') {
                const products = await getProductsForSection(section.configuration)
                return { ...section, products }
            }
            return section
        })
    )

    return (
        <div className="space-y-4">
            {sectionsWithData.map((section) => {
                if (section.type === 'featured_products') {
                    return (
                        <SectionProductRow
                            key={section.id}
                            title={section.title}
                            products={section.products}
                        />
                    )
                }
                return null
            })}
        </div>
    )
}
