-- Add permissions column to store_employees
-- We use JSONB to store an array of permission strings e.g. ['pos', 'orders', 'products']

DO $$
BEGIN
    -- Check if table exists
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'store_employees') THEN
        
        -- Add permissions column if not exists
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'store_employees' AND column_name = 'permissions') THEN
            ALTER TABLE store_employees ADD COLUMN permissions JSONB DEFAULT '[]'::jsonb;
        END IF;

        -- Ensure ID has default generation if missing (fix potential ID issue)
        -- Note: Changing PK default is tricky if it's not set. We try to set it.
        -- Assuming uuid-ossp or pgcrypto extensions are enabled, or use gen_random_uuid in PG 13+
        ALTER TABLE store_employees ALTER COLUMN id SET DEFAULT gen_random_uuid();

    END IF;
END $$;
