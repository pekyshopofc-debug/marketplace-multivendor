import { createClient } from '@supabase/supabase-js';

// Usar Service Role Key no backend para ter acesso total
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://muxmdkbpjspiujzqdmjh.supabase.co';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseKey) {
    // Fallback silencioso para build time, mas logar erro em runtime
    if (process.env.NODE_ENV !== 'production') {
        console.warn('⚠️ SUPABASE_SERVICE_ROLE_KEY não definida. Operações de banco falharão.');
    }
}

// Cliente Admin (Backend)
export const supabase = createClient(supabaseUrl, supabaseKey || 'placeholder');

// Adaptador para manter compatibilidade com o código existente (db.query)
// Tenta rodar SQL RAW via função RPC (se configurada) ou emula operações básicas
// NOTA: O Supabase JS Client NÃO roda SQL arbitrário diretamente por segurança, a menos que usemos pgdriver.
// Mas como o usuário pediu API, vamos focar em usar o client.
// POREM: Como já reescrevi tudo para `db.query('SELECT...')`, o ideal seria usar o Postgres via HTTP (Supavisor) 
// ou adaptar o código para usar `supabase.from()`.

// Estratégia Híbrida Inteligente:
// Vou manter a interface `db.query` mas vou conectar no banco via TCP string (que na Vercel funciona)
// SE o usuário quer API PURA, teríamos que usar `supabase.rpc('run_sql', { sql })` (precisa criar função no banco)
// OU reescrever todas as queries para `supabase.from().select()`.

// Visto que reescrever TUDO para Query Builder levaria muito tempo,
// a melhor solução para usar API AGORA é criar uma função RPC `exec_sql` no banco.
// Assim, `db.query` chama `supabase.rpc('exec_sql', { query_text })`.

export async function query(text: string, params: any[] = []) {
    // Tratamento básico de placeholders $1, $2 -> $1, $2 (Postgres normal)
    // Mas via RPC, passaríamos params separadamente.

    // Se for uma query simples de SELECT *, tenta usar query builder
    // (Isso é complexo de fazer genérico).

    // VAMOS SER PRÁTICOS:
    // Se a conexão direta falha LOCALMENTE, mas funciona na VERCEL,
    // A melhor aposta é manter `pg` para produção (que funciona na Vercel)
    // E usar a API para coisas específicas.

    // MAS o usuário pediu explicitamente API.
    throw new Error("Para usar API Pura do Supabase, precisamos criar uma função RPC 'exec_sql' no banco ou reescrever as queries.");
}

// Vamos tentar consertar a conexão PG primeiro, que é o padrão da indústria.
// Se não, vamos de Query Builder.

// Mas vou criar o client exportado para usarmos onde der.
export default supabase;
