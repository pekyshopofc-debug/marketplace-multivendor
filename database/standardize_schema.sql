-- ==============================================================================
-- MIGRATION: STANDARDIZE SCHEMA TYPES
-- DESCRIÇÃO: Converte tipos legados do SQLite (REAL, INTEGER flags) para 
--            tipos nativos do PostgreSQL (DECIMAL, BOOLEAN).
-- DATA: 2026-01-24
-- ==============================================================================

BEGIN;

-- 1. PLANOS (PLANS)
-- Dinheiro
ALTER TABLE plans ALTER COLUMN monthly_price TYPE DECIMAL(10,2);
ALTER TABLE plans ALTER COLUMN quarterly_price TYPE DECIMAL(10,2);
ALTER TABLE plans ALTER COLUMN semiannual_price TYPE DECIMAL(10,2);
ALTER TABLE plans ALTER COLUMN annual_price TYPE DECIMAL(10,2);
-- Booleanos (0/1 -> false/true)
ALTER TABLE plans ALTER COLUMN has_featured_products TYPE BOOLEAN USING has_featured_products::boolean;
ALTER TABLE plans ALTER COLUMN has_priority_support TYPE BOOLEAN USING has_priority_support::boolean;
ALTER TABLE plans ALTER COLUMN can_have_team_members TYPE BOOLEAN USING can_have_team_members::boolean;
ALTER TABLE plans ALTER COLUMN can_customize_domain TYPE BOOLEAN USING can_customize_domain::boolean;
ALTER TABLE plans ALTER COLUMN is_active TYPE BOOLEAN USING is_active::boolean;
-- Set defaults for booleans
ALTER TABLE plans ALTER COLUMN has_featured_products SET DEFAULT false;
ALTER TABLE plans ALTER COLUMN has_priority_support SET DEFAULT false;
ALTER TABLE plans ALTER COLUMN can_have_team_members SET DEFAULT false;
ALTER TABLE plans ALTER COLUMN can_customize_domain SET DEFAULT false;
ALTER TABLE plans ALTER COLUMN is_active SET DEFAULT true;

-- 2. VOUCHERS
-- Booleanos
ALTER TABLE vouchers ALTER COLUMN is_active TYPE BOOLEAN USING is_active::boolean;
ALTER TABLE vouchers ALTER COLUMN is_active SET DEFAULT true;

-- 3. CATEGORIAS (CATEGORIES)
-- Booleanos
ALTER TABLE categories ALTER COLUMN is_active TYPE BOOLEAN USING is_active::boolean;
ALTER TABLE categories ALTER COLUMN is_active SET DEFAULT true;

-- 4. PRODUTOS (PRODUCTS)
-- Dinheiro
ALTER TABLE products ALTER COLUMN price TYPE DECIMAL(10,2);
ALTER TABLE products ALTER COLUMN compare_at_price TYPE DECIMAL(10,2);
ALTER TABLE products ALTER COLUMN cost_price TYPE DECIMAL(10,2);
-- Ratings (Melhor precisão)
ALTER TABLE products ALTER COLUMN rating TYPE DECIMAL(3,2);
-- Booleanos
ALTER TABLE products ALTER COLUMN track_inventory TYPE BOOLEAN USING track_inventory::boolean;
ALTER TABLE products ALTER COLUMN allow_backorder TYPE BOOLEAN USING allow_backorder::boolean;
ALTER TABLE products ALTER COLUMN is_featured TYPE BOOLEAN USING is_featured::boolean;
-- Se a coluna is_live_shop existir (adicionada dinamicamente antes)
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'products' AND column_name = 'is_live_shop') THEN
        ALTER TABLE products ALTER COLUMN is_live_shop TYPE BOOLEAN USING is_live_shop::boolean;
        ALTER TABLE products ALTER COLUMN is_live_shop SET DEFAULT false;
    END IF;
END $$;
-- Set defaults
ALTER TABLE products ALTER COLUMN track_inventory SET DEFAULT true;
ALTER TABLE products ALTER COLUMN allow_backorder SET DEFAULT false;
ALTER TABLE products ALTER COLUMN is_featured SET DEFAULT false;

-- 5. ASSINATURAS (SUBSCRIPTIONS)
-- Dinheiro
ALTER TABLE subscriptions ALTER COLUMN amount TYPE DECIMAL(10,2);
-- Booleanos
ALTER TABLE subscriptions ALTER COLUMN auto_renew TYPE BOOLEAN USING auto_renew::boolean;
ALTER TABLE subscriptions ALTER COLUMN auto_renew SET DEFAULT true;

-- 6. LOJAS (STORES)
-- Rating (Melhor precisão)
ALTER TABLE stores ALTER COLUMN rating TYPE DECIMAL(3,2);

-- 7. MARKETPLACE BANNERS
-- Booleanos
ALTER TABLE marketplace_banners ALTER COLUMN is_active TYPE BOOLEAN USING is_active::boolean;
ALTER TABLE marketplace_banners ALTER COLUMN is_active SET DEFAULT true;

-- 8. PROVA SOCIAL (SOCIAL PROOF)
-- Booleanos
ALTER TABLE social_proof ALTER COLUMN is_active TYPE BOOLEAN USING is_active::boolean;
ALTER TABLE social_proof ALTER COLUMN is_active SET DEFAULT true;

COMMIT;

-- ==============================================================================
-- FIM DA MIGRAÇÃO
-- ==============================================================================
