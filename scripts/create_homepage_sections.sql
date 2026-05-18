-- Create homepage_sections table
CREATE TABLE IF NOT EXISTS homepage_sections (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    type TEXT NOT NULL, -- 'featured_products', 'category_carousel', 'banner'
    order_index INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    configuration JSONB DEFAULT '{}'::jsonb, -- e.g. { "limit": 10, "category_id": "...", "sort": "price_asc" }
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE homepage_sections ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Public can view active sections" 
ON homepage_sections FOR SELECT 
USING (is_active = true);

CREATE POLICY "Admins can manage sections" 
ON homepage_sections FOR ALL 
USING (
    EXISTS (
        SELECT 1 FROM profiles 
        WHERE profiles.id = auth.uid() 
        AND profiles.role = 'admin'
    )
);

-- Insert demo data
INSERT INTO homepage_sections (title, type, order_index, configuration) VALUES
('Ofertas Relâmpago', 'featured_products', 1, '{"sort": "price_asc", "limit": 10, "label": "Oferta"}'),
('Destaques da Semana', 'featured_products', 2, '{"sort": "created_at_desc", "limit": 8}'),
('Mais Vendidos', 'featured_products', 3, '{"sort": "views_desc", "limit": 8}');
