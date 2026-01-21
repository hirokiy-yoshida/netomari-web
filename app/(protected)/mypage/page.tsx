'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { Button } from '@/components/ui/button'
import { getCurrentUser, logout, type AuthUser } from '@/lib/auth'
import { mockStories } from '@/lib/mock-data'
import { Mail, Phone, MapPin, Calendar, User } from 'lucide-react'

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

export default function MyPage() {
  const router = useRouter()
  const [profile, setProfile] = useState(emptyProfile)
  const [currentUser, setCurrentUser] = useState<ProfileUser | null>(null)
  const [statusMessage, setStatusMessage] = useState('')
  const [isDeactivated, setIsDeactivated] = useState(false)

  const userStories = useMemo(() => {
    if (!currentUser) return []
    return mockStories.filter((story) => story.author.id === currentUser.id)
  }, [currentUser])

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

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setProfile((prev) => ({ ...prev, [name]: value }))
  }

  const handleSave = () => {
    setStatusMessage('基本情報を保存しました。')
    window.setTimeout(() => setStatusMessage(''), 2500)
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

  return (
    <main className="min-h-screen flex flex-col">
      <Header />

      <div className="flex-1 bg-gradient-to-br from-primary/5 via-background to-primary/10 pt-24 pb-16">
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
                      className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <Button onClick={handleSave} className="bg-primary hover:bg-primary/90">
                  保存する
                </Button>
                <Button variant="outline">パスワード変更</Button>
              </div>
            </div>

            <div className="space-y-6">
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

            {userStories.length === 0 ? (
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
                        {new Date(story.publishedAt ?? story.createdAt).toLocaleDateString('ja-JP')}
                      </p>
                      <Link
                        href={`/portal/stories/${story.id}`}
                        className="text-lg font-semibold text-foreground hover:text-primary transition-colors"
                      >
                        {story.title}
                      </Link>
                      <p className="text-sm text-muted-foreground mt-1">
                        {story.excerpt}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline">編集</Button>
                      <Button variant="destructive">削除</Button>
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
    </main>
  )
}
