import type { AuthResponse, LoginPayload, RegisterPayload, ApiError } from '../types/auth'

const BASE_URL = ''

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
