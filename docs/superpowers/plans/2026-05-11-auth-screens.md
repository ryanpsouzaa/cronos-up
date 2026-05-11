# Auth Screens Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implementar telas de login e cadastro para o Chronos Up com Split Screen Obsidian+Gold, consumindo o Chronos Server em `http://localhost:3333`.

**Architecture:** `AuthLayout` é o wrapper de split screen compartilhado; `LoginPage` e `RegisterPage` usam `react-hook-form` + Zod para validação e chamam `api.ts` para comunicar com o servidor. O roteamento é gerenciado por `react-router-dom` em `App.tsx`.

**Tech Stack:** React 19, TypeScript, Vite, react-router-dom, react-hook-form, @hookform/resolvers, zod, lucide-react

> **Nota sobre testes:** Este projeto não possui framework de testes instalado. As etapas de verificação usam o servidor de desenvolvimento (`npm run dev`) em vez de testes automatizados.

---

### Task 1: Instalar dependências

**Files:**
- Modify: `package.json` (via npm install)

- [ ] **Step 1: Instalar as dependências**

```bash
cd "c:/Users/ryane/Desktop/cronos-up/cronos-web"
npm install react-router-dom zod react-hook-form @hookform/resolvers lucide-react
```

Saída esperada: mensagem de sucesso do npm com os 5 pacotes adicionados.

- [ ] **Step 2: Verificar que as dependências apareceram no package.json**

Abrir `package.json` e confirmar que `dependencies` contém:
```json
"@hookform/resolvers": "...",
"lucide-react": "...",
"react-hook-form": "...",
"react-router-dom": "...",
"zod": "..."
```

- [ ] **Step 3: Commit**

```bash
git add package.json package-lock.json
git commit -m "chore: install auth dependencies (router, forms, validation, icons)"
```

---

### Task 2: Limpar template e atualizar tokens de CSS

**Files:**
- Modify: `src/index.css`
- Modify: `src/App.css`

- [ ] **Step 1: Substituir o conteúdo completo de `src/index.css`**

```css
:root {
  --accent: #EBD07F;
  --accent-bg: rgba(235, 208, 127, 0.1);
  --accent-border: rgba(235, 208, 127, 0.5);

  --bg-deep: #0F1014;
  --bg-panel: #1e2028;
  --bg-form: #16171d;
  --bg-input: #1f2028;

  --border: #2e303a;

  --text-primary: #F3F4F6;
  --text-secondary: #9ca3af;
  --text-muted: #6b7280;
  --error: #f87171;

  --sans: system-ui, 'Segoe UI', Roboto, sans-serif;
  --mono: ui-monospace, Consolas, monospace;

  font: 16px/145% var(--sans);
  letter-spacing: 0.16px;
  color-scheme: dark;
  color: var(--text-secondary);
  background: var(--bg-form);
  font-synthesis: none;
  text-rendering: optimizeLegibility;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

*,
*::before,
*::after {
  box-sizing: border-box;
}

body {
  margin: 0;
}

#root {
  min-height: 100vh;
}

h1, h2 {
  font-family: var(--sans);
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
}
```

- [ ] **Step 2: Substituir o conteúdo completo de `src/App.css`**

```css
/* App-level styles — auth styles live in src/components/auth/auth.css */
```

- [ ] **Step 3: Commit**

```bash
git add src/index.css src/App.css
git commit -m "style: replace Vite template styles with Obsidian+Gold design tokens"
```

---

### Task 3: Criar tipos de autenticação

**Files:**
- Create: `src/types/auth.ts`

- [ ] **Step 1: Criar o arquivo `src/types/auth.ts`**

```ts
export interface LoginPayload {
  email: string
  password: string
}

export interface RegisterPayload {
  name: string
  email: string
  password: string
}

export interface AuthUser {
  id: string
  name: string
  email: string
  createdAt: string
  updatedAt: string
}

export interface AuthResponse {
  token: string
  user: AuthUser
}

export interface ApiError {
  status: number
  message: string
}
```

- [ ] **Step 2: Commit**

```bash
git add src/types/auth.ts
git commit -m "feat: add auth TypeScript types"
```

---

### Task 4: Criar serviço de API

**Files:**
- Create: `src/services/api.ts`

- [ ] **Step 1: Criar o arquivo `src/services/api.ts`**

```ts
import type { AuthResponse, LoginPayload, RegisterPayload, ApiError } from '../types/auth'

const BASE_URL = 'http://localhost:3333'

async function handleResponse<T>(res: Response): Promise<T> {
  if (res.ok) return res.json()
  const data: { error?: string } = await res.json().catch(() => ({}))
  const error: ApiError = { status: res.status, message: data.error ?? 'Erro desconhecido' }
  throw error
}

export async function loginUser(payload: LoginPayload): Promise<AuthResponse> {
  const res = await fetch(`${BASE_URL}/onboarding/users/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  return handleResponse<AuthResponse>(res)
}

export async function registerUser(payload: RegisterPayload): Promise<AuthResponse> {
  const res = await fetch(`${BASE_URL}/onboarding/users`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  return handleResponse<AuthResponse>(res)
}

export function saveAuth(response: AuthResponse): void {
  localStorage.setItem('token', response.token)
  localStorage.setItem('user', JSON.stringify(response.user))
}

export function getToken(): string | null {
  return localStorage.getItem('token')
}
```

- [ ] **Step 2: Commit**

```bash
git add src/services/api.ts
git commit -m "feat: add API service with login, register and auth helpers"
```

---

### Task 5: Criar AuthLayout e estilos de auth

**Files:**
- Create: `src/components/auth/AuthLayout.tsx`
- Create: `src/components/auth/auth.css`

- [ ] **Step 1: Criar `src/components/auth/auth.css`**

```css
/* ── Layout ─────────────────────────────────────── */
.auth-layout {
  display: flex;
  min-height: 100vh;
}

/* ── Painel esquerdo (branding) ──────────────────── */
.auth-brand {
  flex: 0 0 40%;
  background: linear-gradient(160deg, var(--bg-panel), var(--bg-deep));
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 48px 40px;
  position: relative;
  overflow: hidden;
}

.auth-brand::before,
.auth-brand::after {
  content: '';
  position: absolute;
  border-radius: 50%;
  border: 1px solid rgba(235, 208, 127, 0.06);
  pointer-events: none;
}

.auth-brand::before {
  width: 320px;
  height: 320px;
  bottom: -90px;
  left: -90px;
}

.auth-brand::after {
  width: 220px;
  height: 220px;
  top: -70px;
  right: -70px;
}

.auth-brand-logo {
  width: 56px;
  height: 56px;
  background: var(--accent);
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 0 28px rgba(235, 208, 127, 0.3);
  margin-bottom: 16px;
  flex-shrink: 0;
}

.auth-brand-name {
  color: var(--accent);
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 3px;
  margin-bottom: 14px;
}

.auth-brand-divider {
  width: 40px;
  height: 1px;
  background: rgba(235, 208, 127, 0.3);
  margin-bottom: 22px;
}

.auth-brand-features {
  display: flex;
  flex-direction: column;
  gap: 13px;
  width: 100%;
  max-width: 220px;
}

.auth-brand-feature {
  display: flex;
  align-items: center;
  gap: 10px;
}

.auth-brand-feature-dot {
  width: 6px;
  height: 6px;
  background: var(--accent);
  border-radius: 50%;
  flex-shrink: 0;
}

.auth-brand-feature span {
  color: var(--text-secondary);
  font-size: 13px;
  line-height: 1.4;
}

/* ── Painel direito (formulário) ─────────────────── */
.auth-form-panel {
  flex: 1;
  background: var(--bg-form);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 48px 40px;
}

.auth-form-wrapper {
  width: 100%;
  max-width: 340px;
}

/* ── Cabeçalho do form ───────────────────────────── */
.auth-form-title {
  color: var(--text-primary);
  font-size: 24px;
  font-weight: 600;
  margin: 0 0 6px;
  letter-spacing: -0.3px;
}

.auth-form-subtitle {
  color: var(--text-muted);
  font-size: 14px;
  margin: 0 0 28px;
}

/* ── Campo de input ──────────────────────────────── */
.auth-field {
  margin-bottom: 16px;
}

.auth-field-label {
  display: block;
  color: var(--text-secondary);
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.8px;
  text-transform: uppercase;
  margin-bottom: 6px;
}

.auth-field-wrap {
  display: flex;
  align-items: center;
  gap: 10px;
  background: var(--bg-input);
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 12px 14px;
  transition: border-color 0.15s;
}

.auth-field-wrap:focus-within {
  border-color: var(--accent);
}

.auth-field-wrap.field-error {
  border-color: var(--error);
}

.auth-field-wrap input {
  flex: 1;
  background: none;
  border: none;
  outline: none;
  color: var(--text-primary);
  font-size: 14px;
  font-family: inherit;
  min-width: 0;
}

.auth-field-wrap input::placeholder {
  color: var(--text-muted);
}

.auth-field-icon {
  color: var(--text-muted);
  flex-shrink: 0;
}

.auth-field-toggle {
  background: none;
  border: none;
  padding: 0;
  cursor: pointer;
  color: var(--text-muted);
  display: flex;
  align-items: center;
  flex-shrink: 0;
  transition: color 0.15s;
}

.auth-field-toggle:hover {
  color: var(--text-secondary);
}

.auth-field-error-msg {
  color: var(--error);
  font-size: 11px;
  margin-top: 5px;
}

/* ── Erro de API ─────────────────────────────────── */
.auth-api-error {
  display: flex;
  align-items: center;
  gap: 8px;
  background: rgba(248, 113, 113, 0.1);
  border: 1px solid rgba(248, 113, 113, 0.25);
  border-radius: 8px;
  padding: 10px 12px;
  margin-bottom: 16px;
  color: var(--error);
  font-size: 13px;
}

/* ── Botão de submit ─────────────────────────────── */
.auth-submit-btn {
  width: 100%;
  background: var(--accent);
  color: #0F1014;
  border: none;
  border-radius: 10px;
  padding: 13px;
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 0.3px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  box-shadow: 0 0 20px rgba(235, 208, 127, 0.2);
  transition: opacity 0.15s, box-shadow 0.15s;
  margin-top: 8px;
  margin-bottom: 20px;
}

.auth-submit-btn:hover:not(:disabled) {
  box-shadow: 0 0 30px rgba(235, 208, 127, 0.35);
}

.auth-submit-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* ── Rodapé do form ──────────────────────────────── */
.auth-footer {
  text-align: center;
  color: var(--text-muted);
  font-size: 13px;
  margin: 0;
}

.auth-footer a {
  color: var(--accent);
  font-weight: 600;
  text-decoration: none;
  margin-left: 4px;
}

.auth-footer a:hover {
  text-decoration: underline;
}

/* ── Spinner ─────────────────────────────────────── */
@keyframes auth-spin {
  to { transform: rotate(360deg); }
}

.auth-spinner {
  animation: auth-spin 0.7s linear infinite;
}

/* ── Responsivo ──────────────────────────────────── */
@media (max-width: 768px) {
  .auth-layout {
    flex-direction: column;
  }

  .auth-brand {
    flex: 0 0 auto;
    padding: 32px 24px;
  }

  .auth-brand-features {
    display: none;
  }

  .auth-form-panel {
    padding: 32px 24px;
  }
}
```

- [ ] **Step 2: Criar `src/components/auth/AuthLayout.tsx`**

```tsx
import { Clock } from 'lucide-react'
import './auth.css'

interface AuthLayoutProps {
  children: React.ReactNode
}

export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="auth-layout">
      <div className="auth-brand">
        <div className="auth-brand-logo">
          <Clock size={26} color="#0F1014" strokeWidth={2.5} />
        </div>
        <div className="auth-brand-name">CHRONOS UP</div>
        <div className="auth-brand-divider" />
        <div className="auth-brand-features">
          <div className="auth-brand-feature">
            <div className="auth-brand-feature-dot" />
            <span>Upload e indexação de PDFs</span>
          </div>
          <div className="auth-brand-feature">
            <div className="auth-brand-feature-dot" />
            <span>Perguntas em linguagem natural</span>
          </div>
          <div className="auth-brand-feature">
            <div className="auth-brand-feature-dot" />
            <span>Respostas com fontes citadas</span>
          </div>
        </div>
      </div>

      <div className="auth-form-panel">
        <div className="auth-form-wrapper">
          {children}
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 3: Commit**

```bash
git add src/components/auth/AuthLayout.tsx src/components/auth/auth.css
git commit -m "feat: add AuthLayout split-screen component with Obsidian+Gold theme"
```

---

### Task 6: Criar LoginPage

**Files:**
- Create: `src/pages/LoginPage.tsx`

- [ ] **Step 1: Criar `src/pages/LoginPage.tsx`**

```tsx
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Mail, Lock, Eye, EyeOff, AlertCircle, Loader2 } from 'lucide-react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { AuthLayout } from '../components/auth/AuthLayout'
import { loginUser, saveAuth, getToken } from '../services/api'
import type { ApiError } from '../types/auth'

const schema = z.object({
  email: z.string().email('E-mail inválido'),
  password: z.string().min(6, 'Mínimo 6 caracteres'),
})

type FormData = z.infer<typeof schema>

export function LoginPage() {
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [apiError, setApiError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) })

  // guard: hooks devem ser chamados antes do early return
  if (getToken()) return <Navigate to="/" replace />

  const onSubmit = async (data: FormData) => {
    setApiError(null)
    try {
      const response = await loginUser(data)
      saveAuth(response)
      navigate('/')
    } catch (err) {
      const error = err as ApiError
      if (error.status === 401) setApiError('E-mail ou senha incorretos')
      else setApiError(error.message ?? 'Erro ao fazer login')
    }
  }

  return (
    <AuthLayout>
      <h1 className="auth-form-title">Bem-vindo de volta</h1>
      <p className="auth-form-subtitle">Entre na sua conta para continuar</p>

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="auth-field">
          <label className="auth-field-label">E-mail</label>
          <div className={`auth-field-wrap${errors.email ? ' field-error' : ''}`}>
            <Mail size={16} className="auth-field-icon" />
            <input
              type="email"
              placeholder="seu@email.com"
              autoComplete="email"
              {...register('email')}
            />
          </div>
          {errors.email && (
            <span className="auth-field-error-msg">{errors.email.message}</span>
          )}
        </div>

        <div className="auth-field">
          <label className="auth-field-label">Senha</label>
          <div className={`auth-field-wrap${errors.password ? ' field-error' : ''}`}>
            <Lock size={16} className="auth-field-icon" />
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="••••••••"
              autoComplete="current-password"
              {...register('password')}
            />
            <button
              type="button"
              className="auth-field-toggle"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Esconder senha' : 'Mostrar senha'}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {errors.password && (
            <span className="auth-field-error-msg">{errors.password.message}</span>
          )}
        </div>

        {apiError && (
          <div className="auth-api-error">
            <AlertCircle size={15} />
            {apiError}
          </div>
        )}

        <button type="submit" className="auth-submit-btn" disabled={isSubmitting}>
          {isSubmitting && <Loader2 size={16} className="auth-spinner" />}
          {isSubmitting ? 'Entrando...' : 'Entrar'}
        </button>
      </form>

      <p className="auth-footer">
        Não tem uma conta?
        <Link to="/register">Criar conta</Link>
      </p>
    </AuthLayout>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/pages/LoginPage.tsx
git commit -m "feat: add LoginPage with react-hook-form, Zod validation and API integration"
```

---

### Task 7: Criar RegisterPage

**Files:**
- Create: `src/pages/RegisterPage.tsx`

- [ ] **Step 1: Criar `src/pages/RegisterPage.tsx`**

```tsx
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { User, Mail, Lock, Eye, EyeOff, AlertCircle, Loader2 } from 'lucide-react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { AuthLayout } from '../components/auth/AuthLayout'
import { registerUser, saveAuth, getToken } from '../services/api'
import type { ApiError } from '../types/auth'

const schema = z.object({
  name: z.string().min(1, 'Nome obrigatório'),
  email: z.string().email('E-mail inválido'),
  password: z.string().min(6, 'Mínimo 6 caracteres'),
})

type FormData = z.infer<typeof schema>

export function RegisterPage() {
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [apiError, setApiError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) })

  // guard: hooks devem ser chamados antes do early return
  if (getToken()) return <Navigate to="/" replace />

  const onSubmit = async (data: FormData) => {
    setApiError(null)
    try {
      const response = await registerUser(data)
      saveAuth(response)
      navigate('/')
    } catch (err) {
      const error = err as ApiError
      if (error.status === 409) setApiError('E-mail já cadastrado')
      else if (error.status === 400) setApiError('Dados inválidos')
      else setApiError(error.message ?? 'Erro ao criar conta')
    }
  }

  return (
    <AuthLayout>
      <h1 className="auth-form-title">Criar conta</h1>
      <p className="auth-form-subtitle">Comece sua jornada acadêmica com IA</p>

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="auth-field">
          <label className="auth-field-label">Nome</label>
          <div className={`auth-field-wrap${errors.name ? ' field-error' : ''}`}>
            <User size={16} className="auth-field-icon" />
            <input
              type="text"
              placeholder="Seu nome"
              autoComplete="name"
              {...register('name')}
            />
          </div>
          {errors.name && (
            <span className="auth-field-error-msg">{errors.name.message}</span>
          )}
        </div>

        <div className="auth-field">
          <label className="auth-field-label">E-mail</label>
          <div className={`auth-field-wrap${errors.email ? ' field-error' : ''}`}>
            <Mail size={16} className="auth-field-icon" />
            <input
              type="email"
              placeholder="seu@email.com"
              autoComplete="email"
              {...register('email')}
            />
          </div>
          {errors.email && (
            <span className="auth-field-error-msg">{errors.email.message}</span>
          )}
        </div>

        <div className="auth-field">
          <label className="auth-field-label">
            Senha{' '}
            <span style={{ textTransform: 'none', letterSpacing: 0, fontWeight: 400 }}>
              (mín. 6 caracteres)
            </span>
          </label>
          <div className={`auth-field-wrap${errors.password ? ' field-error' : ''}`}>
            <Lock size={16} className="auth-field-icon" />
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="••••••••"
              autoComplete="new-password"
              {...register('password')}
            />
            <button
              type="button"
              className="auth-field-toggle"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Esconder senha' : 'Mostrar senha'}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {errors.password && (
            <span className="auth-field-error-msg">{errors.password.message}</span>
          )}
        </div>

        {apiError && (
          <div className="auth-api-error">
            <AlertCircle size={15} />
            {apiError}
          </div>
        )}

        <button type="submit" className="auth-submit-btn" disabled={isSubmitting}>
          {isSubmitting && <Loader2 size={16} className="auth-spinner" />}
          {isSubmitting ? 'Criando conta...' : 'Criar conta'}
        </button>
      </form>

      <p className="auth-footer">
        Já tem uma conta?
        <Link to="/login">Entrar</Link>
      </p>
    </AuthLayout>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/pages/RegisterPage.tsx
git commit -m "feat: add RegisterPage with name/email/password fields and API integration"
```

---

### Task 8: Conectar roteamento em App.tsx

**Files:**
- Modify: `src/App.tsx`

- [ ] **Step 1: Substituir o conteúdo de `src/App.tsx`**

```tsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { LoginPage } from './pages/LoginPage'
import { RegisterPage } from './pages/RegisterPage'
import { getToken } from './services/api'
import './App.css'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route
          path="/"
          element={
            getToken() ? (
              <div style={{ color: 'var(--text-primary)', padding: 40 }}>
                Dashboard em breve...
              </div>
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
```

- [ ] **Step 2: Commit**

```bash
git add src/App.tsx
git commit -m "feat: wire react-router-dom with /login, /register and / routes"
```

---

### Task 9: Verificação end-to-end

- [ ] **Step 1: Iniciar o servidor de desenvolvimento**

```bash
npm run dev
```

Abrir `http://localhost:5173` no navegador.

- [ ] **Step 2: Verificar redirect inicial**

Acessar `http://localhost:5173/` sem token no localStorage. Confirmar redirect para `/login`.

- [ ] **Step 3: Verificar visual do login**

Confirmar:
- Split screen aparece corretamente (painel esquerdo escuro + painel direito)
- Logo Clock + "CHRONOS UP" em dourado no painel esquerdo
- 3 feature bullets visíveis
- Formulário com campos E-mail e Senha no painel direito

- [ ] **Step 4: Verificar validações do login**

Clicar em "Entrar" com campos vazios. Confirmar mensagens:
- E-mail: "E-mail inválido"
- Senha: "Mínimo 6 caracteres"

Digitar e-mail inválido (ex: `abc`). Confirmar borda vermelha + mensagem "E-mail inválido".

- [ ] **Step 5: Verificar navegação para cadastro**

Clicar em "Criar conta". Confirmar redirect para `/register` com mesmo layout split screen e 3 campos (Nome, E-mail, Senha).

- [ ] **Step 6: Verificar validações do cadastro**

Submeter formulário vazio. Confirmar:
- Nome: "Nome obrigatório"
- E-mail: "E-mail inválido"
- Senha: "Mínimo 6 caracteres"

- [ ] **Step 7: Verificar toggle de senha**

Clicar no ícone de olho em ambas as telas. Confirmar que o campo alterna entre texto oculto e visível, e o ícone muda entre Eye e EyeOff.

- [ ] **Step 8: Verificar responsividade**

Redimensionar a janela para menos de 768px. Confirmar que o layout muda para coluna (branding em cima, form embaixo) e os bullets somem.

- [ ] **Step 9: Testar login com servidor rodando (opcional)**

Se o Chronos Server estiver rodando em `http://localhost:3333`, testar login com credenciais inválidas e confirmar o banner de erro vermelho "E-mail ou senha incorretos".

- [ ] **Step 10: Commit final**

```bash
git add .
git commit -m "chore: verify auth screens implementation complete"
```
