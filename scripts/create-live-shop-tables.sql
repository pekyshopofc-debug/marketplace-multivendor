-- Create live_shop_settings table
CREATE TABLE IF NOT EXISTS live_shop_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    store_id UUID REFERENCES stores(id) ON DELETE CASCADE UNIQUE,
    is_active BOOLEAN DEFAULT false,
    youtube_url TEXT,
    pix_discount INTEGER DEFAULT 0,
    notification_sound_url TEXT,
    fake_viewers_min INTEGER DEFAULT 50,
    fake_viewers_max INTEGER DEFAULT 500,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create live_shop_messages table
CREATE TABLE IF NOT EXISTS live_shop_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    store_id UUID REFERENCES stores(id) ON DELETE CASCADE,
    message TEXT NOT NULL,
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE live_shop_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE live_shop_messages ENABLE ROW LEVEL SECURITY;

-- Policies for live_shop_settings

-- Public can view active live shop settings
CREATE POLICY "Public can view active settings" 
ON live_shop_settings FOR SELECT 
USING (true);

-- Store owners can view their own settings
CREATE POLICY "Store owners can view own settings" 
ON live_shop_settings FOR SELECT 
USING (store_id IN (SELECT id FROM stores WHERE owner_id = auth.uid()));

-- Store owners can insert their own settings
CREATE POLICY "Store owners can insert own settings" 
ON live_shop_settings FOR INSERT 
WITH CHECK (store_id IN (SELECT id FROM stores WHERE owner_id = auth.uid()));

-- Store owners can update their own settings
CREATE POLICY "Store owners can update own settings" 
ON live_shop_settings FOR UPDATE 
USING (store_id IN (SELECT id FROM stores WHERE owner_id = auth.uid()));

-- Policies for live_shop_messages

-- Public can view messages for active live shops (or just all for simplicity if linked to store_id)
CREATE POLICY "Public can view messages" 
ON live_shop_messages FOR SELECT 
USING (true);

-- Store owners can manage messages
CREATE POLICY "Store owners can all messages" 
ON live_shop_messages FOR ALL 
USING (store_id IN (SELECT id FROM stores WHERE owner_id = auth.uid()));
