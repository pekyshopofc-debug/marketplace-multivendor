-- Create store_reviews table
-- Fixed: Changed UUID to TEXT to match existing tables which store UUIDs as TEXT
CREATE TABLE IF NOT EXISTS store_reviews (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  store_id TEXT REFERENCES stores(id) ON DELETE CASCADE,
  user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
  order_id TEXT REFERENCES orders(id),
  rating INTEGER CHECK (rating BETWEEN 1 AND 5),
  comment TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE store_reviews ENABLE ROW LEVEL SECURITY;

-- Policies for store_reviews
-- Drop existing policies if any to avoid errors on re-run
DROP POLICY IF EXISTS "Public store reviews are viewable by everyone" ON store_reviews;
DROP POLICY IF EXISTS "Users can create store reviews" ON store_reviews;

CREATE POLICY "Public store reviews are viewable by everyone" 
ON store_reviews FOR SELECT 
USING (true);

CREATE POLICY "Users can create store reviews" 
ON store_reviews FOR INSERT 
WITH CHECK (auth.uid()::text = user_id);

-- Optional: Prevent duplicate reviews for same order
-- CREATE UNIQUE INDEX IF NOT EXISTS idx_store_reviews_order ON store_reviews(order_id);
