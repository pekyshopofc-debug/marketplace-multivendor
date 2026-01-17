# Guia de Deploy Marketplace Multivendor (Via API REST)

Seu projeto agora está configurado para conectar ao Supabase via **API HTTP** (HTTPS), o que é mais rápido e seguro em ambientes Serverless (Vercel) e evita problemas de Firewall.

## 1. Banco de Dados (Supabase)

1. Acesse o [Supabase Dashboard](https://supabase.com/dashboard).
2. Vá em **SQL Editor** e rode o script `database/schema-postgres.sql` (que está no repositório) para criar todas as tabelas.
3. Vá em **Storage** e crie um bucket público chamado **`marketplace`** para as imagens.

## 2. Configuração de Variáveis (Vercel / .env)

Você precisará das seguintes chaves (pegue em **Project Settings > API**):

| Variável | Descrição | Onde pegar |
|----------|-----------|------------|
| `NEXT_PUBLIC_SUPABASE_URL` | URL do Projeto | Settings > API > Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Chave Pública | Settings > API > Project API Keys (anon public) |
| `SUPABASE_SERVICE_ROLE_KEY` | **Chave Admin** (Backend) | Settings > API > Project API Keys (service_role secret) |
| `JWT_SECRET` | Chave segura para cookies | Gere uma aleatória |
| `NEXT_PUBLIC_SITE_NAME` | Nome do Site | "Marketplace Multivendor" |

> ⚠️ **Atenção:** A chave `SUPABASE_SERVICE_ROLE_KEY` é crítica para que o backend possa gravar dados (criar usuários, produtos, pedidos) sem restrições. Não use a `anon` key para esta variável.

## 3. Deploy

1. Faça push do código para o GitHub.
2. Importe na Vercel.
3. Coloque as variáveis acima.
4. Deploy!

## Teste Rápido

Após deploy, tente logar como Admin:
- **Email:** `sys_7k9m2x@internal.local`
- **Senha:** `X7#mK9$pL2@nQ8vR5wT3yU6zA1bC4dE!fG0hJ`
