-- Enable RLS on products table (if not already)
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

-- Allow public read access (for anon users browsing the store page)
CREATE POLICY "Public can view active products"
ON products FOR SELECT
USING (status = 'published');

-- Enable RLS for categories and allow public view
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view categories"
ON categories FOR SELECT
USING (true);
