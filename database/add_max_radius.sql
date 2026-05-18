
-- Add max_delivery_radius column to shipping_settings table
ALTER TABLE shipping_settings ADD COLUMN IF NOT EXISTS max_delivery_radius INTEGER DEFAULT 50;
