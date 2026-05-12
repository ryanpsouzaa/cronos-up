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
