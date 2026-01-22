"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { getCurrentUser, logout, type AuthUser } from "@/lib/auth"
import { Menu, X, MapPin, Users, Car, Bell, Star } from "lucide-react"

export function Header() {
  const router = useRouter()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [user, setUser] = useState<AuthUser | null>(null)
  const [isChecking, setIsChecking] = useState(true)
  const [unreadCount, setUnreadCount] = useState(0)

  const navItems = [
    { label: "レンタル", href: "/rental/search", icon: Car },
    { label: "車両販売", href: "/vehicles", icon: Car },
    { label: "スポット", href: "/partners", icon: MapPin },
    { label: "旅の体験記", href: "/portal/stories", icon: Users },
    { label: "レビュー", href: "/portal/reviews", icon: Star },
  ]

  useEffect(() => {
    let isActive = true

    const loadUser = async () => {
      try {
        const currentUser = await getCurrentUser()
        if (isActive) {
          setUser(currentUser)
        }
      } catch {
        if (isActive) {
          setUser(null)
        }
      } finally {
        if (isActive) {
          setIsChecking(false)
        }
      }
    }

    loadUser()

    return () => {
      isActive = false
    }
  }, [])

  useEffect(() => {
    let isActive = true

    const loadNotifications = async () => {
      if (!user) {
        setUnreadCount(0)
        return
      }
      try {
        const response = await fetch("/api/notifications?status=unread", { cache: "no-store" })
        if (!response.ok) return
        const data = await response.json().catch(() => ({}))
        if (isActive) {
          setUnreadCount(data?.notifications?.length ?? 0)
        }
      } catch {
        if (isActive) {
          setUnreadCount(0)
        }
      }
    }

    loadNotifications()

    const handleRefresh = () => {
      loadNotifications()
    }

    window.addEventListener("notifications:refresh", handleRefresh)

    return () => {
      isActive = false
      window.removeEventListener("notifications:refresh", handleRefresh)
    }
  }, [user])

  const handleLogout = async () => {
    await logout()
    setUser(null)
    setIsMenuOpen(false)
    router.push("/login")
  }

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center">
              <Car className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold text-foreground tracking-tight">Netomari</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8">
            {navItems.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1.5"
              >
                <item.icon className="w-4 h-4" />
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Desktop CTA */}
          <div className="hidden md:flex items-center gap-3">
            {isChecking ? null : user ? (
              <>
                <Link
                  href="/mypage#notifications"
                  className="relative text-muted-foreground hover:text-foreground transition-colors"
                  aria-label="通知"
                >
                  <Bell className="w-4 h-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-2 -right-2 inline-flex min-w-[18px] items-center justify-center rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-semibold text-primary-foreground">
                      {unreadCount}
                    </span>
                  )}
                </Link>
                <Link
                  href="/mypage"
                  className="text-sm font-medium text-foreground hover:text-primary transition-colors"
                >
                  {user.lastName}
                  {user.firstName}
                </Link>
                <Button variant="outline" size="sm" onClick={handleLogout}>
                  ログアウト
                </Button>
              </>
            ) : (
              <>
                <Button asChild variant="ghost" size="sm">
                  <Link href="/login">ログイン</Link>
                </Button>
                <Button
                  asChild
                  size="sm"
                  className="bg-primary hover:bg-primary/90 text-primary-foreground"
                >
                  <Link href="/register">無料で始める</Link>
                </Button>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            className="md:hidden p-2 rounded-lg hover:bg-muted transition-colors"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? (
              <X className="w-6 h-6 text-foreground" />
            ) : (
              <Menu className="w-6 h-6 text-foreground" />
            )}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden py-4 border-t border-border">
            <nav className="flex flex-col gap-2">
              {navItems.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className="flex items-center gap-3 px-4 py-3 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <item.icon className="w-5 h-5" />
                  {item.label}
                </Link>
              ))}
              <div className="flex flex-col gap-2 mt-4 px-4">
                {isChecking ? null : user ? (
                  <>
                    <Link
                      href="/mypage#notifications"
                      className="flex items-center justify-between px-2 text-sm font-medium text-foreground hover:text-primary transition-colors"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <span className="flex items-center gap-2">
                        <Bell className="w-4 h-4" />
                        通知
                      </span>
                      {unreadCount > 0 && (
                        <span className="inline-flex min-w-[20px] items-center justify-center rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold text-primary-foreground">
                          {unreadCount}
                        </span>
                      )}
                    </Link>
                    <Link
                      href="/mypage"
                      className="px-2 text-sm font-medium text-foreground hover:text-primary transition-colors"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      {user.lastName}
                      {user.firstName}
                    </Link>
                    <Button variant="outline" className="w-full bg-transparent" onClick={handleLogout}>
                      ログアウト
                    </Button>
                  </>
                ) : (
                  <>
                    <Button asChild variant="outline" className="w-full bg-transparent">
                      <Link href="/login" onClick={() => setIsMenuOpen(false)}>
                        ログイン
                      </Link>
                    </Button>
                    <Button
                      asChild
                      className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
                    >
                      <Link href="/register" onClick={() => setIsMenuOpen(false)}>
                        無料で始める
                      </Link>
                    </Button>
                  </>
                )}
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  )
}
