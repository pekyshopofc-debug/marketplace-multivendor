-- 1. Upgrade Vouchers Table for Checkout Discounts
ALTER TABLE vouchers ADD COLUMN IF NOT EXISTS discount_type TEXT CHECK (discount_type IN ('percent', 'fixed'));
ALTER TABLE vouchers ADD COLUMN IF NOT EXISTS discount_value REAL;
ALTER TABLE vouchers ADD COLUMN IF NOT EXISTS min_order_amount REAL DEFAULT 0;

-- 2. Create Favorites Table
CREATE TABLE IF NOT EXISTS favorites (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
    product_id TEXT REFERENCES products(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, product_id)
);

-- Enable RLS for Favorites
ALTER TABLE favorites ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own favorites" 
ON favorites FOR SELECT 
USING (auth.uid()::text = user_id);

CREATE POLICY "Users can add favorites" 
ON favorites FOR INSERT 
WITH CHECK (auth.uid()::text = user_id);

CREATE POLICY "Users can remove favorites" 
ON favorites FOR DELETE 
USING (auth.uid()::text = user_id);
