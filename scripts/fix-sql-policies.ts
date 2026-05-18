import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

if (!supabaseUrl || !supabaseKey) {
    console.error('❌ Erro: Variáveis de ambiente NEXT_PUBLIC_SUPABASE_URL ou SUPABASE_SERVICE_ROLE_KEY não encontradas.');
    process.exit(1);
}

async function runFix() {
    console.log('🚀 Iniciando script de correção SQL no Supabase...\n');

    const supabase = createClient(supabaseUrl, supabaseKey);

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

COMMENT ON TABLE product_reviews IS 'Limpeza de políticas via script realizada em ${new Date().toISOString()}';
`;

    try {
        console.log('📡 Tentando executar via RPC exec_sql...');
        const { error } = await supabase.rpc('exec_sql', { query: sql });

        if (!error) {
            console.log('✅ Sucesso! O SQL foi executado corretamente.');
        } else {
            console.log('\n❌ Erro ao executar via RPC:');
            console.log(error.message);

            if (error.message.includes('function') && error.message.includes('does not exist')) {
                console.log('\n⚠️  DICA: A função rpc "exec_sql" não parece estar instalada no seu Supabase.');
                console.log('Para usar este script, você precisa criar essa função no SQL Editor uma vez:');
                console.log(\`
CREATE OR REPLACE FUNCTION exec_sql(query text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS \$\$
BEGIN
  EXECUTE query;
END;
\$\$;
                \`);
            }
        }
    } catch (err: any) {
        console.error('❌ Erro inesperado:', err.message);
    }
}

runFix().catch(console.error);
