-- Add Free Shipping Threshold columns to shipping_settings
ALTER TABLE shipping_settings ADD COLUMN IF NOT EXISTS local_free_shipping_threshold DECIMAL(10,2);
ALTER TABLE shipping_settings ADD COLUMN IF NOT EXISTS national_free_shipping_threshold DECIMAL(10,2);
