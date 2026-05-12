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
