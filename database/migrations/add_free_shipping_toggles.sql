-- Add Free Shipping Active toggles
ALTER TABLE shipping_settings ADD COLUMN IF NOT EXISTS local_free_shipping_active BOOLEAN DEFAULT false;
ALTER TABLE shipping_settings ADD COLUMN IF NOT EXISTS national_free_shipping_active BOOLEAN DEFAULT false;
