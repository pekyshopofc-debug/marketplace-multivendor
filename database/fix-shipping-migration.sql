-- MIGRATION: Fix Melhor Envio Columns in shipping_settings
-- Execute isto no SQL Editor do seu Supabase

ALTER TABLE shipping_settings ADD COLUMN IF NOT EXISTS local_fixed_price DECIMAL(10,2) DEFAULT 0;
ALTER TABLE shipping_settings ADD COLUMN IF NOT EXISTS melhor_envio_app_name TEXT;
ALTER TABLE shipping_settings ADD COLUMN IF NOT EXISTS melhor_envio_email TEXT;
ALTER TABLE shipping_settings ADD COLUMN IF NOT EXISTS melhor_envio_sandbox BOOLEAN DEFAULT true;

-- Garantir que as colunas existentes tenham tipos corretos se necessário
-- (O Postgres é rigoroso com tipos em atualizações)

-- Feedback para o usuário
COMMENT ON TABLE shipping_settings IS 'Tabela de configurações de frete atualizada com campos para Melhor Envio';
