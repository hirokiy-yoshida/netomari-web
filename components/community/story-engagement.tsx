"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Eye, Heart } from "lucide-react"

type StoryEngagementProps = {
  storyId: string
  initialLikes: number
  initialViews: number
}

export function StoryEngagement({
  storyId,
  initialLikes,
  initialViews,
}: StoryEngagementProps) {
  const [likes, setLikes] = useState(initialLikes)
  const [views, setViews] = useState(initialViews)
  const [isLiking, setIsLiking] = useState(false)
  const [liked, setLiked] = useState(false)
  const [likeError, setLikeError] = useState("")

  useEffect(() => {
    let isActive = true

    const incrementView = async () => {
      if (typeof window !== "undefined") {
        const key = `story_viewed_${storyId}`
        if (sessionStorage.getItem(key)) {
          return
        }
        sessionStorage.setItem(key, "1")
      }
      try {
        const response = await fetch(`/api/stories/${storyId}/view`, { method: "POST" })
        if (!response.ok) return
        const data = await response.json().catch(() => ({}))
        if (!isActive) return
        if (typeof data?.views === "number") {
          setViews(data.views)
        } else {
          setViews((prev) => prev + 1)
        }
      } catch {
        // ignore view count errors
      }
    }

    incrementView()

    return () => {
      isActive = false
    }
  }, [storyId])

  useEffect(() => {
    let isActive = true

    const fetchLiked = async () => {
      try {
        const response = await fetch(`/api/stories/${storyId}/like`, { cache: "no-store" })
        if (!response.ok) return
        const data = await response.json().catch(() => ({}))
        if (!isActive) return
        setLiked(Boolean(data?.liked))
      } catch {
        // ignore liked status errors
      }
    }

    fetchLiked()

    return () => {
      isActive = false
    }
  }, [storyId])

  const handleLike = async () => {
    if (isLiking) return
    setIsLiking(true)
    setLikeError("")
    try {
      const response = await fetch(`/api/stories/${storyId}/like`, {
        method: liked ? "DELETE" : "POST",
      })
      if (response.status === 401) {
        setLikeError("いいねにはログインが必要です。")
        return
      }
      if (!response.ok) return
      const data = await response.json().catch(() => ({}))
      if (typeof data?.likes === "number") {
        setLikes(data.likes)
      } else {
        setLikes((prev) => (liked ? Math.max(0, prev - 1) : prev + 1))
      }
      setLiked(Boolean(data?.liked))
    } catch {
      // ignore like errors
    } finally {
      setIsLiking(false)
    }
  }

  return (
    <div className="flex items-center gap-4">
      <div className="flex flex-col gap-2">
        <Button
          size="lg"
          variant={liked ? "secondary" : "outline"}
          className="gap-2"
          onClick={handleLike}
          disabled={isLiking}
        >
        <Heart className="w-5 h-5" />
        {isLiking
          ? "送信中..."
          : liked
            ? `いいね取り消し ${likes}`
            : `いいね ${likes}`}
        </Button>
        {likeError && <p className="text-xs text-red-500">{likeError}</p>}
      </div>
      <div className="flex items-center gap-2 text-muted-foreground">
        <Eye className="w-5 h-5" />
        <span>{views}</span>
      </div>
    </div>
  )
}
