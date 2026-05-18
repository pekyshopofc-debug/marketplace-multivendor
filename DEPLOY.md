# Deploy

O deploy é feito automaticamente via **git push**.

```bash
git add .
git commit -m "descrição da alteração"
git push origin main
```

Após o push, o Dokploy detecta a mudança, clona o repositório, builda as imagens e sobe os containers automaticamente.

## Acompanhar o deploy

Acesse o painel em `http://217.216.92.23:3000` → **Deployments** para ver o status em tempo real.

## Projetos e repos

| Projeto | Repositório |
|---------|-------------|
| AtoZ Site | `pekyshopofc-debug/atoz-solutions-site` |
| ERP AtoZ | `pekyshopofc-debug/erp-atoz` |
| Pekyshop | `pekyshopofc-debug/marketplace-multivendor` |
| Spectra | `pekyshopofc-debug/spectra` |

## Observações

- O branch monitorado é `main` — commits em outras branches não disparam deploy.
- Variáveis de ambiente sensíveis **não** devem ser commitadas. Configure-as no painel do Dokploy em cada projeto.
- Em caso de erro no deploy, o container anterior continua rodando.
