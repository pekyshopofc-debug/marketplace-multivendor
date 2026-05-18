import { NextRequest, NextResponse } from 'next/server';
import supabase from '@/lib/db';

export async function POST(request: NextRequest) {
    try {
        const { code } = await request.json();

        if (!code) {
            return NextResponse.json({ error: 'Código inválido' }, { status: 400 });
        }

        // Fetch voucher
        const { data: voucher, error } = await supabase
            .from('vouchers')
            .select('*')
            .eq('code', code.toUpperCase())
            .eq('is_active', 1)
            .single();

        if (error || !voucher) {
            return NextResponse.json({ error: 'Cupom não encontrado ou inativo' }, { status: 404 });
        }

        // Check validity dates
        const now = new Date();
        if (voucher.valid_from && new Date(voucher.valid_from) > now) {
            return NextResponse.json({ error: 'Cupom ainda não é válido' }, { status: 400 });
        }
        if (voucher.valid_until && new Date(voucher.valid_until) < now) {
            return NextResponse.json({ error: 'Cupom expirado' }, { status: 400 });
        }

        // Check usage limits
        if (voucher.max_uses && voucher.current_uses >= voucher.max_uses) {
            return NextResponse.json({ error: 'Limite de uso do cupom atingido' }, { status: 400 });
        }

        // We need to know what kind of discount it gives.
        // The current schema has 'trial_days', but might be missing 'discount_value' and 'discount_type' (percentage/fixed) for checkout discounts.
        // I will assume for now we might need to alter the table or it uses description. 
        // Let's check schema again. The schema has `trial_days`. It seems vouchers were originally for subscription trials.
        // To support Checkout Discounts, we need: `discount_type` (percent/fixed) and `discount_value`.

        // Return voucher data (assuming we will add these columns via SQL script next)
        return NextResponse.json(voucher);

    } catch (e) {
        return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
    }
}
