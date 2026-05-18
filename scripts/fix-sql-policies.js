const { Client } = require('pg');
require('dotenv').config();

console.log('🚀 Script iniciado (Conexão Direta)...');

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
    console.error('❌ Erro: Variável de ambiente DATABASE_URL não encontrada.');
    process.exit(1);
}

const client = new Client({
    connectionString: connectionString,
    ssl: {
        rejectUnauthorized: false // Necessário para Supabase
    }
});

async function runFix() {
    console.log('📡 Conectando ao banco de dados...');
    await client.connect();

    const sql = `
-- 1. LIMPEZA E RECRIAÇÃO DE POLÍTICAS DE REVIEWS
DROP POLICY IF EXISTS "Public reviews" ON product_reviews;
DROP POLICY IF EXISTS "Public reviews are viewable by everyone" ON product_reviews;
DROP POLICY IF EXISTS "Users can create reviews" ON product_reviews;
DROP POLICY IF EXISTS "Users can delete their own reviews" ON product_reviews;

CREATE TABLE IF NOT EXISTS product_reviews (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    product_id TEXT REFERENCES products(id) ON DELETE CASCADE,
    user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE product_reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public reviews are viewable by everyone" ON product_reviews FOR SELECT USING (true);
CREATE POLICY "Users can create reviews" ON product_reviews FOR INSERT WITH CHECK (auth.uid()::text = user_id);
CREATE POLICY "Users can delete their own reviews" ON product_reviews FOR DELETE USING (auth.uid()::text = user_id);

-- 2. ATUALIZAÇÃO DO MELHOR ENVIO
ALTER TABLE shipping_settings ADD COLUMN IF NOT EXISTS local_fixed_price DECIMAL(10,2) DEFAULT 0;
ALTER TABLE shipping_settings ADD COLUMN IF NOT EXISTS melhor_envio_app_name TEXT;
ALTER TABLE shipping_settings ADD COLUMN IF NOT EXISTS melhor_envio_email TEXT;
ALTER TABLE shipping_settings ADD COLUMN IF NOT EXISTS melhor_envio_sandbox BOOLEAN DEFAULT true;

-- Feedback
COMMENT ON TABLE product_reviews IS 'Fix aplicado via script direct-pg em ${new Date().toISOString()}';
`;

    try {
        console.log('🔨 Executando comandos SQL...');
        await client.query(sql);
        console.log('✅ Sucesso! O banco de dados foi atualizado corretamente.');
    } catch (err) {
        console.error('❌ Erro ao executar SQL:', err.message);
    } finally {
        await client.end();
    }
}

runFix().catch(err => {
    console.error('❌ Erro fatal:', err);
    process.exit(1);
});
