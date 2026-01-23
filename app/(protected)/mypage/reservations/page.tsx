'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function ReservationsRedirectPage() {
  const router = useRouter()

  useEffect(() => {
    router.replace('/mypage#reservations')
  }, [router])

  return null
}
