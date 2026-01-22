"use client"

import { useEffect, useState } from "react"
import { ThumbsUp } from "lucide-react"

type ReviewHelpfulButtonProps = {
  reviewId: string
  initialHelpful: number
}

export function ReviewHelpfulButton({ reviewId, initialHelpful }: ReviewHelpfulButtonProps) {
  const [helpfulCount, setHelpfulCount] = useState(initialHelpful)
  const [isHelpful, setIsHelpful] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    let isActive = true

    const loadHelpful = async () => {
      try {
        const response = await fetch(`/api/reviews/${reviewId}/helpful`, { cache: "no-store" })
        if (!response.ok) return
        const data = await response.json().catch(() => ({}))
        if (isActive) {
          setIsHelpful(Boolean(data?.helpful))
        }
      } catch {
        // ignore
      }
    }

    loadHelpful()

    return () => {
      isActive = false
    }
  }, [reviewId])

  const handleToggle = async () => {
    if (isSaving) return
    setError("")
    setIsSaving(true)
    try {
      const response = await fetch(`/api/reviews/${reviewId}/helpful`, {
        method: isHelpful ? "DELETE" : "POST",
      })
      if (response.status === 401) {
        setError("ログインが必要です。")
        return
      }
      if (!response.ok) return
      const data = await response.json().catch(() => ({}))
      setIsHelpful(Boolean(data?.helpful))
      if (typeof data?.helpfulCount === "number") {
        setHelpfulCount(data.helpfulCount)
      } else {
        setHelpfulCount((prev) => (isHelpful ? Math.max(0, prev - 1) : prev + 1))
      }
    } catch {
      // ignore
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="flex flex-col gap-1">
      <button
        type="button"
        onClick={handleToggle}
        disabled={isSaving}
        className={`flex items-center gap-2 text-sm transition-colors ${
          isHelpful ? "text-primary" : "text-muted-foreground hover:text-primary"
        } ${isSaving ? "opacity-70" : ""}`}
        aria-pressed={isHelpful}
      >
        <ThumbsUp className="w-4 h-4" />
        <span>参考になった ({helpfulCount})</span>
      </button>
      {error && <span className="text-xs text-red-600">{error}</span>}
    </div>
  )
}
