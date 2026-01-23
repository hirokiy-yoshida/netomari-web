'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { Button } from '@/components/ui/button'
import { Mail, AlertCircle, CheckCircle } from 'lucide-react'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!email.trim()) {
      setError('メールアドレスを入力してください')
      return
    }

    setSubmitted(true)
  }

  return (
    <main className="min-h-screen flex flex-col">
      <Header />

      <div className="flex-1 bg-linear-to-br from-primary/5 via-background to-primary/10 pt-24 pb-16">
        <div className="max-w-md mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2">
              パスワード再設定
            </h1>
            <p className="text-muted-foreground">
              登録済みのメールアドレスを入力してください
            </p>
          </div>

          <div className="bg-card rounded-xl p-8 border border-border shadow-lg">
            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                <p className="text-sm text-red-800">{error}</p>
              </div>
            )}

            {submitted ? (
              <div className="space-y-4 text-center">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 mx-auto">
                  <CheckCircle className="w-6 h-6 text-primary" />
                </div>
                <p className="text-sm text-foreground">
                  入力されたメールアドレス宛に再設定リンクを送信しました。
                </p>
                <p className="text-xs text-muted-foreground">
                  数分待っても届かない場合は、迷惑メールフォルダをご確認ください。
                </p>
                <div className="pt-2">
                  <Link
                    href="/login"
                    className="text-primary hover:text-primary/80 transition-colors text-sm"
                  >
                    ログイン画面へ戻る
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    メールアドレス
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                      placeholder="example@email.com"
                    />
                  </div>
                </div>

                <Button type="submit" className="w-full bg-primary hover:bg-primary/90" size="lg">
                  再設定リンクを送信
                </Button>
              </form>
            )}
          </div>

          {!submitted && (
            <div className="mt-8 text-center">
              <Link
                href="/login"
                className="text-primary hover:text-primary/80 transition-colors text-sm"
              >
                ログイン画面へ戻る
              </Link>
            </div>
          )}
        </div>
      </div>

      <Footer />
    </main>
  )
}
