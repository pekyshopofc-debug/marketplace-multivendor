-- 1. Create homepage_banners table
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

-- 2. Enable RLS
ALTER TABLE homepage_banners ENABLE ROW LEVEL SECURITY;

-- 3. Policies
-- Public view active
DROP POLICY IF EXISTS "Public can view active banners" ON homepage_banners;
CREATE POLICY "Public can view active banners" 
ON homepage_banners FOR SELECT 
USING (is_active = true);

-- Admin manage all
DROP POLICY IF EXISTS "Admins can manage banners" ON homepage_banners;
CREATE POLICY "Admins can manage banners" 
ON homepage_banners FOR ALL 
USING (
    EXISTS (
        SELECT 1 FROM users 
        WHERE users.id = auth.uid()::text 
        AND users.role = 'admin'
    )
);

-- 4. Seed Data (Example Campaigns)
INSERT INTO homepage_banners (title, subtitle, badge, image_url, link, accent_color, order_index)
SELECT 'Volta às Aulas', 'Tudo para o seu retorno com estilo e economia.', 'Ofertas Escolares', 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?q=80&w=2022&auto=format&fit=crop', '/search?q=escolar', '#FFC107', 1
WHERE NOT EXISTS (SELECT 1 FROM homepage_banners);

INSERT INTO homepage_banners (title, subtitle, badge, image_url, link, accent_color, order_index)
SELECT 'Tecnologia em Alta', 'Gadgets que transformam seu dia a dia.', 'Tech Week', 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=2080&auto=format&fit=crop', '/search?cat=tech', '#1976D2', 2
WHERE NOT EXISTS (SELECT 1 FROM homepage_banners WHERE title = 'Tecnologia em Alta');

INSERT INTO homepage_banners (title, subtitle, badge, image_url, link, accent_color, order_index)
SELECT 'Especial Dia das Mães', 'Presentes que ela vai amar.', 'Amor de Mãe', 'https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?q=80&w=2070&auto=format&fit=crop', '/search?q=presentes', '#E91E63', 3
WHERE NOT EXISTS (SELECT 1 FROM homepage_banners WHERE title = 'Especial Dia das Mães');
