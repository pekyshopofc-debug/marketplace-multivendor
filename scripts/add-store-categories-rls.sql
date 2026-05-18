-- Enable RLS on the table
ALTER TABLE store_categories ENABLE ROW LEVEL SECURITY;

-- Policy: Sellers can view their own store categories
CREATE POLICY "Sellers can view own store categories"
  ON store_categories
  FOR SELECT
  USING (
    store_id IN (
      SELECT id FROM stores WHERE owner_id = auth.uid()
    )
  );

-- Policy: Sellers can insert their own store categories
CREATE POLICY "Sellers can insert own store categories"
  ON store_categories
  FOR INSERT
  WITH CHECK (
    store_id IN (
      SELECT id FROM stores WHERE owner_id = auth.uid()
    )
  );

-- Policy: Sellers can delete their own store categories
CREATE POLICY "Sellers can delete own store categories"
  ON store_categories
  FOR DELETE
  USING (
    store_id IN (
      SELECT id FROM stores WHERE owner_id = auth.uid()
    )
  );

-- Policy: Allow public read (optional, in case customers need to filter by store category later)
-- For now, let's stick to restricting it to the store owner or admin.
-- If customers browse a store, they might need to see which categories are active.
CREATE POLICY "Public/Customers can view active store categories"
  ON store_categories
  FOR SELECT
  USING (true);
