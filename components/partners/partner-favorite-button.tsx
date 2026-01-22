"use client"

import { useEffect, useState } from "react"
import { Heart } from "lucide-react"

type PartnerFavoriteButtonProps = {
  partnerId: string
}

export function PartnerFavoriteButton({ partnerId }: PartnerFavoriteButtonProps) {
  const [isFavorite, setIsFavorite] = useState(false)
  const [error, setError] = useState("")
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    let isActive = true

    const loadFavorite = async () => {
      try {
        const response = await fetch(`/api/partners/${partnerId}/favorite`, { cache: "no-store" })
        if (!response.ok) return
        const data = await response.json()
        if (isActive) {
          setIsFavorite(Boolean(data?.favorite))
        }
      } catch {
        // ignore favorite errors
      }
    }

    loadFavorite()

    return () => {
      isActive = false
    }
  }, [partnerId])

  const handleToggle = async () => {
    setError("")
    if (isSaving) return
    setIsSaving(true)
    try {
      const response = await fetch(`/api/partners/${partnerId}/favorite`, {
        method: isFavorite ? "DELETE" : "POST",
      })
      if (response.status === 401) {
        setError("お気に入りにはログインが必要です。")
        return
      }
      if (!response.ok) return
      const data = await response.json().catch(() => ({}))
      setIsFavorite(Boolean(data?.favorite))
    } catch {
      // ignore favorite errors
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <button
        type="button"
        onClick={handleToggle}
        className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
          isFavorite
            ? "border-primary bg-primary/10 text-primary"
            : "border-border text-foreground hover:border-primary/40"
        } ${isSaving ? "opacity-70" : ""}`}
        aria-pressed={isFavorite}
        disabled={isSaving}
      >
        <Heart className={`h-4 w-4 ${isFavorite ? "fill-primary text-primary" : ""}`} />
        {isSaving ? "保存中..." : isFavorite ? "お気に入り済み" : "お気に入り"}
      </button>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  )
}
