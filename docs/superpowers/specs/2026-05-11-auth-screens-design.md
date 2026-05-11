# Auth Screens Design — Chronos Up

**Date:** 2026-05-11  
**Scope:** Tela de login e cadastro consumindo o Chronos Server localmente

---

## Contexto

O Chronos Up é um front-end React que consome o Chronos Server (`http://localhost:3333`). Este documento descreve o design das telas de autenticação — login e cadastro — que são o ponto de entrada da aplicação.

---

## Decisões de Design

### Layout
**Split Screen** — tela dividida verticalmente em dois painéis:
- **Esquerdo (40%):** painel de branding fixo, idêntico em login e register
- **Direito (60%):** formulário, muda conforme a rota

Em telas menores que 768px, os painéis empilham (coluna): branding em cima, formulário embaixo.

### Paleta de cores — Obsidian + Gold
| Token | Valor | Uso |
|---|---|---|
| `--accent` | `#EBD07F` | Botões, links, ícones ativos, borda de campo em foco |
| `--bg-deep` | `#0F1014` | Fundo do painel esquerdo (gradient end) |
| `--bg-panel` | `#1e2028` | Fundo do painel esquerdo (gradient start) |
| `--bg-form` | `#16171d` | Fundo do painel direito |
| `--bg-input` | `#1f2028` | Background dos campos |
| `--border` | `#2e303a` | Bordas padrão |
| `--text-primary` | `#F3F4F6` | Títulos e valores de campo preenchido |
| `--text-secondary` | `#9ca3af` | Labels, textos secundários |
| `--text-muted` | `#6b7280` | Placeholders, helpers |
| `--error` | `#f87171` | Mensagens de erro |

### Painel esquerdo (branding)
- Logo (ícone clock/relógio SVG, 48×48px, fundo `#EBD07F`, border-radius 14px)
- Nome **CHRONOS UP** em `#EBD07F`, uppercase, letter-spacing
- Divisor horizontal sutil
- 3 feature bullets com dot `#EBD07F`:
  1. Upload e indexação de PDFs
  2. Perguntas em linguagem natural
  3. Respostas com fontes citadas
- Dois círculos decorativos sutis no background (opacidade ~6%)

---

## Rotas e Navegação

| Rota | Componente | Descrição |
|---|---|---|
| `/login` | `LoginPage` | Formulário de login. Redirect para `/` se já autenticado. |
| `/register` | `RegisterPage` | Formulário de cadastro. Redirect para `/` se já autenticado. |
| `/` | `App` (placeholder) | Destino pós-autenticação (a ser implementado). |

Navegação entre telas via links internos:
- Login → "Criar conta" → `/register`
- Register → "Já tem uma conta? Entrar" → `/login`

---

## Formulários

### Login (`POST /onboarding/users/login`)
**Campos:**
- `email` — tipo email, obrigatório, validação de formato
- `password` — tipo password, obrigatório, mínimo 6 caracteres, toggle show/hide

**Schema Zod:**
```ts
z.object({
  email: z.string().email('E-mail inválido'),
  password: z.string().min(6, 'Mínimo 6 caracteres'),
})
```

**Erros de API mapeados:**
- `401` → "E-mail ou senha incorretos"
- `400` → "Dados inválidos"

### Cadastro (`POST /onboarding/users`)
**Campos:**
- `name` — texto, obrigatório, mínimo 1 caractere
- `email` — tipo email, obrigatório, validação de formato
- `password` — tipo password, obrigatório, mínimo 6 caracteres, toggle show/hide

**Schema Zod:**
```ts
z.object({
  name: z.string().min(1, 'Nome obrigatório'),
  email: z.string().email('E-mail inválido'),
  password: z.string().min(6, 'Mínimo 6 caracteres'),
})
```

**Erros de API mapeados:**
- `409` → "E-mail já cadastrado"
- `400` → "Dados inválidos"

---

## Comportamentos dos Formulários

- **Validação:** React Hook Form + Zod via `@hookform/resolvers/zod`. Erros exibidos inline abaixo do campo.
- **Loading state:** botão desabilitado e com spinner (Lucide `Loader2` com `animate-spin`) durante a requisição.
- **Toggle de senha:** ícone Lucide `Eye`/`EyeOff` no campo de senha, alterna `type="password"` ↔ `type="text"`.
- **Ícones nos campos:** Lucide `Mail` no email, `Lock` na senha, `User` no nome.
- **Erro de API:** banner vermelho (`--error`) acima do botão com ícone `AlertCircle` e mensagem mapeada.
- **Sucesso:** JWT e dados do usuário salvos em `localStorage` (chaves `token` e `user`), redirect para `/`.
- **Guard:** se `localStorage` já tiver `token` ao entrar em `/login` ou `/register`, redireciona para `/` imediatamente.

---

## Estrutura de Arquivos

```
src/
├── pages/
│   ├── LoginPage.tsx
│   └── RegisterPage.tsx
├── components/auth/
│   └── AuthLayout.tsx        # Wrapper split-screen (painel esq + slot direito)
├── services/
│   └── api.ts                # Funções login() e register() com fetch
├── types/
│   └── auth.ts               # Tipos LoginPayload, RegisterPayload, AuthResponse
└── App.tsx                   # Router com rotas /login, /register, /
```

---

## Dependências a Instalar

```
react-router-dom
zod
react-hook-form
@hookform/resolvers
lucide-react
```

---

## Responsividade

| Breakpoint | Layout |
|---|---|
| `≥ 768px` | Split Screen (flex row) |
| `< 768px` | Coluna: branding compacto em cima, form embaixo |

No mobile, o painel de branding fica com altura reduzida (apenas logo + nome, sem bullets).

---

## Fora de Escopo

- Refresh token / expiração de JWT
- "Esqueci minha senha"
- OAuth / login social
- Internacionalização
