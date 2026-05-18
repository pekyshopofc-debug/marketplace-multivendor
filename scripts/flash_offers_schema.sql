-- Add Flash Sale columns to products table
ALTER TABLE products ADD COLUMN flash_sale_price REAL;
ALTER TABLE products ADD COLUMN flash_sale_end_at DATETIME;
ALTER TABLE products ADD COLUMN is_flash_sale_active BOOLEAN DEFAULT 0;

-- Index for faster filtering on homepage
CREATE INDEX IF NOT EXISTS idx_products_flash_sale ON products(is_flash_sale_active, flash_sale_end_at);
