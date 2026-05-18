-- Add Foreign Key if missing
ALTER TABLE order_items 
DROP CONSTRAINT IF EXISTS order_items_order_id_fkey;

ALTER TABLE order_items
ADD CONSTRAINT order_items_order_id_fkey
FOREIGN KEY (order_id)
REFERENCES orders(id)
ON DELETE CASCADE;

-- Reload Schema Cache (Supabase specific, normally done by UI, but creating a view/function triggers it)
NOTIFY pgrst, 'reload config';
