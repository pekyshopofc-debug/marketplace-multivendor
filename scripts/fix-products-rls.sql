-- Enable RLS on products table (if not already)
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

-- Allow public read access (for anon users browsing the store page)
CREATE POLICY "Public can view active products"
ON products FOR SELECT
USING (is_active = true);

-- Ensure categories are also visible if fetched via Join
CREATE POLICY "Public can view categories"
ON categories FOR SELECT
USING (true);
