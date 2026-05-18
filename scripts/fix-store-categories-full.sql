-- 1. Create junction table (if not exists)
CREATE TABLE IF NOT EXISTS store_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    store_id TEXT REFERENCES stores(id) ON DELETE CASCADE,
    category_id TEXT REFERENCES categories(id) ON DELETE CASCADE,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE(store_id, category_id)
);

-- 2. Create index
CREATE INDEX IF NOT EXISTS idx_store_categories_store_id ON store_categories(store_id);

-- 3. Enable RLS
ALTER TABLE store_categories ENABLE ROW LEVEL SECURITY;

-- 4. Drop existing policies to avoid conflicts
DROP POLICY IF EXISTS "Sellers can view own store categories" ON store_categories;
DROP POLICY IF EXISTS "Sellers can insert own store categories" ON store_categories;
DROP POLICY IF EXISTS "Sellers can delete own store categories" ON store_categories;

-- 5. Re-create policies

-- Policy: Sellers can view their own store categories
CREATE POLICY "Sellers can view own store categories"
  ON store_categories
  FOR SELECT
  USING (
    store_id IN (
      SELECT id FROM stores WHERE owner_id = auth.uid()::text
    )
  );

-- Policy: Sellers can insert their own store categories
CREATE POLICY "Sellers can insert own store categories"
  ON store_categories
  FOR INSERT
  WITH CHECK (
    store_id IN (
      SELECT id FROM stores WHERE owner_id = auth.uid()::text
    )
  );

-- Policy: Sellers can delete their own store categories
CREATE POLICY "Sellers can delete own store categories"
  ON store_categories
  FOR DELETE
  USING (
    store_id IN (
      SELECT id FROM stores WHERE owner_id = auth.uid()::text
    )
  );
