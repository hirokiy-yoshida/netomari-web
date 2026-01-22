"use client"

import { useEffect, useMemo, useState } from "react"
import { Button } from "@/components/ui/button"
import { getCurrentUser } from "@/lib/auth"
import { MessageCircle, Send, Edit3, Trash2, CheckCircle2, Bell } from "lucide-react"

type Answer = {
  id: string
  content: string
  createdAt: string
  updatedAt: string
  author: { id: string; name: string }
}

type Question = {
  id: string
  content: string
  createdAt: string
  updatedAt: string
  author: { id: string; name: string }
  answers: Answer[]
}

type NotificationItem = {
  id: string
  type: "StoryQuestion" | "StoryAnswer"
  message: string
  storyId?: string | null
  questionId?: string | null
  answerId?: string | null
  createdAt: string
  readAt: string | null
}

type StoryQaProps = {
  storyId: string
  storyAuthorId: string
}

export function StoryQa({ storyId, storyAuthorId }: StoryQaProps) {
  const [questions, setQuestions] = useState<Question[]>([])
  const [questionText, setQuestionText] = useState("")
  const [answerDrafts, setAnswerDrafts] = useState<Record<string, string>>({})
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState("")
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)
  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null)
  const [editingAnswerId, setEditingAnswerId] = useState<string | null>(null)
  const [editDraft, setEditDraft] = useState("")
  const [notifications, setNotifications] = useState<NotificationItem[]>([])

  const isAuthor = useMemo(() => currentUserId === storyAuthorId, [currentUserId, storyAuthorId])
  const unreadNotifications = useMemo(
    () => notifications.filter((item) => !item.readAt),
    [notifications]
  )
  const unreadByQuestion = useMemo(() => {
    const map = new Map<string, number>()
    unreadNotifications.forEach((item) => {
      if (item.questionId) {
        map.set(item.questionId, (map.get(item.questionId) ?? 0) + 1)
      }
    })
    return map
  }, [unreadNotifications])

  useEffect(() => {
    let isActive = true

    const fetchQuestions = async () => {
      setIsLoading(true)
      setError("")
      try {
        const response = await fetch(`/api/stories/${storyId}/questions`, { cache: "no-store" })
        if (!response.ok) {
          const data = await response.json().catch(() => ({}))
          if (!isActive) return
          if (response.status === 404) {
            setQuestions([])
            setError("")
            return
          }
          setError(data?.error ?? "質問の取得に失敗しました。")
          return
        }
        const data = await response.json()
        if (!isActive) return
        setQuestions(data?.questions ?? [])
      } catch {
        if (isActive) setError("質問の取得に失敗しました。")
      } finally {
        if (isActive) setIsLoading(false)
      }
    }

    const fetchUser = async () => {
      const user = await getCurrentUser()
      if (!isActive) return
      setCurrentUserId(user?.id ?? null)
    }

    const fetchNotifications = async () => {
      try {
        const response = await fetch(
          `/api/notifications?status=unread&storyId=${storyId}`,
          { cache: "no-store" }
        )
        if (!response.ok) return
        const data = await response.json().catch(() => ({}))
        if (!isActive) return
        setNotifications(data?.notifications ?? [])
      } catch {
        // ignore notification errors
      }
    }

    fetchQuestions()
    fetchUser()
    fetchNotifications()

    return () => {
      isActive = false
    }
  }, [storyId])

  const handleSubmitQuestion = async () => {
    if (!questionText.trim()) return
    setIsSubmitting(true)
    setError("")
    try {
      const response = await fetch(`/api/stories/${storyId}/questions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: questionText.trim() }),
      })
      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        setError(data?.error ?? "質問の投稿に失敗しました。")
        return
      }
      const data = await response.json()
      setQuestions((prev) => [data.question, ...prev])
      setQuestionText("")
    } catch {
      setError("質問の投稿に失敗しました。")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleSubmitAnswer = async (questionId: string) => {
    const content = (answerDrafts[questionId] ?? "").trim()
    if (!content) return
    setIsSubmitting(true)
    setError("")
    try {
      const response = await fetch(
        `/api/stories/${storyId}/questions/${questionId}/answers`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content }),
        }
      )
      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        setError(data?.error ?? "回答の投稿に失敗しました。")
        return
      }
      const data = await response.json()
      setQuestions((prev) =>
        prev.map((question) =>
          question.id === questionId
            ? { ...question, answers: [...question.answers, data.answer] }
            : question
        )
      )
      setAnswerDrafts((prev) => ({ ...prev, [questionId]: "" }))
    } catch {
      setError("回答の投稿に失敗しました。")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleEditQuestion = (question: Question) => {
    setEditingQuestionId(question.id)
    setEditingAnswerId(null)
    setEditDraft(question.content)
  }

  const handleEditAnswer = (answer: Answer) => {
    setEditingAnswerId(answer.id)
    setEditingQuestionId(null)
    setEditDraft(answer.content)
  }

  const handleSaveQuestion = async (questionId: string) => {
    if (!editDraft.trim()) return
    setIsSubmitting(true)
    setError("")
    try {
      const response = await fetch(`/api/stories/${storyId}/questions/${questionId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: editDraft.trim() }),
      })
      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        setError(data?.error ?? "質問の更新に失敗しました。")
        return
      }
      const data = await response.json()
      setQuestions((prev) =>
        prev.map((question) =>
          question.id === questionId
            ? { ...question, content: data.question.content, updatedAt: data.question.updatedAt }
            : question
        )
      )
      setEditingQuestionId(null)
      setEditDraft("")
    } catch {
      setError("質問の更新に失敗しました。")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleSaveAnswer = async (questionId: string, answerId: string) => {
    if (!editDraft.trim()) return
    setIsSubmitting(true)
    setError("")
    try {
      const response = await fetch(
        `/api/stories/${storyId}/questions/${questionId}/answers/${answerId}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content: editDraft.trim() }),
        }
      )
      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        setError(data?.error ?? "回答の更新に失敗しました。")
        return
      }
      const data = await response.json()
      setQuestions((prev) =>
        prev.map((question) =>
          question.id === questionId
            ? {
                ...question,
                answers: question.answers.map((answer) =>
                  answer.id === answerId
                    ? { ...answer, content: data.answer.content, updatedAt: data.answer.updatedAt }
                    : answer
                ),
              }
            : question
        )
      )
      setEditingAnswerId(null)
      setEditDraft("")
    } catch {
      setError("回答の更新に失敗しました。")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDeleteQuestion = async (questionId: string) => {
    if (!window.confirm("この質問を削除しますか？")) return
    setIsSubmitting(true)
    setError("")
    try {
      const response = await fetch(`/api/stories/${storyId}/questions/${questionId}`, {
        method: "DELETE",
      })
      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        setError(data?.error ?? "質問の削除に失敗しました。")
        return
      }
      setQuestions((prev) => prev.filter((question) => question.id !== questionId))
    } catch {
      setError("質問の削除に失敗しました。")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDeleteAnswer = async (questionId: string, answerId: string) => {
    if (!window.confirm("この回答を削除しますか？")) return
    setIsSubmitting(true)
    setError("")
    try {
      const response = await fetch(
        `/api/stories/${storyId}/questions/${questionId}/answers/${answerId}`,
        { method: "DELETE" }
      )
      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        setError(data?.error ?? "回答の削除に失敗しました。")
        return
      }
      setQuestions((prev) =>
        prev.map((question) =>
          question.id === questionId
            ? { ...question, answers: question.answers.filter((answer) => answer.id !== answerId) }
            : question
        )
      )
    } catch {
      setError("回答の削除に失敗しました。")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleMarkNotificationsRead = async () => {
    try {
      const response = await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ storyId }),
      })
      if (!response.ok) return
      setNotifications((prev) => prev.map((item) => ({ ...item, readAt: new Date().toISOString() })))
      window.dispatchEvent(new Event("notifications:refresh"))
    } catch {
      // ignore
    }
  }

  return (
    <section className="mt-10 border-t border-border pt-8">
      <div className="flex items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2">
        <MessageCircle className="w-5 h-5 text-primary" />
        <h2 className="text-xl font-semibold text-foreground">質問・回答</h2>
        {unreadNotifications.length > 0 && (
          <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-1 text-xs text-primary">
            <Bell className="h-3 w-3" />
            未読返信 {unreadNotifications.length}
          </span>
        )}
        </div>
        {unreadNotifications.length > 0 && (
          <Button size="sm" variant="outline" onClick={handleMarkNotificationsRead}>
            既読にする
          </Button>
        )}
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="rounded-xl border border-border bg-card p-4 mb-6">
        <label className="block text-sm font-medium text-foreground mb-2">質問する</label>
        <textarea
          rows={3}
          value={questionText}
          onChange={(event) => setQuestionText(event.target.value)}
          className="w-full resize-none rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          placeholder="投稿者に質問したいことを入力してください"
        />
        <div className="mt-3 flex justify-end">
          <Button onClick={handleSubmitQuestion} disabled={isSubmitting || !questionText.trim()}>
            <Send className="w-4 h-4 mr-2" />
            質問を送る
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="rounded-lg border border-dashed border-border p-6 text-center text-muted-foreground">
          質問を読み込み中...
        </div>
      ) : questions.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border p-6 text-center text-muted-foreground">
          まだ質問はありません。
        </div>
      ) : (
        <div className="space-y-4">
          {questions.map((question) => (
            <div key={question.id} className="rounded-xl border border-border bg-card p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm text-muted-foreground">
                    {question.author.name} ・ {new Date(question.createdAt).toLocaleDateString("ja-JP")}
                  </p>
                  {editingQuestionId === question.id ? (
                    <div className="mt-2 space-y-2">
                      <textarea
                        rows={3}
                        value={editDraft}
                        onChange={(event) => setEditDraft(event.target.value)}
                        className="w-full resize-none rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={() => handleSaveQuestion(question.id)}
                          disabled={isSubmitting}
                        >
                          保存
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setEditingQuestionId(null)
                            setEditDraft("")
                          }}
                        >
                          キャンセル
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <p className="mt-1 text-foreground">{question.content}</p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {question.answers.length === 0 && isAuthor && (
                    <span className="rounded-full bg-yellow-100 px-2 py-1 text-xs text-yellow-700">
                      未返信
                    </span>
                  )}
                  {unreadByQuestion.has(question.id) && (
                    <span className="rounded-full bg-primary/10 px-2 py-1 text-xs text-primary">
                      未読 {unreadByQuestion.get(question.id)}
                    </span>
                  )}
                </div>
              </div>

              {currentUserId === question.author.id && editingQuestionId !== question.id && (
                <div className="mt-3 flex justify-end gap-2">
                  <Button size="icon" variant="outline" onClick={() => handleEditQuestion(question)} aria-label="質問を編集">
                    <Edit3 className="h-4 w-4" />
                  </Button>
                  <Button size="icon" variant="destructive" onClick={() => handleDeleteQuestion(question.id)} aria-label="質問を削除">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              )}

              {question.answers.length > 0 && (
                <div className="mt-4 space-y-3 border-l-2 border-primary/20 pl-4">
                  {question.answers.map((answer) => (
                    <div key={answer.id} className="text-sm">
                      <p className="text-muted-foreground">
                        {answer.author.name}（投稿者）・ {new Date(answer.createdAt).toLocaleDateString("ja-JP")}
                      </p>
                      {editingAnswerId === answer.id ? (
                        <div className="mt-2 space-y-2">
                          <textarea
                            rows={2}
                            value={editDraft}
                            onChange={(event) => setEditDraft(event.target.value)}
                            className="w-full resize-none rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                          />
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              onClick={() => handleSaveAnswer(question.id, answer.id)}
                              disabled={isSubmitting}
                            >
                              保存
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setEditingAnswerId(null)
                                setEditDraft("")
                              }}
                            >
                              キャンセル
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <p className="mt-1 text-foreground">{answer.content}</p>
                      )}
                      {currentUserId === answer.author.id && editingAnswerId !== answer.id && (
                        <div className="mt-2 flex justify-end gap-2">
                          <Button size="icon" variant="outline" onClick={() => handleEditAnswer(answer)} aria-label="回答を編集">
                            <Edit3 className="h-4 w-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="destructive"
                            onClick={() => handleDeleteAnswer(question.id, answer.id)}
                            aria-label="回答を削除"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {isAuthor && (
                <div className="mt-4 rounded-lg border border-border bg-background p-3">
                  <label className="block text-sm font-medium text-foreground mb-2">回答する</label>
                  <textarea
                    rows={2}
                    value={answerDrafts[question.id] ?? ""}
                    onChange={(event) =>
                      setAnswerDrafts((prev) => ({
                        ...prev,
                        [question.id]: event.target.value,
                      }))
                    }
                    className="w-full resize-none rounded-lg border border-border bg-card px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="回答内容を入力してください"
                  />
                  <div className="mt-3 flex justify-end">
                    <Button
                      variant="outline"
                      onClick={() => handleSubmitAnswer(question.id)}
                      disabled={isSubmitting || !(answerDrafts[question.id] ?? "").trim()}
                    >
                      <CheckCircle2 className="w-4 h-4 mr-2" />
                      回答を送る
                    </Button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
