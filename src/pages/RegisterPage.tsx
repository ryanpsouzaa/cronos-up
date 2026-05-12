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
