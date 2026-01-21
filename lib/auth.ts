export interface AuthUser {
  id: string
  email: string
  firstName: string
  lastName: string
  rank: 'Bronze' | 'Silver' | 'Gold' | 'Platinum'
  phoneNumber?: string | null
  dateOfBirth?: string | null
  postalCode?: string | null
  prefecture?: string | null
  city?: string | null
  address?: string | null
  building?: string | null
  createdAt?: string
}

export interface AuthResult {
  user: AuthUser | null
  error?: string
}

async function handleAuthResponse(response: Response): Promise<AuthResult> {
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    return {
      user: null,
      error: data?.error ?? '認証に失敗しました。',
    }
  }
  return { user: data?.user ?? null }
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  if (typeof window === 'undefined') return null
  const response = await fetch('/api/auth/me', { cache: 'no-store' })
  const result = await handleAuthResponse(response)
  return result.user
}

export async function login(email: string, password: string): Promise<AuthResult> {
  const response = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })

  return handleAuthResponse(response)
}

export async function register(userData: Record<string, unknown>): Promise<AuthResult> {
  const response = await fetch('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userData),
  })

  return handleAuthResponse(response)
}

export async function logout(): Promise<void> {
  await fetch('/api/auth/logout', { method: 'POST' })
}
