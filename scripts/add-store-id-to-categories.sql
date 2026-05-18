-- Add store_id column to categories table (TEXT type to match stores.id)
ALTER TABLE categories 
ADD COLUMN IF NOT EXISTS store_id TEXT REFERENCES stores(id);

-- Create an index for better performance
CREATE INDEX IF NOT EXISTS idx_categories_store_id ON categories(store_id);

-- Comment to explain the column
COMMENT ON COLUMN categories.store_id IS 'ID of the store that owns this category. If NULL, it is a global category.';
