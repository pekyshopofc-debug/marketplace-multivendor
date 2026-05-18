# 🏪 Marketplace Multivendor - Versão SQLite Local

Plataforma completa de marketplace multivendor com banco de dados SQLite local. **Pronto para rodar sem precisar configurar Supabase!**

## ✨ Novidade: 100% Local!

Esta versão usa **SQLite** ao invés de Supabase, permitindo que você:
- ✅ Rode TUDO no seu computador
- ✅ Não precisa configurar nada online
- ✅ Teste e desenvolva offline
- ✅ Migre para Supabase depois se quiser

## 🚀 Tecnologias

- **Frontend:** Next.js 14 (App Router) + TypeScript
- **Estilo:** TailwindCSS + Shadcn/ui
- **Banco de Dados:** SQLite (better-sqlite3)
- **Autenticação:** JWT + bcrypt
- **Pronto para usar:** ✅ Banco já vem configurado!

## 📋 Pré-requisitos

Você só precisa de **Node.js 18+**. É isso!

**Verificar se tem Node.js:**
```bash
node --version
```

**Não tem? Instale de:** https://nodejs.org (versão LTS)

## 🔧 Instalação (5 minutos)

### 1. Instalar Dependências

```bash
npm install
```

⏱️ Aguarde 2-3 minutos...

### 2. Criar Banco de Dados

```bash
npm run db:init
```

Esse comando vai:
- ✅ Criar o banco de dados SQLite
- ✅ Criar todas as tabelas
- ✅ Inserir 4 planos de assinatura
- ✅ Inserir 8 categorias
- ✅ Criar usuário admin (email: admin@marketplace.com, senha: admin123)

### 3. Rodar o Projeto

```bash
npm run dev
```

Aguarde aparecer:
```
✓ Ready in 2.5s
○ Local: http://localhost:3000
```

### 4. Abrir no Navegador

Acesse: **http://localhost:3000**

## 🔑 Login

O banco já vem com um usuário admin criado:

```
Email: admin@marketplace.com
Senha: admin123
```

## 📊 Estrutura do Projeto

```
marketplace-sqlite/
├── database/
│   ├── schema.sql              # Schema do banco
│   └── marketplace.db          # Banco SQLite (criado pelo db:init)
├── scripts/
│   └── init-db.js              # Script de inicialização
├── src/
│   ├── app/
│   │   ├── admin/
│   │   │   ├── dashboard/      # ✅ Dashboard admin (FUNCIONANDO)
│   │   │   ├── stores/         # 🚧 Gestão de lojas (TODO)
│   │   │   ├── plans/          # 🚧 Gestão de planos (TODO)
│   │   │   └── vouchers/       # 🚧 Gestão de vouchers (TODO)
│   │   ├── api/
│   │   │   └── auth/           # ✅ API de autenticação
│   │   ├── login/              # ✅ Página de login
│   │   └── globals.css
│   ├── components/
│   │   └── ui/                 # Componentes reutilizáveis
│   ├── lib/
│   │   ├── db.ts               # Conexão SQLite
│   │   ├── auth.ts             # Sistema de autenticação
│   │   └── utils.ts            # Funções utilitárias
│   └── types/                  # Tipos TypeScript
└── README.md
```

## 🎯 Funcionalidades Implementadas

### ✅ Concluído

- [x] Banco de dados SQLite local
- [x] Sistema de autenticação JWT
- [x] Hash de senhas com bcrypt
- [x] Proteção de rotas (middleware)
- [x] Login e cadastro funcionando
- [x] Layout admin com sidebar
- [x] Dashboard admin com estatísticas reais
- [x] Usuário admin pré-criado
- [x] 4 planos de assinatura
- [x] 8 categorias iniciais

### 🚧 Próximos Passos

- [ ] Gestão de lojas (aprovar/rejeitar)
- [ ] Gestão de planos (CRUD)
- [ ] Gestão de vouchers
- [ ] Painel do vendedor
- [ ] Frontend do marketplace
- [ ] Sistema de produtos
- [ ] Sistema de pedidos
- [ ] Sistema de avaliações

## 🗄️ Banco de Dados

O banco SQLite (`database/marketplace.db`) já contém:

### Tabelas Criadas:
- `users` - Usuários do sistema
- `stores` - Lojas dos vendedores
- `plans` - Planos de assinatura (4 planos já inseridos)
- `subscriptions` - Assinaturas das lojas
- `vouchers` - Vouchers de trial
- `categories` - Categorias (8 já inseridas)
- `products` - Produtos
- ... e mais!

### Dados Iniciais:

**Planos:**
1. Básico - R$ 49,90/mês (50 produtos)
2. Profissional - R$ 99,90/mês (200 produtos)
3. Premium - R$ 199,90/mês (500 produtos)
4. Enterprise - R$ 499,90/mês (ilimitado)

**Categorias:**
- Eletrônicos, Moda, Casa e Decoração, Esportes, Livros, Beleza, Brinquedos, Alimentos

**Usuário Admin:**
- Email: admin@marketplace.com
- Senha: admin123

## 🔄 Resetar Banco de Dados

Se quiser limpar tudo e recomeçar:

```bash
npm run db:init
```

Isso vai apagar e recriar o banco com dados iniciais.

## 🎨 Personalização

### Mudar Nome do Site

Crie um arquivo `.env.local`:

```env
NEXT_PUBLIC_SITE_NAME=Meu Marketplace
```

### Adicionar Mais Dados Iniciais

Edite `database/schema.sql` e rode `npm run db:init`

## 📱 Comandos Disponíveis

```bash
# Iniciar servidor de desenvolvimento
npm run dev

# Criar/Resetar banco de dados
npm run db:init

# Build para produção
npm run build

# Rodar produção
npm start

# Linter
npm run lint
```

## 🐛 Problemas Comuns

### Erro: "Cannot find module 'better-sqlite3'"
```bash
npm install
```

### Erro: "Database not found"
```bash
npm run db:init
```

### Erro: "Port 3000 already in use"
```bash
# Use outra porta
npm run dev -- -p 3001
```

### Não consigo fazer login
- Verifique se rodou `npm run db:init`
- Use: admin@marketplace.com / admin123
- Limpe o cache do navegador

## 🔐 Segurança

- ✅ Senhas são criptografadas com bcrypt
- ✅ JWT para sessões
- ✅ Middleware protege rotas
- ✅ Cookies HTTP-only

**⚠️ Para produção:**
- Mude o `JWT_SECRET` no `.env.local`
- Use HTTPS
- Configure variáveis de ambiente adequadas

## 📚 Próximos Passos de Desenvolvimento

1. **Gestão de Lojas** (admin aprovar/rejeitar)
2. **Gestão de Planos** (CRUD completo)
3. **Gestão de Vouchers** (criar e distribuir)
4. **Painel do Seller** (produtos, pedidos)
5. **Frontend** (catálogo, carrinho, checkout)
6. **Migração para Supabase** (quando quiser colocar online)

## 🚀 Deploy (Futuro)

Quando quiser colocar online, você pode:
1. Migrar para Supabase (já temos o schema pronto!)
2. Deploy no Vercel
3. Configurar domínio personalizado

## 🆘 Precisa de Ajuda?

### Documentação Útil:
- [Next.js Docs](https://nextjs.org/docs)
- [TailwindCSS](https://tailwindcss.com/docs)
- [Better SQLite3](https://github.com/WiseLibs/better-sqlite3)

### Criado Especialmente para Você!

Este projeto foi desenvolvido para ser:
- ✅ Fácil de instalar
- ✅ Fácil de entender
- ✅ Fácil de modificar
- ✅ Pronto para usar

---

**Desenvolvido com ❤️ - Janeiro 2026**

**🎉 Divirta-se desenvolvendo seu marketplace!**
