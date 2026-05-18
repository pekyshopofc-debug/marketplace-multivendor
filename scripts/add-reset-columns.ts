// Script para adicionar colunas de reset de senha
import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';

// Carregar variáveis de ambiente
dotenv.config();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('❌ Faltam variáveis de ambiente SUPABASE');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function addResetTokenColumns() {
    console.log('🔧 Adicionando colunas reset_token e reset_token_expiry...');

    // Tentar adicionar as colunas via RPC (precisa de função no Supabase)
    // Como alternativa, vamos usar o REST API diretamente

    try {
        // Primeiro, vamos verificar se as colunas já existem testando um update
        const { data: testUser, error: selectError } = await supabase
            .from('users')
            .select('id, reset_token, reset_token_expiry')
            .limit(1);

        if (selectError) {
            if (selectError.message.includes('reset_token')) {
                console.log('⚠️  Colunas não existem. Execute este SQL no Supabase Dashboard:');
                console.log('');
                console.log('ALTER TABLE users ADD COLUMN IF NOT EXISTS reset_token TEXT;');
                console.log('ALTER TABLE users ADD COLUMN IF NOT EXISTS reset_token_expiry TIMESTAMP;');
                console.log('');
                console.log('📌 Acesse: https://supabase.com/dashboard → SQL Editor → Cole e execute');
            } else {
                console.error('❌ Erro:', selectError.message);
            }
        } else {
            console.log('✅ Colunas já existem! Tudo pronto.');
        }
    } catch (error) {
        console.error('❌ Erro:', error);
    }
}

addResetTokenColumns();
