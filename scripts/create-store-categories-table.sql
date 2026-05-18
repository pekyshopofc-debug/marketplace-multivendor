-- Create junction table to track which global categories a store has enabled
-- This replaces the logic where sellers created their own categories

CREATE TABLE IF NOT EXISTS store_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    store_id TEXT REFERENCES stores(id) ON DELETE CASCADE,
    category_id UUID REFERENCES categories(id) ON DELETE CASCADE,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE(store_id, category_id) -- Prevent duplicate entries for the same store/category pair
);

-- Index for faster lookups by store
CREATE INDEX IF NOT EXISTS idx_store_categories_store_id ON store_categories(store_id);

-- Comment
COMMENT ON TABLE store_categories IS 'Tracks which global categories are enabled for a specific store';
