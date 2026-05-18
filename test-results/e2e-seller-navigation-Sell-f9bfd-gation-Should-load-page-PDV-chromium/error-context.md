# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - generic [ref=e4]:
    - link [ref=e5] [cursor=pointer]:
      - /url: /
      - img [ref=e6]
    - generic [ref=e8]:
      - img "PekyShop" [ref=e10]
      - heading "Bem-vindo(a)" [level=1] [ref=e11]
      - paragraph [ref=e12]: Acesse sua conta para continuar
    - generic [ref=e13]:
      - generic [ref=e14]:
        - text: Email
        - textbox "seu@email.com" [ref=e15]
      - generic [ref=e16]:
        - text: Senha
        - generic [ref=e17]:
          - textbox "••••••••" [ref=e18]
          - button [ref=e19] [cursor=pointer]:
            - img [ref=e20]
      - link "Esqueceu a senha?" [ref=e24] [cursor=pointer]:
        - /url: /recuperar-senha
      - button "Entrar" [ref=e25] [cursor=pointer]
      - generic [ref=e26]:
        - paragraph [ref=e27]: Não tem uma conta?
        - button "Criar conta grátis" [ref=e28] [cursor=pointer]
  - region "Notifications alt+T"
  - alert [ref=e29]
```