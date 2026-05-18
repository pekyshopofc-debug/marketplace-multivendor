-- ============================================
-- MARKETPLACE MULTIVENDOR - SCHEMA POSTGRESQL
-- (Convertido de SQLite)
-- ============================================

-- TABELA: users
CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'seller' CHECK(role IN ('admin', 'seller', 'customer')),
    full_name TEXT NOT NULL,
    cpf_cnpj TEXT UNIQUE,
    phone TEXT,
    avatar_url TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- TABELA: plans
CREATE TABLE IF NOT EXISTS plans (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    description TEXT,
    product_limit INTEGER NOT NULL,
    image_per_product_limit INTEGER NOT NULL,
    has_featured_products INTEGER DEFAULT 0,
    has_priority_support INTEGER DEFAULT 0,
    can_have_team_members INTEGER DEFAULT 0,
    can_customize_domain INTEGER DEFAULT 0,
    monthly_price REAL NOT NULL,
    quarterly_price REAL,
    semiannual_price REAL,
    annual_price REAL,
    quarterly_discount INTEGER DEFAULT 5,
    semiannual_discount INTEGER DEFAULT 10,
    annual_discount INTEGER DEFAULT 20,
    is_active INTEGER DEFAULT 1,
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- TABELA: vouchers
CREATE TABLE IF NOT EXISTS vouchers (
    id TEXT PRIMARY KEY,
    code TEXT UNIQUE NOT NULL,
    description TEXT,
    trial_days INTEGER NOT NULL DEFAULT 7,
    max_uses INTEGER,
    current_uses INTEGER DEFAULT 0,
    valid_from TIMESTAMP DEFAULT NOW(),
    valid_until TIMESTAMP,
    is_active INTEGER DEFAULT 1,
    created_by TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    FOREIGN KEY (created_by) REFERENCES users(id)
);

-- TABELA: stores
CREATE TABLE IF NOT EXISTS stores (
    id TEXT PRIMARY KEY,
    owner_id TEXT NOT NULL,
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    description TEXT,
    logo_url TEXT,
    banner_url TEXT,
    email TEXT,
    phone TEXT,
    website TEXT,
    address_street TEXT,
    address_number TEXT,
    address_complement TEXT,
    address_neighborhood TEXT,
    address_city TEXT,
    address_state TEXT,
    address_zipcode TEXT,
    address_country TEXT DEFAULT 'Brasil',
    return_policy TEXT,
    shipping_policy TEXT,
    status TEXT DEFAULT 'pending_approval' CHECK(status IN ('pending_approval', 'active', 'suspended', 'archived', 'rejected')),
    approved_at TIMESTAMP,
    approved_by TEXT,
    rejection_reason TEXT,
    rating REAL DEFAULT 0,
    total_reviews INTEGER DEFAULT 0,
    total_sales INTEGER DEFAULT 0,
    custom_domain TEXT,
    custom_css TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    FOREIGN KEY (owner_id) REFERENCES users(id),
    FOREIGN KEY (approved_by) REFERENCES users(id)
);

-- TABELA: subscriptions
CREATE TABLE IF NOT EXISTS subscriptions (
    id TEXT PRIMARY KEY,
    store_id TEXT NOT NULL,
    plan_id TEXT NOT NULL,
    status TEXT DEFAULT 'trial' CHECK(status IN ('trial', 'active', 'past_due', 'canceled', 'expired')),
    period TEXT NOT NULL CHECK(period IN ('monthly', 'quarterly', 'semiannual', 'annual')),
    started_at TIMESTAMP DEFAULT NOW(),
    current_period_start TIMESTAMP DEFAULT NOW(),
    current_period_end TIMESTAMP NOT NULL,
    trial_ends_at TIMESTAMP,
    canceled_at TIMESTAMP,
    amount REAL NOT NULL,
    stripe_subscription_id TEXT,
    mercadopago_subscription_id TEXT,
    voucher_id TEXT,
    auto_renew INTEGER DEFAULT 1,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    FOREIGN KEY (store_id) REFERENCES stores(id),
    FOREIGN KEY (plan_id) REFERENCES plans(id),
    FOREIGN KEY (voucher_id) REFERENCES vouchers(id)
);

-- TABELA: categories
CREATE TABLE IF NOT EXISTS categories (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    description TEXT,
    icon TEXT,
    image_url TEXT,
    parent_id TEXT,
    is_active INTEGER DEFAULT 1,
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    FOREIGN KEY (parent_id) REFERENCES categories(id)
);

-- TABELA: products
CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    store_id TEXT NOT NULL,
    category_id TEXT,
    title TEXT NOT NULL,
    slug TEXT NOT NULL,
    description TEXT,
    short_description TEXT,
    price REAL NOT NULL,
    compare_at_price REAL,
    cost_price REAL,
    sku TEXT,
    barcode TEXT,
    stock_quantity INTEGER DEFAULT 0,
    track_inventory INTEGER DEFAULT 1,
    allow_backorder INTEGER DEFAULT 0,
    weight_kg REAL,
    length_cm REAL,
    width_cm REAL,
    height_cm REAL,
    meta_title TEXT,
    meta_description TEXT,
    meta_keywords TEXT,
    status TEXT DEFAULT 'draft' CHECK(status IN ('draft', 'published', 'archived')),
    is_featured INTEGER DEFAULT 0,
    views INTEGER DEFAULT 0,
    sales INTEGER DEFAULT 0,
    rating REAL DEFAULT 0,
    total_reviews INTEGER DEFAULT 0,
    published_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    image_url TEXT,
    FOREIGN KEY (store_id) REFERENCES stores(id),
    FOREIGN KEY (category_id) REFERENCES categories(id),
    UNIQUE(store_id, slug)
);

-- TABELA: marketplace_banners
CREATE TABLE IF NOT EXISTS marketplace_banners (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    image_url TEXT NOT NULL,
    link_url TEXT,
    position TEXT DEFAULT 'home_slider', -- 'home_slider', 'category_sidebar', etc
    display_order INTEGER DEFAULT 0,
    is_active INTEGER DEFAULT 1,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- TABELA: social_proof
CREATE TABLE IF NOT EXISTS social_proof (
    id TEXT PRIMARY KEY,
    author_name TEXT NOT NULL,
    author_role TEXT,
    author_avatar TEXT,
    content TEXT NOT NULL,
    rating INTEGER DEFAULT 5,
    display_order INTEGER DEFAULT 0,
    is_active INTEGER DEFAULT 1,
    created_at TIMESTAMP DEFAULT NOW()
);

-- TABELA: system_settings
CREATE TABLE IF NOT EXISTS system_settings (
    key TEXT PRIMARY KEY,
    value TEXT,
    description TEXT,
    type TEXT DEFAULT 'string', -- 'string', 'number', 'boolean', 'json'
    updated_at TIMESTAMP DEFAULT NOW()
);

-- TABELA: store_employees (Adicionada)
CREATE TABLE IF NOT EXISTS store_employees (
    id TEXT PRIMARY KEY,
    store_id TEXT NOT NULL,
    name TEXT NOT NULL,
    email TEXT,
    role TEXT DEFAULT 'staff',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- TABELA: orders (Adicionada)
CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    store_id TEXT,
    customer_name TEXT,
    customer_email TEXT,
    customer_phone TEXT,
    customer_document TEXT,
    address_street TEXT,
    address_number TEXT,
    address_complement TEXT,
    address_neighborhood TEXT,
    address_city TEXT,
    address_state TEXT,
    address_zipcode TEXT,
    items_total DECIMAL(10,2),
    shipping_cost DECIMAL(10,2),
    grand_total DECIMAL(10,2),
    payment_method TEXT,
    payment_status TEXT,
    delivery_method TEXT,
    delivery_status TEXT,
    transaction_id TEXT,
    payment_link TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- TABELA: order_items (Adicionada)
CREATE TABLE IF NOT EXISTS order_items (
    id TEXT PRIMARY KEY,
    order_id TEXT,
    product_id TEXT,
    product_title TEXT,
    quantity INTEGER,
    unit_price DECIMAL(10,2),
    total_price DECIMAL(10,2)
);

-- TABELA: shipping_settings (Atualizada com novas colunas)
CREATE TABLE IF NOT EXISTS shipping_settings (
    id TEXT PRIMARY KEY,
    store_id TEXT NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
    local_delivery_active BOOLEAN DEFAULT false,
    local_fixed_price DECIMAL(10,2) DEFAULT 0, -- Coluna restaurada
    local_base_price DECIMAL(10,2) DEFAULT 10.00,
    local_base_km INTEGER DEFAULT 5,
    local_price_per_km DECIMAL(10,2) DEFAULT 2.00,
    national_delivery_active BOOLEAN DEFAULT false,
    melhor_envio_token TEXT,
    melhor_envio_app_name TEXT,     -- Nova coluna
    melhor_envio_email TEXT,        -- Nova coluna
    melhor_envio_sandbox BOOLEAN DEFAULT true, -- Nova coluna
    free_shipping_threshold DECIMAL(10,2),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(store_id)
);

-- INSERIR DADOS INICIAIS

-- Planos
INSERT INTO plans (id, name, slug, description, product_limit, image_per_product_limit, has_featured_products, has_priority_support, monthly_price, quarterly_price, semiannual_price, annual_price, display_order)
VALUES 
('plan-1', 'Básico', 'basic', 'Ideal para começar a vender online', 50, 5, 0, 0, 49.90, 142.20, 269.46, 479.04, 1),
('plan-2', 'Profissional', 'professional', 'Para lojas em crescimento', 200, 10, 1, 0, 99.90, 284.72, 539.46, 958.08, 2),
('plan-3', 'Premium', 'premium', 'Recursos avançados para expandir suas vendas', 500, 15, 1, 1, 199.90, 569.72, 1079.46, 1918.08, 3),
('plan-4', 'Enterprise', 'enterprise', 'Solução completa para grandes operações', 0, 20, 1, 1, 499.90, 1424.72, 2699.46, 4798.08, 4)
ON CONFLICT (id) DO NOTHING;

-- Categorias
INSERT INTO categories (id, name, slug, description, display_order)
VALUES 
('cat-1', 'Eletrônicos', 'eletronicos', 'Smartphones, notebooks, tablets e mais', 1),
('cat-2', 'Moda', 'moda', 'Roupas, calçados e acessórios', 2),
('cat-3', 'Casa e Decoração', 'casa-decoracao', 'Móveis, decoração e utilidades domésticas', 3),
('cat-4', 'Esportes', 'esportes', 'Artigos esportivos e fitness', 4),
('cat-5', 'Livros', 'livros', 'Livros físicos e digitais', 5),
('cat-6', 'Beleza', 'beleza', 'Cosméticos, perfumes e cuidados pessoais', 6),
('cat-7', 'Brinquedos', 'brinquedos', 'Brinquedos e jogos infantis', 7),
('cat-8', 'Alimentos', 'alimentos', 'Alimentos e bebidas', 8)
ON CONFLICT (id) DO NOTHING;

-- Usuário Admin padrão
-- Email: sys_7k9m2x@internal.local
-- Senha: X7#mK9$pL2@nQ8vR5wT3yU6zA1bC4dE!fG0hJ
INSERT INTO users (id, email, password, role, full_name)
VALUES ('admin-1', 'sys_7k9m2x@internal.local', '$2a$10$GTMRgZtFhqsJZzUw.KXM8uZAKLRh8JicloKAGXPuNwroBloUIkW1a', 'admin', 'Sistema')
ON CONFLICT (id) DO NOTHING;

-- Settings Defaults
INSERT INTO system_settings (key, value, description, type) VALUES
('site_name', 'Marketplace Multivendor', 'Nome do Marketplace', 'string'),
('site_description', 'O melhor marketplace para seus produtos', 'Descrição SEO', 'string'),
('commission_rate', '10', 'Taxa de comissão padrão (%)', 'number'),
('enable_registration', 'true', 'Permitir novos cadastros de lojas', 'boolean')
ON CONFLICT (key) DO NOTHING;

-- Índices (Se ainda não existirem, Postgres cria duplicado a menos que use IF NOT EXISTS que não tem em todas versões, mas ok rodar)
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_stores_owner_id ON stores(owner_id);
CREATE INDEX IF NOT EXISTS idx_stores_status ON stores(status);
CREATE INDEX IF NOT EXISTS idx_stores_slug ON stores(slug);
CREATE INDEX IF NOT EXISTS idx_products_store_id ON products(store_id);
CREATE INDEX IF NOT EXISTS idx_products_category_id ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_status ON products(status);
CREATE INDEX IF NOT EXISTS idx_products_slug ON products(slug);
CREATE INDEX IF NOT EXISTS idx_subscriptions_store_id ON subscriptions(store_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_status ON subscriptions(status);
ALTER TABLE users ADD COLUMN IF NOT EXISTS reset_token TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS reset_token_expiry TIMESTAMP;

CREATE INDEX IF NOT EXISTS idx_shipping_settings_store_id ON shipping_settings(store_id);
ALTER TABLE categories 
ADD COLUMN IF NOT EXISTS store_id TEXT REFERENCES stores(id);

CREATE INDEX IF NOT EXISTS idx_categories_store_id ON categories(store_id);
-- 1. Create junction table (if not exists)
CREATE TABLE IF NOT EXISTS store_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    store_id TEXT REFERENCES stores(id) ON DELETE CASCADE,
    category_id TEXT REFERENCES categories(id) ON DELETE CASCADE, -- Changed to TEXT
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE(store_id, category_id)
);

-- 2. Create index
CREATE INDEX IF NOT EXISTS idx_store_categories_store_id ON store_categories(store_id);

-- 3. Enable RLS
ALTER TABLE store_categories ENABLE ROW LEVEL SECURITY;

-- 4. Drop existing policies to avoid conflicts
DROP POLICY IF EXISTS "Sellers can view own store categories" ON store_categories;
DROP POLICY IF EXISTS "Sellers can insert own store categories" ON store_categories;
DROP POLICY IF EXISTS "Sellers can delete own store categories" ON store_categories;

-- 5. Re-create policies with Correct Types
CREATE POLICY "Sellers can view own store categories"
  ON store_categories FOR SELECT
  USING ( store_id IN (SELECT id FROM stores WHERE owner_id = auth.uid()::text) );

CREATE POLICY "Sellers can insert own store categories"
  ON store_categories FOR INSERT
  WITH CHECK ( store_id IN (SELECT id FROM stores WHERE owner_id = auth.uid()::text) );

CREATE POLICY "Sellers can delete own store categories"
  ON store_categories FOR DELETE
  USING ( store_id IN (SELECT id FROM stores WHERE owner_id = auth.uid()::text) );
  -- Adicionar coluna is_live_shop na tabela products
ALTER TABLE products ADD COLUMN IF NOT EXISTS is_live_shop INTEGER DEFAULT 0;

-- Criar índice para melhorar a performance
CREATE INDEX IF NOT EXISTS idx_products_is_live_shop ON products(is_live_shop);
-- 1. Adicionar coluna is_live_shop aos produtos se não existir
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'products' AND column_name = 'is_live_shop') THEN 
        ALTER TABLE products ADD COLUMN is_live_shop INTEGER DEFAULT 0; 
        CREATE INDEX idx_products_is_live_shop ON products(is_live_shop);
    END IF; 
END $$;

-- 2. Criar tabela de configurações da Live Shop
-- Correção: store_id agora é TEXT para ser compatível com a tabela stores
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

-- 3. Criar tabela de mensagens da Live Shop
CREATE TABLE IF NOT EXISTS live_shop_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    store_id TEXT REFERENCES stores(id) ON DELETE CASCADE,
    message TEXT NOT NULL,
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Habilitar segurança (RLS)
ALTER TABLE live_shop_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE live_shop_messages ENABLE ROW LEVEL SECURITY;

-- 5. Políticas de acesso para configurações

DROP POLICY IF EXISTS "Public can view active settings" ON live_shop_settings;
DROP POLICY IF EXISTS "Store owners can view own settings" ON live_shop_settings;
DROP POLICY IF EXISTS "Store owners can insert own settings" ON live_shop_settings;
DROP POLICY IF EXISTS "Store owners can update own settings" ON live_shop_settings;

CREATE POLICY "Public can view active settings" 
ON live_shop_settings FOR SELECT 
USING (true);

-- Correção: auth.uid()::text para comparar com owner_id que é TEXT
CREATE POLICY "Store owners can view own settings" 
ON live_shop_settings FOR SELECT 
USING (store_id IN (SELECT id FROM stores WHERE owner_id = auth.uid()::text));

CREATE POLICY "Store owners can insert own settings" 
ON live_shop_settings FOR INSERT 
WITH CHECK (store_id IN (SELECT id FROM stores WHERE owner_id = auth.uid()::text));

CREATE POLICY "Store owners can update own settings" 
ON live_shop_settings FOR UPDATE 
USING (store_id IN (SELECT id FROM stores WHERE owner_id = auth.uid()::text));

-- 6. Políticas de acesso para mensagens

DROP POLICY IF EXISTS "Public can view messages" ON live_shop_messages;
DROP POLICY IF EXISTS "Store owners can all messages" ON live_shop_messages;

CREATE POLICY "Public can view messages" 
ON live_shop_messages FOR SELECT 
USING (true);

CREATE POLICY "Store owners can all messages" 
ON live_shop_messages FOR ALL 
USING (store_id IN (SELECT id FROM stores WHERE owner_id = auth.uid()::text));
UPDATE stores SET status = 'active' WHERE slug = 'loja-teste-123-mkk3x3p9';
-- 1. Extensão UUID (Preventivo)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Criar tabela (Se não existir)
CREATE TABLE IF NOT EXISTS homepage_sections (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    type TEXT NOT NULL,
    order_index INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    configuration JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Segurança RLS
ALTER TABLE homepage_sections ENABLE ROW LEVEL SECURITY;

-- 4. Políticas de Acesso (COM TIPO CORRIGIDO)
DROP POLICY IF EXISTS "Public can view active sections" ON homepage_sections;
CREATE POLICY "Public can view active sections" 
ON homepage_sections FOR SELECT 
USING (is_active = true);

DROP POLICY IF EXISTS "Admins can manage sections" ON homepage_sections;
CREATE POLICY "Admins can manage sections" 
ON homepage_sections FOR ALL 
USING (
    EXISTS (
        SELECT 1 FROM users 
        WHERE users.id = auth.uid()::text  -- <<< AQUI ESTAVA O ERRO. AGORA CASTAMOS PARA TEXTO.
        AND users.role = 'admin'
    )
);

-- 5. Dados Iniciais
INSERT INTO homepage_sections (title, type, order_index, configuration)
SELECT 'Ofertas Relâmpago', 'featured_products', 1, '{"sort": "price_asc", "limit": 10}'
WHERE NOT EXISTS (SELECT 1 FROM homepage_sections);

INSERT INTO homepage_sections (title, type, order_index, configuration)
SELECT 'Destaques da Semana', 'featured_products', 2, '{"sort": "created_at_desc", "limit": 8}'
WHERE NOT EXISTS (SELECT 1 FROM homepage_sections WHERE title = 'Destaques da Semana');

INSERT INTO homepage_sections (title, type, order_index, configuration)
SELECT 'Mais Vendidos', 'featured_products', 3, '{"sort": "views_desc", "limit": 8}'
WHERE NOT EXISTS (SELECT 1 FROM homepage_sections WHERE title = 'Mais Vendidos');
CREATE TABLE IF NOT EXISTS homepage_banners (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    subtitle TEXT,
    badge TEXT,
    image_url TEXT NOT NULL,
    link TEXT DEFAULT '/',
    accent_color TEXT DEFAULT '#000000',
    order_index INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE homepage_banners ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can view active banners" ON homepage_banners;
CREATE POLICY "Public can view active banners" ON homepage_banners FOR SELECT USING (is_active = true);

DROP POLICY IF EXISTS "Admins can manage banners" ON homepage_banners;
CREATE POLICY "Admins can manage banners" ON homepage_banners FOR ALL USING (
    EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid()::text AND users.role = 'admin')
);

-- Exemplos iniciais
INSERT INTO homepage_banners (title, subtitle, badge, image_url, link, accent_color, order_index)
VALUES 
('Volta às Aulas', 'Material escolar com até 50% OFF.', 'Ofertas', 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?q=80&w=2022&auto=format&fit=crop', '/search?q=escolar', '#F59E0B', 1),
('Carnaval 2024', 'Prepare-se para a folia.', 'Folia', 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=2080&auto=format&fit=crop', '/search?q=carnaval', '#9333EA', 2);
-- 1. Adicionar campo Complemento na tabela de usuários
ALTER TABLE users ADD COLUMN IF NOT EXISTS complement TEXT;
