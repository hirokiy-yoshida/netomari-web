'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { Button } from '@/components/ui/button'
import { getCurrentUser, logout, type AuthUser } from '@/lib/auth'
import { Mail, Phone, MapPin, Calendar, User, Bell, Heart } from 'lucide-react'
import type { Partner } from '@/types'

const emptyProfile = {
  fullName: '',
  email: '',
  phone: '',
  dateOfBirth: '',
  prefecture: '',
  city: '',
  address: '',
  building: '',
}

type ProfileUser = AuthUser & {
  phoneNumber?: string | null
  dateOfBirth?: string | null
  postalCode?: string | null
  prefecture?: string | null
  city?: string | null
  address?: string | null
  building?: string | null
  createdAt?: string
}

type UserStory = {
  id: string
  title: string
  excerpt: string
  status: 'Draft' | 'Published' | 'Archived'
  publishedAt: string | null
  createdAt: string
  updatedAt: string
  likes: number
  views: number
}

type NotificationItem = {
  id: string
  type: 'StoryQuestion' | 'StoryAnswer'
  message: string
  storyId?: string | null
  questionId?: string | null
  answerId?: string | null
  createdAt: string
  readAt: string | null
}

type ReservationItem = {
  id: string
  vehicleName: string
  startDate: string
  endDate: string
  pickupLocation: string
  total: number
  createdAt: string
  status: 'Pending' | 'Confirmed' | 'Cancelled' | 'Completed'
}

export default function MyPage() {
  const router = useRouter()
  const [profile, setProfile] = useState(emptyProfile)
  const [currentUser, setCurrentUser] = useState<ProfileUser | null>(null)
  const [statusMessage, setStatusMessage] = useState('')
  const [storyMessage, setStoryMessage] = useState('')
  const [isDeactivated, setIsDeactivated] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [userStories, setUserStories] = useState<UserStory[]>([])
  const [isStoriesLoading, setIsStoriesLoading] = useState(false)
  const [notifications, setNotifications] = useState<NotificationItem[]>([])
  const [isNotificationsLoading, setIsNotificationsLoading] = useState(false)
  const [notificationMessage, setNotificationMessage] = useState('')
  const [reservations, setReservations] = useState<ReservationItem[]>([])
  const [isReservationsLoading, setIsReservationsLoading] = useState(false)
  const [reservationMessage, setReservationMessage] = useState('')
  const [cancelTarget, setCancelTarget] = useState<ReservationItem | null>(null)
  const [isCanceling, setIsCanceling] = useState(false)
  const [favoritePartners, setFavoritePartners] = useState<Partner[]>([])
  const [isFavoritesLoading, setIsFavoritesLoading] = useState(false)
  const [favoriteMessage, setFavoriteMessage] = useState('')
  const [myReviews, setMyReviews] = useState<Array<{
    id: string
    targetType: 'Vehicle' | 'RentalVehicle' | 'Partner'
    targetId: string
    rating: number
    title: string
    content: string
    createdAt: string
    updatedAt: string
  }>>([])
  const [reviewPartnerMap, setReviewPartnerMap] = useState<Record<string, string>>({})
  const [isReviewsLoading, setIsReviewsLoading] = useState(false)
  const [reviewMessage, setReviewMessage] = useState('')
  const [confirmAction, setConfirmAction] = useState<{
    type: 'hide' | 'show' | 'delete'
    story: UserStory
  } | null>(null)
  const [resultAction, setResultAction] = useState<{
    type: 'hide' | 'show' | 'delete'
    storyTitle: string
  } | null>(null)

  const totalLikes = userStories.reduce((sum, story) => sum + story.likes, 0)
  const totalViews = userStories.reduce((sum, story) => sum + story.views, 0)

  useEffect(() => {
    let isActive = true

    const loadUser = async () => {
      const user = (await getCurrentUser()) as ProfileUser | null
      if (!isActive) return

      if (!user) {
        router.push('/login')
        return
      }

      setCurrentUser(user)
      setProfile((prev) => ({
        ...prev,
        fullName: `${user.lastName}${user.firstName}`,
        email: user.email,
        phone: user.phoneNumber ?? '',
        dateOfBirth: user.dateOfBirth ? user.dateOfBirth.slice(0, 10) : '',
        prefecture: user.prefecture ?? '',
        city: user.city ?? '',
        address: user.address ?? '',
        building: user.building ?? '',
      }))
    }

    loadUser()

    return () => {
      isActive = false
    }
  }, [router])

  useEffect(() => {
    let isActive = true
    const loadReservations = async () => {
      setIsReservationsLoading(true)
      try {
        const response = await fetch('/api/reservations', { cache: 'no-store' })
        if (!response.ok) {
          if (isActive) setReservations([])
          return
        }
        const data = await response.json()
        const mapped = (data?.reservations ?? []).map((reservation: any) => ({
          id: reservation.id,
          vehicleName: reservation.rentalVehicle?.vehicle?.name ?? 'レンタル車両',
          startDate: reservation.startDate?.slice(0, 10) ?? '-',
          endDate: reservation.endDate?.slice(0, 10) ?? '-',
          pickupLocation: reservation.rentalVehicle?.location ?? '-',
          total: reservation.total ?? 0,
          createdAt: reservation.createdAt,
          status: reservation.status ?? 'Pending',
        })) as ReservationItem[]
        if (isActive) setReservations(mapped)
      } catch {
        if (isActive) setReservations([])
      } finally {
        if (isActive) setIsReservationsLoading(false)
      }
    }

    if (currentUser) {
      loadReservations()
    }

    return () => {
      isActive = false
    }
  }, [currentUser])

  const handleCancelReservation = async () => {
    if (!cancelTarget) return
    setIsCanceling(true)
    setReservationMessage('')
    try {
      const response = await fetch(`/api/reservations/${cancelTarget.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'cancel' }),
      })
      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        setReservationMessage(data?.error ?? '予約のキャンセルに失敗しました。')
        return
      }
      setReservations((prev) =>
        prev.map((item) =>
          item.id === cancelTarget.id ? { ...item, status: 'Cancelled' } : item
        )
      )
      setReservationMessage('予約をキャンセルしました。')
      setCancelTarget(null)
    } catch {
      setReservationMessage('予約のキャンセルに失敗しました。')
    } finally {
      setIsCanceling(false)
    }
  }

  const loadStories = async () => {
    setIsStoriesLoading(true)
    setStoryMessage('')
    try {
      const response = await fetch('/api/stories?mine=1&status=all', { cache: 'no-store' })
      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        setStoryMessage(data?.error ?? '投稿の取得に失敗しました。')
        return
      }
      const data = await response.json()
      setUserStories(data?.stories ?? [])
    } catch {
      setStoryMessage('投稿の取得に失敗しました。')
    } finally {
      setIsStoriesLoading(false)
    }
  }

  useEffect(() => {
    if (currentUser) {
      loadStories()
    }
  }, [currentUser])

  const loadNotifications = async () => {
    setIsNotificationsLoading(true)
    setNotificationMessage('')
    try {
      const response = await fetch('/api/notifications', { cache: 'no-store' })
      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        setNotificationMessage(data?.error ?? '通知の取得に失敗しました。')
        return
      }
      const data = await response.json()
      setNotifications(data?.notifications ?? [])
      window.dispatchEvent(new Event('notifications:refresh'))
    } catch {
      setNotificationMessage('通知の取得に失敗しました。')
    } finally {
      setIsNotificationsLoading(false)
    }
  }

  const loadFavoritePartners = async () => {
    setIsFavoritesLoading(true)
    setFavoriteMessage('')
    try {
      const favoriteResponse = await fetch('/api/partners/favorites', { cache: 'no-store' })
      if (!favoriteResponse.ok) {
        const data = await favoriteResponse.json().catch(() => ({}))
        setFavoriteMessage(data?.error ?? 'お気に入りの取得に失敗しました。')
        setFavoritePartners([])
        return
      }
      const favoriteData = await favoriteResponse.json()
      const favoriteIds = (favoriteData?.favorites ?? []) as string[]
      if (favoriteIds.length === 0) {
        setFavoritePartners([])
        return
      }

      const partnersResponse = await fetch('/api/partners', { cache: 'no-store' })
      if (!partnersResponse.ok) {
        const data = await partnersResponse.json().catch(() => ({}))
        setFavoriteMessage(data?.error ?? 'お気に入りの取得に失敗しました。')
        setFavoritePartners([])
        return
      }
      const partnersData = await partnersResponse.json()
      const partners = (partnersData?.partners ?? []) as Partner[]
      setFavoritePartners(partners.filter((partner) => favoriteIds.includes(partner.id)))
    } catch {
      setFavoriteMessage('お気に入りの取得に失敗しました。')
      setFavoritePartners([])
    } finally {
      setIsFavoritesLoading(false)
    }
  }

  const loadMyReviews = async () => {
    setIsReviewsLoading(true)
    setReviewMessage('')
    try {
      const response = await fetch('/api/reviews?mine=1', { cache: 'no-store' })
      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        setReviewMessage(data?.error ?? 'レビューの取得に失敗しました。')
        setMyReviews([])
        return
      }
      const data = await response.json()
      const reviews = data?.reviews ?? []
      setMyReviews(reviews)

      const partnerIds = reviews
        .filter((review: { targetType: string }) => review.targetType === 'Partner')
        .map((review: { targetId: string }) => review.targetId)
      if (partnerIds.length > 0) {
        const partnersResponse = await fetch('/api/partners', { cache: 'no-store' })
        if (partnersResponse.ok) {
          const partnersData = await partnersResponse.json()
          const partners = (partnersData?.partners ?? []) as Partner[]
          const map: Record<string, string> = {}
          partners.forEach((partner) => {
            map[partner.id] = partner.name
          })
          setReviewPartnerMap(map)
        }
      } else {
        setReviewPartnerMap({})
      }
    } catch {
      setReviewMessage('レビューの取得に失敗しました。')
      setMyReviews([])
      setReviewPartnerMap({})
    } finally {
      setIsReviewsLoading(false)
    }
  }

  useEffect(() => {
    if (currentUser) {
      loadNotifications()
      loadFavoritePartners()
      loadMyReviews()
    }
  }, [currentUser])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setProfile((prev) => ({ ...prev, [name]: value }))
  }

  const handleSave = async () => {
    if (!isEditing) {
      setIsEditing(true)
      return
    }

    setIsSaving(true)
    setStatusMessage('')

    try {
      const payload = {
        firstName: profile.fullName.slice(-2),
        lastName: profile.fullName.slice(0, -2) || profile.fullName,
        phoneNumber: profile.phone || null,
        dateOfBirth: profile.dateOfBirth || null,
        prefecture: profile.prefecture || null,
        city: profile.city || null,
        address: profile.address || null,
        building: profile.building || null,
      }

      const response = await fetch('/api/users/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        setStatusMessage(data?.error ?? '保存に失敗しました。')
        return
      }

      const data = await response.json()
      setCurrentUser(data.user ?? currentUser)
      setStatusMessage('基本情報を保存しました。')
      setIsEditing(false)
    } catch {
      setStatusMessage('保存に失敗しました。')
    } finally {
      setIsSaving(false)
      window.setTimeout(() => setStatusMessage(''), 2500)
    }
  }

  const handleCancelEdit = () => {
    if (!currentUser) {
      setIsEditing(false)
      return
    }
    setProfile((prev) => ({
      ...prev,
      fullName: `${currentUser.lastName}${currentUser.firstName}`,
      email: currentUser.email,
      phone: currentUser.phoneNumber ?? '',
      dateOfBirth: currentUser.dateOfBirth ? currentUser.dateOfBirth.slice(0, 10) : '',
      prefecture: currentUser.prefecture ?? '',
      city: currentUser.city ?? '',
      address: currentUser.address ?? '',
      building: currentUser.building ?? '',
    }))
    setIsEditing(false)
  }

  const handleDeactivate = () => {
    const confirmed = window.confirm(
      '退会するとアカウントに再ログインできなくなります。よろしいですか？'
    )
    if (!confirmed) return
    setIsDeactivated(true)
    setStatusMessage('退会手続きを受け付けました。')
    window.setTimeout(() => setStatusMessage(''), 2500)
  }

  const handleLogout = async () => {
    await logout()
    router.push('/login')
  }

  const handleMarkAllNotifications = async () => {
    try {
      const response = await fetch('/api/notifications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ all: true }),
      })
      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        setNotificationMessage(data?.error ?? '通知の更新に失敗しました。')
        return
      }
      await loadNotifications()
      window.dispatchEvent(new Event('notifications:refresh'))
    } catch {
      setNotificationMessage('通知の更新に失敗しました。')
    }
  }

  const handleDeleteReview = async (reviewId: string) => {
    const confirmed = window.confirm('このレビューを削除しますか？')
    if (!confirmed) return
    setReviewMessage('')
    try {
      const response = await fetch(`/api/reviews/${reviewId}`, { method: 'DELETE' })
      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        setReviewMessage(data?.error ?? 'レビューの削除に失敗しました。')
        return
      }
      setMyReviews((prev) => prev.filter((review) => review.id !== reviewId))
    } catch {
      setReviewMessage('レビューの削除に失敗しました。')
    }
  }

  const getMinPrice = (partner: Partner) => {
    if (!partner.pricing || partner.pricing.length === 0) return null
    return Math.min(...partner.pricing.map((item) => item.price))
  }

  const handleToggleVisibility = async (story: UserStory) => {
    const nextStatus = story.status === 'Archived' ? 'Published' : 'Archived'
    try {
      const response = await fetch(`/api/stories/${story.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      })
      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        setStoryMessage(data?.error ?? '更新に失敗しました。')
        return
      }
      setUserStories((prev) =>
        prev.map((item) =>
          item.id === story.id ? { ...item, status: nextStatus } : item
        )
      )
      setResultAction({
        type: nextStatus === 'Archived' ? 'hide' : 'show',
        storyTitle: story.title,
      })
    } catch {
      setStoryMessage('更新に失敗しました。')
    }
  }

  const handleDeleteStory = async (story: UserStory) => {
    try {
      const response = await fetch(`/api/stories/${story.id}`, { method: 'DELETE' })
      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        setStoryMessage(data?.error ?? '削除に失敗しました。')
        return
      }
      setUserStories((prev) => prev.filter((item) => item.id !== story.id))
      setResultAction({ type: 'delete', storyTitle: story.title })
    } catch {
      setStoryMessage('削除に失敗しました。')
    }
  }

  const handleConfirmAction = async () => {
    if (!confirmAction) return
    const { type, story } = confirmAction
    setConfirmAction(null)
    if (type === 'delete') {
      await handleDeleteStory(story)
      return
    }
    await handleToggleVisibility(story)
  }

  return (
    <main className="min-h-screen flex flex-col">
      <Header />

      <div className="flex-1 bg-linear-to-br from-primary/5 via-background to-primary/10 pt-24 pb-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex flex-col gap-3">
              <h1 className="text-3xl sm:text-4xl font-bold text-foreground">マイページ</h1>
              <p className="text-muted-foreground">
                登録情報の確認・編集、コミュニティ投稿の管理ができます。
              </p>
              {statusMessage && (
                <div className="rounded-lg border border-primary/20 bg-primary/10 px-4 py-2 text-sm text-primary">
                  {statusMessage}
                </div>
              )}
            </div>
            <Button variant="outline" onClick={handleLogout}>
              ログアウト
            </Button>
          </div>

          <section className="grid grid-cols-1 lg:grid-cols-[2fr,1fr] gap-6">
            <div className="bg-card rounded-2xl border border-border p-6 space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <User className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-foreground">基本情報</h2>
                  <p className="text-sm text-muted-foreground">
                    登録済みの情報を編集できます。
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    氏名
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <input
                      type="text"
                      name="fullName"
                      value={profile.fullName}
                      onChange={handleChange}
                      readOnly={!isEditing}
                      className="w-full pl-10 pr-4 py-3 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    メールアドレス
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <input
                      type="email"
                      name="email"
                      value={profile.email}
                      onChange={handleChange}
                      readOnly={!isEditing}
                      className="w-full pl-10 pr-4 py-3 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    電話番号
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <input
                      type="tel"
                      name="phone"
                      value={profile.phone}
                      onChange={handleChange}
                      readOnly={!isEditing}
                      className="w-full pl-10 pr-4 py-3 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    生年月日
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <input
                      type="date"
                      name="dateOfBirth"
                      value={profile.dateOfBirth}
                      onChange={handleChange}
                      readOnly={!isEditing}
                      className="w-full pl-10 pr-4 py-3 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-border space-y-4">
                <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-primary" />
                  住所
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      都道府県
                    </label>
                    <input
                      type="text"
                      name="prefecture"
                      value={profile.prefecture}
                      onChange={handleChange}
                      readOnly={!isEditing}
                      className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      市区町村
                    </label>
                    <input
                      type="text"
                      name="city"
                      value={profile.city}
                      onChange={handleChange}
                      readOnly={!isEditing}
                      className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      番地
                    </label>
                    <input
                      type="text"
                      name="address"
                      value={profile.address}
                      onChange={handleChange}
                      readOnly={!isEditing}
                      className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      建物名・部屋番号
                    </label>
                    <input
                      type="text"
                      name="building"
                      value={profile.building}
                      onChange={handleChange}
                      readOnly={!isEditing}
                      className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <Button
                  onClick={handleSave}
                  className="bg-primary hover:bg-primary/90"
                  disabled={isSaving}
                >
                  {isSaving ? '保存中...' : isEditing ? '保存する' : '編集する'}
                </Button>
                {isEditing ? (
                  <Button variant="outline" onClick={handleCancelEdit} disabled={isSaving}>
                    変更を取り消す
                  </Button>
                ) : (
                  <Button variant="outline">パスワード変更</Button>
                )}
              </div>
            </div>

            <div className="space-y-6">
              <div className="bg-card rounded-2xl border border-border p-6 space-y-4">
                <h3 className="text-lg font-semibold text-foreground">投稿の反応</h3>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">いいね合計</span>
                  <span className="text-2xl font-semibold text-foreground">{totalLikes}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">閲覧合計</span>
                  <span className="text-2xl font-semibold text-foreground">{totalViews}</span>
                </div>
              </div>

              <div className="bg-card rounded-2xl border border-border p-6 space-y-4">
                <h3 className="text-lg font-semibold text-foreground">会員ステータス</h3>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">ランク</span>
                  <span className="font-medium text-foreground">
                    {currentUser?.rank ?? '-'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">登録日</span>
                  <span className="font-medium text-foreground">
                    {currentUser?.createdAt
                      ? new Date(currentUser.createdAt).toLocaleDateString('ja-JP')
                      : '-'}
                  </span>
                </div>
              </div>
            </div>
          </section>

          <section id="reservations" className="bg-card rounded-2xl border border-border p-6">
            <div className="flex items-center gap-2 mb-6">
              <Calendar className="w-5 h-5 text-primary" />
              <h2 className="text-xl font-semibold text-foreground">予約一覧</h2>
            </div>

            {reservationMessage && (
              <div className="mb-4 rounded-lg border border-primary/20 bg-primary/10 px-4 py-2 text-sm text-primary">
                {reservationMessage}
              </div>
            )}

            {isReservationsLoading ? (
              <div className="rounded-lg border border-dashed border-border p-6 text-center text-muted-foreground">
                予約を読み込み中...
              </div>
            ) : reservations.length === 0 ? (
              <div className="rounded-lg border border-dashed border-border p-6 text-center text-muted-foreground">
                予約がありません。
              </div>
            ) : (
              <div className="space-y-4">
                {reservations.map((reservation) => (
                  <div
                    key={reservation.id}
                    className="flex flex-col gap-4 rounded-xl border border-border p-4"
                  >
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                      <div>
                        <p className="text-sm text-muted-foreground">
                          予約日：{new Date(reservation.createdAt).toLocaleDateString('ja-JP')}
                        </p>
                        <p className="text-lg font-semibold text-foreground">
                          {reservation.vehicleName}
                        </p>
                        <p className="mt-1 text-sm text-muted-foreground">
                          期間：{reservation.startDate} 〜 {reservation.endDate}
                        </p>
                        <p className="mt-1 text-sm text-muted-foreground">
                          受取場所：{reservation.pickupLocation}
                        </p>
                        <p className="mt-1 text-sm text-muted-foreground">
                          ステータス：
                          <span className="ml-1 text-foreground font-medium">
                            {reservation.status === 'Cancelled'
                              ? 'キャンセル済み'
                              : reservation.status === 'Confirmed'
                                ? '予約確定'
                                : reservation.status === 'Completed'
                                  ? '完了'
                                  : '受付中'}
                          </span>
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-muted-foreground">合計</p>
                        <p className="text-xl font-semibold text-foreground">
                          ¥{reservation.total.toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <Button
                        variant="outline"
                        className="sm:ml-auto"
                        onClick={() => setCancelTarget(reservation)}
                        disabled={reservation.status === 'Cancelled' || reservation.status === 'Completed'}
                      >
                        予約をキャンセル
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section id="notifications" className="bg-card rounded-2xl border border-border p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-primary" />
                <h2 className="text-xl font-semibold text-foreground">通知</h2>
              </div>
              <Button variant="outline" size="sm" onClick={handleMarkAllNotifications}>
                全て既読にする
              </Button>
            </div>

            {notificationMessage && (
              <div className="mb-4 rounded-lg border border-primary/20 bg-primary/10 px-4 py-2 text-sm text-primary">
                {notificationMessage}
              </div>
            )}

            {isNotificationsLoading ? (
              <div className="rounded-lg border border-dashed border-border p-6 text-center text-muted-foreground">
                通知を読み込み中...
              </div>
            ) : notifications.length === 0 ? (
              <div className="rounded-lg border border-dashed border-border p-6 text-center text-muted-foreground">
                通知はまだありません。
              </div>
            ) : (
              <div className="space-y-3">
                {notifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={`rounded-xl border p-4 ${
                      notification.readAt
                        ? 'border-border bg-background'
                        : 'border-primary/30 bg-primary/5'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm text-foreground">{notification.message}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {new Date(notification.createdAt).toLocaleString('ja-JP')}
                        </p>
                      </div>
                      {!notification.readAt && (
                        <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold text-primary-foreground">
                          NEW
                        </span>
                      )}
                    </div>
                    {notification.storyId && (
                      <div className="mt-3">
                        <Link
                          href={`/portal/stories/${notification.storyId}`}
                          className="text-sm text-primary hover:underline"
                        >
                          体験記を見る
                        </Link>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          <section id="favorites" className="bg-card rounded-2xl border border-border p-6">
            <div className="flex items-center gap-2 mb-6">
              <Heart className="w-5 h-5 text-primary" />
              <h2 className="text-xl font-semibold text-foreground">お気に入りのスポット</h2>
            </div>

            {favoriteMessage && (
              <div className="mb-4 rounded-lg border border-primary/20 bg-primary/10 px-4 py-2 text-sm text-primary">
                {favoriteMessage}
              </div>
            )}

            {isFavoritesLoading ? (
              <div className="rounded-lg border border-dashed border-border p-6 text-center text-muted-foreground">
                お気に入りを読み込み中...
              </div>
            ) : favoritePartners.length === 0 ? (
              <div className="rounded-lg border border-dashed border-border p-6 text-center text-muted-foreground">
                お気に入りに追加したスポットがありません。
              </div>
            ) : (
              <div className="space-y-3">
                {favoritePartners.map((partner) => {
                  const minPrice = getMinPrice(partner)
                  return (
                    <div
                      key={partner.id}
                      className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-xl border border-border p-4 hover:border-primary/40 transition-colors"
                    >
                      <div>
                        <Link
                          href={`/partners/${partner.id}`}
                          className="text-lg font-semibold text-foreground hover:text-primary transition-colors"
                        >
                          {partner.name}
                        </Link>
                        <div className="mt-2 flex items-start gap-2 text-sm text-muted-foreground">
                          <MapPin className="w-4 h-4 mt-0.5 shrink-0" />
                          <span>{partner.address}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 text-sm text-muted-foreground">
                        <span>最安料金</span>
                        <span className="text-lg font-semibold text-foreground">
                          {minPrice ? `¥${minPrice.toLocaleString()}` : '-'}
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </section>

          <section id="reviews" className="bg-card rounded-2xl border border-border p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold text-foreground">レビュー投稿</h2>
                <p className="text-sm text-muted-foreground">
                  スポットの体験をレビューとして共有できます。
                </p>
              </div>
              <Button asChild className="bg-primary hover:bg-primary/90">
                <Link href="/portal/reviews/new">レビューを書く</Link>
              </Button>
            </div>
          </section>

          <section id="my-reviews" className="bg-card rounded-2xl border border-border p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-semibold text-foreground">投稿済みレビュー</h2>
                <p className="text-sm text-muted-foreground">
                  投稿したレビューの編集や削除ができます。
                </p>
              </div>
            </div>

            {reviewMessage && (
              <div className="mb-4 rounded-lg border border-primary/20 bg-primary/10 px-4 py-2 text-sm text-primary">
                {reviewMessage}
              </div>
            )}

            {isReviewsLoading ? (
              <div className="rounded-lg border border-dashed border-border p-6 text-center text-muted-foreground">
                レビューを読み込み中...
              </div>
            ) : myReviews.length === 0 ? (
              <div className="rounded-lg border border-dashed border-border p-6 text-center text-muted-foreground">
                まだレビューを投稿していません。
              </div>
            ) : (
              <div className="space-y-4">
                {myReviews.map((review) => (
                  <div
                    key={review.id}
                    className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-xl border border-border p-4 hover:border-primary/40 transition-colors"
                  >
                    <div>
                      <p className="text-sm text-muted-foreground">
                        {new Date(review.updatedAt ?? review.createdAt).toLocaleDateString('ja-JP')}
                      </p>
                      <p className="text-lg font-semibold text-foreground">{review.title}</p>
                      {review.targetType === 'Partner' && (
                        <p className="mt-1 text-sm text-muted-foreground">
                          スポット：
                          <Link
                            href={`/partners/${review.targetId}`}
                            className="ml-1 text-primary hover:underline"
                          >
                            {reviewPartnerMap[review.targetId] ?? 'スポットを確認する'}
                          </Link>
                        </p>
                      )}
                      <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
                        {review.content}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button asChild variant="outline">
                        <Link href={`/portal/reviews/${review.id}/edit`}>編集</Link>
                      </Button>
                      <Button
                        variant="destructive"
                        onClick={() => handleDeleteReview(review.id)}
                      >
                        削除
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="bg-card rounded-2xl border border-border p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-semibold text-foreground">コミュニティの投稿</h2>
                <p className="text-sm text-muted-foreground">
                  投稿した体験記の管理ができます。
                </p>
              </div>
              <Button asChild className="bg-primary hover:bg-primary/90">
                <Link href="/portal/stories/new">新規投稿</Link>
              </Button>
            </div>

            {storyMessage && (
              <div className="mb-4 rounded-lg border border-primary/20 bg-primary/10 px-4 py-2 text-sm text-primary">
                {storyMessage}
              </div>
            )}

            {isStoriesLoading ? (
              <div className="rounded-lg border border-dashed border-border p-6 text-center text-muted-foreground">
                投稿を読み込み中...
              </div>
            ) : userStories.length === 0 ? (
              <div className="rounded-lg border border-dashed border-border p-6 text-center text-muted-foreground">
                まだ投稿がありません。
              </div>
            ) : (
              <div className="space-y-4">
                {userStories.map((story) => (
                  <div
                    key={story.id}
                    className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-xl border border-border p-4 hover:border-primary/40 transition-colors"
                  >
                    <div>
                      <p className="text-sm text-muted-foreground">
                        {new Date(story.updatedAt ?? story.publishedAt ?? story.createdAt).toLocaleDateString('ja-JP')}
                      </p>
                      <Link
                        href={
                          story.status === 'Published'
                            ? `/portal/stories/${story.id}`
                            : `/portal/stories/${story.id}/edit`
                        }
                        className="text-lg font-semibold text-foreground hover:text-primary transition-colors"
                      >
                        {story.title}
                      </Link>
                      <div className="mt-2 flex items-center gap-2">
                        <span
                          className={`rounded-full px-2 py-0.5 text-xs ${
                            story.status === 'Archived'
                              ? 'bg-muted text-muted-foreground'
                              : 'bg-primary/10 text-primary'
                          }`}
                        >
                          {story.status === 'Archived' ? '非表示' : '公開中'}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">
                        {story.excerpt}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button asChild variant="outline">
                        <Link href={`/portal/stories/${story.id}/edit`}>編集</Link>
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() =>
                          setConfirmAction({
                            type: story.status === 'Archived' ? 'show' : 'hide',
                            story,
                          })
                        }
                      >
                        {story.status === 'Archived' ? '公開する' : '非表示にする'}
                      </Button>
                      <Button
                        variant="destructive"
                        onClick={() =>
                          setConfirmAction({
                            type: 'delete',
                            story,
                          })
                        }
                      >
                        削除
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="bg-card rounded-2xl border border-border p-6">
            <h2 className="text-xl font-semibold text-foreground mb-3">退会手続き</h2>
            <p className="text-sm text-muted-foreground leading-relaxed mb-6">
              退会すると、投稿データの閲覧制限や予約履歴の確認ができなくなります。
            </p>
            <Button
              variant="destructive"
              className="w-full sm:w-auto"
              onClick={handleDeactivate}
              disabled={isDeactivated}
            >
              {isDeactivated ? '退会手続き済み' : '退会する'}
            </Button>
          </section>
        </div>
      </div>

      <Footer />

      {confirmAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
          <div className="w-full max-w-lg rounded-2xl bg-card p-6 shadow-xl">
            <h2 className="text-xl font-semibold text-foreground">
              {confirmAction.type === 'delete'
                ? '投稿を削除しますか？'
                : confirmAction.type === 'hide'
                  ? '投稿を非表示にしますか？'
                  : '投稿を公開しますか？'}
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              {confirmAction.type === 'delete'
                ? '削除すると投稿は元に戻せません。'
                : confirmAction.type === 'hide'
                  ? '非表示にするとコミュニティから見えなくなります。'
                  : '公開するとコミュニティに再表示されます。'}
            </p>
            <div className="mt-4 rounded-lg border border-border bg-background px-4 py-3 text-sm text-foreground">
              {confirmAction.story.title}
            </div>
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Button variant="outline" onClick={() => setConfirmAction(null)}>
                キャンセル
              </Button>
              <Button
                className={
                  confirmAction.type === 'delete'
                    ? 'bg-destructive hover:bg-destructive/90'
                    : 'bg-primary hover:bg-primary/90'
                }
                onClick={handleConfirmAction}
              >
                {confirmAction.type === 'delete'
                  ? '削除する'
                  : confirmAction.type === 'hide'
                    ? '非表示にする'
                    : '公開する'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {resultAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
          <div className="w-full max-w-lg rounded-2xl bg-card p-6 shadow-xl">
            <h2 className="text-xl font-semibold text-foreground">
              {resultAction.type === 'delete'
                ? '投稿を削除しました'
                : resultAction.type === 'hide'
                  ? '投稿を非表示にしました'
                  : '投稿を公開しました'}
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              {resultAction.type === 'delete'
                ? 'コミュニティからも削除されました。'
                : resultAction.type === 'hide'
                  ? 'コミュニティには表示されません。'
                  : 'コミュニティで公開中です。'}
            </p>
            <div className="mt-4 rounded-lg border border-border bg-background px-4 py-3 text-sm text-foreground">
              {resultAction.storyTitle}
            </div>
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Button variant="outline" onClick={() => setResultAction(null)}>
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

      {cancelTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
          <div className="w-full max-w-md rounded-2xl bg-card p-6 shadow-xl">
            <h2 className="text-lg font-semibold text-foreground mb-4">予約キャンセル</h2>
            <div className="space-y-2 text-sm text-muted-foreground">
              <p className="text-foreground font-medium">{cancelTarget.vehicleName}</p>
              <p>期間：{cancelTarget.startDate} 〜 {cancelTarget.endDate}</p>
              <p>キャンセル時にはキャンセル料がかかります。</p>
              <p>キャンセル期限：利用開始日の48時間前まで。</p>
              <p className="text-xs text-muted-foreground">
                期限を過ぎた場合でもキャンセルは可能ですが、キャンセル料が発生します。
              </p>
            </div>
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Button variant="outline" onClick={() => setCancelTarget(null)} disabled={isCanceling}>
                閉じる
              </Button>
              <Button
                className="bg-primary hover:bg-primary/90"
                onClick={handleCancelReservation}
                disabled={isCanceling}
              >
                {isCanceling ? '処理中...' : 'キャンセルを確定'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
