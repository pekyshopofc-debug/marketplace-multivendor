-- Add is_live_shop column to products table
ALTER TABLE products ADD COLUMN IF NOT EXISTS is_live_shop INTEGER DEFAULT 0;

-- Index for faster filtering
CREATE INDEX IF NOT EXISTS idx_products_is_live_shop ON products(is_live_shop);
