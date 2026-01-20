import { createClient } from '@supabase/supabase-js';

// Configuração do Supabase
// Em produção, essas variáveis devem estar definidas na Vercel
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://muxmdkbpjspiujzqdmjh.supabase.co';
const hasServiceKey = !!process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

console.log('[Supabase] Using Service Role Key:', hasServiceKey);
console.log('[Supabase] Key prefix:', supabaseKey?.substring(0, 20) + '...');

if (!supabaseKey) {
  console.error('❌ ERRO CRÍTICO: Chave do Supabase não encontrada. Configure SUPABASE_SERVICE_ROLE_KEY.');
}

// Cria o cliente Supabase
// Usamos a Service Role Key no backend para ignorar RLS (Row Level Security) e ter acesso total
export const supabase = createClient(supabaseUrl, supabaseKey || '', {
  auth: {
    persistSession: false, // Backend não precisa persistir sessão
  }
});

/**
 * Interface unificada para compatibilidade (opcional)
 * Se quisermos manter o estilo db.query, teríamos que fazer um parser SQL -> Supabase,
 * o que é inviável e propenso a falhas.
 * 
 * A melhor abordagem agora é EXPORTAR o supabase e corrigir os arquivos que usam db.query.
 */
export default supabase;

// Função auxiliar para logs
export function logError(context: string, error: any) {
  console.error(`[Supabase Error][${context}]`, error);
}
