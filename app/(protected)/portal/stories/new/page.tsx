'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { Button } from '@/components/ui/button'
import { FileText, MapPin, Tag, Image as ImageIcon } from 'lucide-react'

export default function StoryNewPage() {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [isConfirmOpen, setIsConfirmOpen] = useState(false)
  const [isSuccessOpen, setIsSuccessOpen] = useState(false)
  const [pendingPayload, setPendingPayload] = useState<null | {
    title: string
    content: string
    location: string | null
    coverImage: string | null
    tags: string[]
    status: 'Published'
  }>(null)
  const [formData, setFormData] = useState({
    title: '',
    location: '',
    tags: '',
    coverImage: '',
    content: '',
  })

  const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = event.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const buildPayload = () => ({
    title: formData.title.trim(),
    content: formData.content.trim(),
    location: formData.location.trim() || null,
    coverImage: formData.coverImage.trim() || null,
    tags: formData.tags
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean),
    status: 'Published' as const,
  })

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    if (isSubmitting) return
    const form = event.currentTarget
    if (!form.checkValidity()) {
      form.reportValidity()
      return
    }
    const payload = buildPayload()
    setPendingPayload(payload)
    setIsConfirmOpen(true)
  }

  const handleConfirmPost = async () => {
    if (!pendingPayload) return
    setError('')
    setIsSubmitting(true)
    setIsConfirmOpen(false)

    try {
      const response = await fetch('/api/stories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(pendingPayload),
      })

      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        setError(data?.error ?? '投稿に失敗しました。')
        return
      }

      setIsSuccessOpen(true)
      setFormData({
        title: '',
        location: '',
        tags: '',
        coverImage: '',
        content: '',
      })
    } catch {
      setError('投稿に失敗しました。')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="min-h-screen flex flex-col">
      <Header />

      <div className="flex-1 bg-gradient-to-br from-primary/5 via-background to-primary/10 pt-24 pb-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl sm:text-4xl font-bold text-foreground mb-2">
              体験記を投稿
            </h1>
            <p className="text-muted-foreground">
              旅の思い出をコミュニティにシェアしましょう
            </p>
          </div>

          <form onSubmit={handleSubmit} className="bg-card rounded-2xl border border-border p-8 space-y-6">
            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                タイトル <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <FileText className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input
                  type="text"
                  name="title"
                  required
                  value={formData.title}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-3 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="例：田沢湖・乳頭温泉郷で癒しの3日間"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">場所</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-3 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="例：秋田県仙北市"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">タグ</label>
              <div className="relative">
                <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input
                  type="text"
                  name="tags"
                  value={formData.tags}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-3 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="例：秋田, 温泉, 絶景"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">カバー画像URL</label>
              <div className="relative">
                <ImageIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input
                  type="url"
                  name="coverImage"
                  value={formData.coverImage}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-3 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="https://example.com/cover.jpg"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                本文 <span className="text-red-500">*</span>
              </label>
              <textarea
                name="content"
                required
                rows={8}
                value={formData.content}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                placeholder="旅の記録やおすすめポイントを入力してください"
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                type="submit"
                className="bg-primary hover:bg-primary/90"
                disabled={isSubmitting}
              >
                {isSubmitting ? '投稿中...' : '投稿する'}
              </Button>
              <Button type="button" variant="outline" onClick={() => router.back()}>
                キャンセル
              </Button>
            </div>
          </form>
        </div>
      </div>

      <Footer />

      {isConfirmOpen && pendingPayload && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
          <div className="w-full max-w-2xl rounded-2xl bg-card p-6 shadow-xl">
            <div className="mb-4">
              <h2 className="text-xl font-semibold text-foreground">投稿内容の確認</h2>
              <p className="text-sm text-muted-foreground">
                この内容で投稿します。よろしいですか？
              </p>
            </div>

            <div className="space-y-4 text-sm">
              <div>
                <p className="text-muted-foreground">タイトル</p>
                <p className="font-medium text-foreground">{pendingPayload.title}</p>
              </div>
              <div>
                <p className="text-muted-foreground">場所</p>
                <p className="font-medium text-foreground">
                  {pendingPayload.location || '未入力'}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">タグ</p>
                {pendingPayload.tags.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {pendingPayload.tags.map((tag) => (
                      <span key={tag} className="rounded-md bg-primary/10 px-2 py-1 text-primary">
                        #{tag}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="font-medium text-foreground">未入力</p>
                )}
              </div>
              <div>
                <p className="text-muted-foreground">カバー画像URL</p>
                {pendingPayload.coverImage ? (
                  <a
                    href={pendingPayload.coverImage}
                    className="break-all text-primary underline-offset-4 hover:underline"
                    target="_blank"
                    rel="noreferrer"
                  >
                    {pendingPayload.coverImage}
                  </a>
                ) : (
                  <p className="font-medium text-foreground">未入力</p>
                )}
              </div>
              <div>
                <p className="text-muted-foreground">本文</p>
                <div className="rounded-lg border border-border bg-background px-4 py-3 text-foreground whitespace-pre-wrap">
                  {pendingPayload.content}
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsConfirmOpen(false)}
                disabled={isSubmitting}
              >
                修正する
              </Button>
              <Button
                type="button"
                className="bg-primary hover:bg-primary/90"
                onClick={handleConfirmPost}
                disabled={isSubmitting}
              >
                {isSubmitting ? '投稿中...' : 'この内容で投稿'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {isSuccessOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
          <div className="w-full max-w-lg rounded-2xl bg-card p-6 shadow-xl">
            <h2 className="text-xl font-semibold text-foreground">投稿が完了しました</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              コミュニティで投稿内容を確認してください。
            </p>
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Button variant="outline" onClick={() => setIsSuccessOpen(false)}>
                閉じる
              </Button>
              <Button
                className="bg-primary hover:bg-primary/90"
                onClick={() => router.push('/portal/stories')}
              >
                コミュニティで確認する
              </Button>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
