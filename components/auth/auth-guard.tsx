'use client'

import { useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { isAuthenticated } from '@/lib/auth'

interface AuthGuardProps {
  children: React.ReactNode
}

export function AuthGuard({ children }: AuthGuardProps) {
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    if (!isAuthenticated()) {
      // Redirect to login with return URL
      const returnUrl = encodeURIComponent(pathname)
      router.push(`/auth/login?redirect=${returnUrl}`)
    }
  }, [router, pathname])

  // Show nothing while checking auth (prevents flash of protected content)
  if (!isAuthenticated()) {
    return null
  }

  return <>{children}</>
}
