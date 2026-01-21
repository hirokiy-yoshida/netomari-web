'use client'

import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { getCurrentUser } from '@/lib/auth'

interface AuthGuardProps {
  children: React.ReactNode
}

export function AuthGuard({ children }: AuthGuardProps) {
  const router = useRouter()
  const pathname = usePathname()
  const [isChecking, setIsChecking] = useState(true)
  const [isAuthed, setIsAuthed] = useState(false)

  useEffect(() => {
    let isActive = true
    const checkAuth = async () => {
      const user = await getCurrentUser()
      if (!isActive) return

      if (!user) {
        const returnUrl = encodeURIComponent(pathname)
        router.push(`/login?redirect=${returnUrl}`)
        setIsAuthed(false)
      } else {
        setIsAuthed(true)
      }

      setIsChecking(false)
    }

    checkAuth()

    return () => {
      isActive = false
    }
  }, [router, pathname])

  // Show nothing while checking auth (prevents flash of protected content)
  if (isChecking || !isAuthed) {
    return null
  }

  return <>{children}</>
}
