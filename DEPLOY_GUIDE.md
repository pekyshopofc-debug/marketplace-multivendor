# 🚀 Guia de Deploy - Marketplace Multivendor

## Status Atual
✅ Código deployado na Vercel  
✅ Banco de dados Supabase configurado  
✅ 50 produtos inseridos  
✅ 5 lojas de teste criadas  
✅ Variáveis de ambiente configuradas na Vercel  
✅ Homepage exibindo produtos  
✅ Página de busca `/search` funcionando  
✅ Página de categorias `/categories` funcionando

### Passo a Passo:

1. Acesse: https://vercel.com/dashboard
2. Clique no projeto **pekyshop**
3. Vá em **Settings → Environment Variables**
4. Adicione cada variável abaixo:

| Variável | Valor |
|----------|-------|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://muxmdkbpjspiujzqdmjh.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im11eG1ka2JwanNwaXVqenFkbWpoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njg2NjQ2MzgsImV4cCI6MjA4NDI0MDYzOH0.-4HmR4cIhHoReTlRuIdjz2brU2HD3mlBrBZD4AgiJcM` |
| `SUPABASE_SERVICE_ROLE_KEY` | `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im11eG1ka2JwanNwaXVqenFkbWpoIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2ODY2NDYzOCwiZXhwIjoyMDg0MjQwNjM4fQ.wHpEFb1zcyykx4zytDnBihbDrWpieGg_Ef2YF_osraA` |
| `JWT_SECRET` | `93409ec56f24c624176c578a698794eabc1f2929912aa0cd3a8e0c99c84` |

5. Clique em **Save**
6. Vá em **Deployments** → clique nos **...** do último deploy → **Redeploy**

---

## 🔑 Credenciais de Acesso

### Admin
| Campo | Valor |
|-------|-------|
| Email | `sys_7k9m2x@internal.local` |
| Senha | `Admin@2024!` |
| Acesso | `/admin/dashboard` |

### Vendedores (Senha: `Seller@2024!`)
| Loja | Email |
|------|-------|
| TechStore Brasil | `vendedor.tech@teste.com` |
| Fashion Store | `vendedor.moda@teste.com` |
| Casa & Lar | `vendedor.casa@teste.com` |
| Sport Center | `vendedor.esporte@teste.com` |
| Gourmet Express | `vendedor.food@teste.com` |

---

## 📊 Dados de Teste
- **5 lojas** ativas
- **50 produtos** com imagens (10 por loja)
- **9 categorias**

---

## 🌐 URLs
- **Produção:** https://pekyshop.vercel.app
- **Supabase:** https://supabase.com/dashboard

