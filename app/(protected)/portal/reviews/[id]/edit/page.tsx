"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { CheckCircle, Star } from "lucide-react"

type ReviewForm = {
  rating: string
  title: string
  content: string
  pros: string
  cons: string
  images: string
}

export default function ReviewEditPage() {
  const router = useRouter()
  const params = useParams()
  const reviewId = params?.id as string
  const [form, setForm] = useState<ReviewForm>({
    rating: "5",
    title: "",
    content: "",
    pros: "",
    cons: "",
    images: "",
  })
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showConfirmModal, setShowConfirmModal] = useState(false)
  const [showSuccessModal, setShowSuccessModal] = useState(false)

  useEffect(() => {
    let isActive = true

    const loadReview = async () => {
      setIsLoading(true)
      setError("")
      try {
        const response = await fetch(`/api/reviews/${reviewId}?mine=1`, { cache: "no-store" })
        if (!response.ok) {
          const data = await response.json().catch(() => ({}))
          if (isActive) {
            setError(data?.error ?? "レビューの取得に失敗しました。")
          }
          return
        }
        const data = await response.json()
        if (!isActive) return
        const review = data?.review
        setForm({
          rating: String(review?.rating ?? 5),
          title: review?.title ?? "",
          content: review?.content ?? "",
          pros: Array.isArray(review?.pros) ? review.pros.join(", ") : "",
          cons: Array.isArray(review?.cons) ? review.cons.join(", ") : "",
          images: Array.isArray(review?.images) ? review.images.join(", ") : "",
        })
      } catch {
        if (isActive) setError("レビューの取得に失敗しました。")
      } finally {
        if (isActive) setIsLoading(false)
      }
    }

    if (reviewId) {
      loadReview()
    }

    return () => {
      isActive = false
    }
  }, [reviewId])

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleConfirm = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError("")

    if (!form.title.trim() || !form.content.trim()) {
      setError("必須項目を入力してください。")
      return
    }

    setShowConfirmModal(true)
  }

  const handleSubmit = async () => {
    setIsSubmitting(true)
    try {
      const response = await fetch(`/api/reviews/${reviewId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rating: Number(form.rating),
          title: form.title,
          content: form.content,
          pros: form.pros.split(",").map((item) => item.trim()).filter(Boolean),
          cons: form.cons.split(",").map((item) => item.trim()).filter(Boolean),
          images: form.images.split(",").map((item) => item.trim()).filter(Boolean),
        }),
      })
      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        setError(data?.error ?? "レビューの更新に失敗しました。")
        return
      }
      setShowSuccessModal(true)
    } catch {
      setError("レビューの更新に失敗しました。")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleGoToReviews = () => {
    setShowSuccessModal(false)
    router.push("/portal/reviews")
  }

  return (
    <main className="min-h-screen flex flex-col">
      <Header />

      <div className="flex-1 bg-linear-to-br from-primary/5 via-background to-primary/10 pt-24 pb-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl sm:text-4xl font-bold text-foreground mb-2">レビューを編集</h1>
            <p className="text-muted-foreground">
              登録済みのレビュー内容を更新できます。
            </p>
          </div>

          {isLoading ? (
            <div className="rounded-xl border border-dashed border-border p-6 text-center text-muted-foreground">
              読み込み中...
            </div>
          ) : (
            <form onSubmit={handleConfirm} className="bg-card rounded-2xl border border-border p-6 space-y-6">
              {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  評価 <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Star className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <select
                    name="rating"
                    value={form.rating}
                    onChange={handleChange}
                    className="w-full pl-10 pr-4 py-3 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    {[5, 4, 3, 2, 1].map((value) => (
                      <option key={value} value={value}>
                        {value} / 5
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  タイトル <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  本文 <span className="text-red-500">*</span>
                </label>
                <textarea
                  name="content"
                  value={form.content}
                  onChange={handleChange}
                  rows={6}
                  className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">良かった点（カンマ区切り）</label>
                <input
                  type="text"
                  name="pros"
                  value={form.pros}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">改善点（カンマ区切り）</label>
                <input
                  type="text"
                  name="cons"
                  value={form.cons}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">画像URL（カンマ区切り）</label>
                <input
                  type="text"
                  name="images"
                  value={form.images}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <Button type="submit" className="bg-primary hover:bg-primary/90" disabled={isSubmitting}>
                  {isSubmitting ? "更新中..." : "更新する"}
                </Button>
                <Button type="button" variant="outline" onClick={() => router.back()}>
                  キャンセル
                </Button>
                <Button type="button" variant="ghost" asChild>
                  <Link href="/portal/reviews">レビュー一覧へ</Link>
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>

      <Footer />

      {showConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
          <div className="w-full max-w-md rounded-2xl bg-card p-6 shadow-xl">
            <h2 className="text-xl font-semibold text-foreground mb-4">この内容で更新しますか？</h2>
            <div className="space-y-3 text-sm text-muted-foreground">
              <div>
                <p className="font-medium text-foreground">評価:</p>
                <p className="ml-2">{form.rating} / 5</p>
              </div>
              <div>
                <p className="font-medium text-foreground">タイトル:</p>
                <p className="ml-2">{form.title}</p>
              </div>
              <div>
                <p className="font-medium text-foreground">本文:</p>
                <p className="ml-2 whitespace-pre-wrap">{form.content}</p>
              </div>
            </div>
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Button variant="outline" onClick={() => setShowConfirmModal(false)}>
                修正する
              </Button>
              <Button
                className="bg-primary hover:bg-primary/90"
                onClick={handleSubmit}
                disabled={isSubmitting}
              >
                {isSubmitting ? "更新中..." : "この内容で更新"}
              </Button>
            </div>
          </div>
        </div>
      )}

      {showSuccessModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
          <div className="w-full max-w-md rounded-2xl bg-card p-6 text-center shadow-xl">
            <CheckCircle className="mx-auto h-16 w-16 text-green-500" />
            <h2 className="mt-4 text-2xl font-bold text-foreground">レビューを更新しました！</h2>
            <p className="mt-2 text-muted-foreground">
              レビュー一覧で内容を確認してください。
            </p>
            <Button onClick={handleGoToReviews} className="mt-6 w-full">
              レビュー一覧へ
            </Button>
          </div>
        </div>
      )}
    </main>
  )
}
