# QA Automation - PekyShop

Este projeto usa **Playwright** para testes automatizados End-to-End (E2E).

## 🚀 Como Rodar os Testes

### 1. Pré-requisitos
Certifique-se de que o servidor (Next.js) esteja rodando ou que `BASE_URL` esteja configurado para produção.

### 2. Configurar Variáveis (Opcional)
Para testar com um usuário real, defina:
- `TEST_SELLER_EMAIL`
- `TEST_SELLER_PASSWORD`

### 3. Comandos

**Rodar todos os testes (Headless):**
```bash
npx playwright test
```

**Rodar com interface visual (UI Mode):**
```bash
npx playwright test --ui
```

**Ver relatório:**
```bash
npx playwright show-report
```
