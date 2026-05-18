import { NextResponse } from 'next/server';
import { supabase } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { startOfDay, startOfWeek, startOfMonth, startOfYear, endOfDay } from 'date-fns';

export async function GET() {
    const session = await getSession();

    if (!session || !['seller', 'admin'].includes(session.role)) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        // 1. Get Store ID
        const { data: store, error: storeError } = await supabase
            .from('stores')
            .select('id')
            .eq('owner_id', session.id)
            .single();

        if (storeError || !store) {
            return NextResponse.json({ error: 'Store not found' }, { status: 404 });
        }

        const now = new Date();

        // Time ranges (start of period to end of today)
        const ranges = {
            today: { start: startOfDay(now).toISOString() },
            week: { start: startOfWeek(now, { weekStartsOn: 1 }).toISOString() },
            month: { start: startOfMonth(now).toISOString() },
            year: { start: startOfYear(now).toISOString() }
        };

        const stats: Record<string, number> = {
            today: 0,
            week: 0,
            month: 0,
            year: 0
        };

        // We fetch orders for the entire year to calculate aggregates in memory
        // or we could do multiple counts. For scalability, multiple filtered counts/sums are better.

        for (const [key, range] of Object.entries(ranges)) {
            const { data: orders, error: ordersError } = await supabase
                .from('orders')
                .select('grand_total')
                .eq('store_id', store.id)
                .gte('created_at', range.start)
                .lte('created_at', now.toISOString());

            if (ordersError) {
                console.error(`Error fetching orders for ${key}:`, ordersError);
                continue;
            }

            stats[key] = orders?.reduce((acc: number, order: any) => acc + Number(order.grand_total || 0), 0) || 0;
        }

        return NextResponse.json(stats);

    } catch (error) {
        console.error('Error fetching finance stats:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
