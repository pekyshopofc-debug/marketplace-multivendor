# Implementação Conexão via API Supabase

O objetivo é substituir as chamadas diretas de SQL (`pg` / `db.query`) pelo uso da biblioteca cliente do Supabase (`@supabase/supabase-js`) via HTTP.

## Configuração Inicial
- [x] Instalar `@supabase/supabase-js`
- [x] Configurar `src/lib/db.ts` para exportar o client Supabase
- [x] **Configurar Variáveis de Ambiente** (`SUPABASE_SERVICE_ROLE_KEY`)

## Páginas do Frontend
- [x] Homepage (`page.tsx`) - Já usa Supabase
- [x] `/search` - Página de busca criada
- [x] `/categories` - Página de categorias criada

## Refatoração de Rotas (Backend)
Substituir SQL Query por `supabase.from(...).select(...)` ou `insert/update/delete`.

### Autenticação (`src/lib/auth.ts`)
- [x] `signIn`: Buscar usuário por email
- [x] `signUp`: Criar usuário e loja (transação ou chamadas sequenciais)

### Admin API
- [x] `api/admin/stores` (Listagem de lojas)
- [x] `api/admin/marketplace/settings` (Configurações)
- [x] `api/admin/marketplace/categories` (Categorias)

### Seller API
- [x] `api/seller/products` (CRUD Produtos)
- [x] `api/seller/orders` (se houver)

### Checkout
- [x] `api/checkout` (Criação de pedidos e itens)

## Verificação
- [ ] Testar Login/Cadastro
- [ ] Testar criação de produtos
- [ ] Testar Checkout

# Melhorias da Home
- [x] Analisar seções atuais
- [x] Planejar novas seções
- [x] Implementar Ofertas Relâmpago (Seller & Home)
- [x] Gerar APK Android (Configurado para Android Studio)
- [ ] Implementar mudanças solicitadas
