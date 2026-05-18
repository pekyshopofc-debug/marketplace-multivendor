-- Add Combine Delivery Active column to shipping_settings
ALTER TABLE shipping_settings ADD COLUMN IF NOT EXISTS combine_delivery_active BOOLEAN DEFAULT false;
