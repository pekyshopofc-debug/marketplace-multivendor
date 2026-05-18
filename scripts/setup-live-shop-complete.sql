-- 1. Add is_live_shop column to products if it doesn't exist
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'products' AND column_name = 'is_live_shop') THEN 
        ALTER TABLE products ADD COLUMN is_live_shop INTEGER DEFAULT 0; 
        CREATE INDEX idx_products_is_live_shop ON products(is_live_shop);
    END IF; 
END $$;

-- 2. Create live_shop_settings table
-- Note: store_id references stores(id) which is TEXT, not UUID
CREATE TABLE IF NOT EXISTS live_shop_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    store_id TEXT REFERENCES stores(id) ON DELETE CASCADE UNIQUE,
    is_active BOOLEAN DEFAULT false,
    youtube_url TEXT,
    pix_discount INTEGER DEFAULT 0,
    notification_sound_url TEXT,
    fake_viewers_min INTEGER DEFAULT 50,
    fake_viewers_max INTEGER DEFAULT 500,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Create live_shop_messages table
CREATE TABLE IF NOT EXISTS live_shop_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    store_id TEXT REFERENCES stores(id) ON DELETE CASCADE,
    message TEXT NOT NULL,
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Enable RLS
ALTER TABLE live_shop_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE live_shop_messages ENABLE ROW LEVEL SECURITY;

-- 5. Policies for live_shop_settings

-- Drop existing policies to ensure clean state
DROP POLICY IF EXISTS "Public can view active settings" ON live_shop_settings;
DROP POLICY IF EXISTS "Store owners can view own settings" ON live_shop_settings;
DROP POLICY IF EXISTS "Store owners can insert own settings" ON live_shop_settings;
DROP POLICY IF EXISTS "Store owners can update own settings" ON live_shop_settings;

-- Public can view active live shop settings
CREATE POLICY "Public can view active settings" 
ON live_shop_settings FOR SELECT 
USING (true);

-- Store owners can view their own settings
-- Note: auth.uid() returns uuid, casting to text for comparison with owner_id (text)
CREATE POLICY "Store owners can view own settings" 
ON live_shop_settings FOR SELECT 
USING (store_id IN (SELECT id FROM stores WHERE owner_id = auth.uid()::text));

-- Store owners can insert their own settings
CREATE POLICY "Store owners can insert own settings" 
ON live_shop_settings FOR INSERT 
WITH CHECK (store_id IN (SELECT id FROM stores WHERE owner_id = auth.uid()::text));

-- Store owners can update their own settings
CREATE POLICY "Store owners can update own settings" 
ON live_shop_settings FOR UPDATE 
USING (store_id IN (SELECT id FROM stores WHERE owner_id = auth.uid()::text));

-- 6. Policies for live_shop_messages

DROP POLICY IF EXISTS "Public can view messages" ON live_shop_messages;
DROP POLICY IF EXISTS "Store owners can all messages" ON live_shop_messages;

-- Public can view messages
CREATE POLICY "Public can view messages" 
ON live_shop_messages FOR SELECT 
USING (true);

-- Store owners can manage messages
CREATE POLICY "Store owners can all messages" 
ON live_shop_messages FOR ALL 
USING (store_id IN (SELECT id FROM stores WHERE owner_id = auth.uid()::text));
