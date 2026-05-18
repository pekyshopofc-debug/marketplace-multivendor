-- Enable RLS
ALTER TABLE live_shop_settings ENABLE ROW LEVEL SECURITY;

-- Allow public read access to active status
CREATE POLICY "Public can view live settings"
ON live_shop_settings FOR SELECT
USING (true);
