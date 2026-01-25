'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { register } from '@/lib/auth'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { Button } from '@/components/ui/button'
import { User, Mail, Lock, Phone, MapPin, Calendar, AlertCircle, Check, X, Eye, EyeOff } from 'lucide-react'
import Link from 'next/link'

const PREFECTURES = [
  '北海道', '青森県', '岩手県', '宮城県', '秋田県', '山形県', '福島県',
  '茨城県', '栃木県', '群馬県', '埼玉県', '千葉県', '東京都', '神奈川県',
  '新潟県', '富山県', '石川県', '福井県', '山梨県', '長野県',
  '岐阜県', '静岡県', '愛知県', '三重県',
  '滋賀県', '京都府', '大阪府', '兵庫県', '奈良県', '和歌山県',
  '鳥取県', '島根県', '岡山県', '広島県', '山口県',
  '徳島県', '香川県', '愛媛県', '高知県',
  '福岡県', '佐賀県', '長崎県', '熊本県', '大分県', '宮崎県', '鹿児島県',
  '沖縄県'
]

export default function RegisterPage() {
  const router = useRouter()
  
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    passwordConfirm: '',
    postalCode: '',
    prefecture: '',
    city: '',
    address: '',
    building: '',
    dateOfBirth: '',
    phoneNumber: '',
  })
  
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [addressLoading, setAddressLoading] = useState(false)
  const [addressError, setAddressError] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [showPassword, setShowPassword] = useState(false)
  const [showPasswordConfirm, setShowPasswordConfirm] = useState(false)
  const [isSuccessOpen, setIsSuccessOpen] = useState(false)
  const [agreeToTerms, setAgreeToTerms] = useState(false)

  const postalCodePattern = /^\d{3}-?\d{4}$/
  const phonePattern = /^[0-9-]+$/
  const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/
  const passwordChecks = {
    minLength: formData.password.length >= 8,
    hasLower: /[a-z]/.test(formData.password),
    hasUpper: /[A-Z]/.test(formData.password),
    hasNumber: /\d/.test(formData.password),
    hasSymbol: /[^A-Za-z0-9]/.test(formData.password),
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
    if (fieldErrors[name]) {
      setFieldErrors(prev => {
        const next = { ...prev }
        delete next[name]
        return next
      })
    }
  }

  const normalizePostalCode = (value: string) => value.replace(/[^\d]/g, '')

  const handlePostalLookup = async () => {
    const zip = normalizePostalCode(formData.postalCode)
    if (zip.length !== 7) return
    setAddressError('')
    setAddressLoading(true)

    try {
      const response = await fetch(`https://zipcloud.ibsnet.co.jp/api/search?zipcode=${zip}`)
      const data = await response.json().catch(() => ({}))
      if (data?.status !== 200 || !data?.results?.length) {
        setAddressError('住所が見つかりませんでした。')
        return
      }
      const result = data.results[0]
      setFormData(prev => ({
        ...prev,
        prefecture: result.address1 ?? prev.prefecture,
        city: `${result.address2 ?? ''}${result.address3 ?? ''}` || prev.city,
        address: prev.address || '',
      }))
    } catch {
      setAddressError('住所の自動入力に失敗しました。')
    } finally {
      setAddressLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setFieldErrors({})

    const normalized = {
      ...formData,
      firstName: formData.firstName.trim(),
      lastName: formData.lastName.trim(),
      email: formData.email.trim(),
      postalCode: formData.postalCode.trim(),
      prefecture: formData.prefecture.trim(),
      city: formData.city.trim(),
      address: formData.address.trim(),
      building: formData.building.trim(),
      phoneNumber: formData.phoneNumber.trim(),
    }

    if (!normalized.lastName) {
      setFieldErrors(prev => ({ ...prev, lastName: '姓は必須です' }))
      return
    }

    if (!normalized.firstName) {
      setFieldErrors(prev => ({ ...prev, firstName: '名は必須です' }))
      return
    }

    if (!normalized.email) {
      setFieldErrors(prev => ({ ...prev, email: 'メールアドレスは必須です' }))
      return
    }

    // Validation
    if (normalized.password !== normalized.passwordConfirm) {
      setFieldErrors(prev => ({ ...prev, passwordConfirm: 'パスワードが一致しません' }))
      return
    }

    if (!passwordPattern.test(normalized.password)) {
      setFieldErrors(prev => ({
        ...prev,
        password: 'パスワードは英字の大文字・小文字、数字、記号を含む8文字以上で入力してください',
      }))
      return
    }

    if (!normalized.dateOfBirth) {
      setFieldErrors(prev => ({ ...prev, dateOfBirth: '生年月日は必須です' }))
      return
    }

    if (!normalized.phoneNumber) {
      setFieldErrors(prev => ({ ...prev, phoneNumber: '電話番号は必須です' }))
      return
    }

    if (!postalCodePattern.test(normalized.postalCode)) {
      setFieldErrors(prev => ({
        ...prev,
        postalCode: '郵便番号は「123-4567」形式で入力してください',
      }))
      return
    }

    if (!phonePattern.test(normalized.phoneNumber)) {
      setFieldErrors(prev => ({
        ...prev,
        phoneNumber: '電話番号は数字とハイフンのみで入力してください',
      }))
      return
    }

    if (addressError) {
      setFieldErrors(prev => ({
        ...prev,
        postalCode: '住所の自動取得に失敗しました。住所を入力してください',
      }))
      return
    }

    if (!normalized.prefecture || !normalized.city || !normalized.address) {
      setFieldErrors(prev => ({
        ...prev,
        prefecture: normalized.prefecture ? '' : '都道府県は必須です',
        city: normalized.city ? '' : '市区町村は必須です',
        address: normalized.address ? '' : '番地は必須です',
      }))
      return
    }

    if (!agreeToTerms) {
      setError('利用規約およびプライバシーポリシーに同意してください。')
      return
    }

    setLoading(true)

    try {
      const userData = { ...normalized }
      delete (userData as { passwordConfirm?: string }).passwordConfirm
      if (!userData.building) {
        userData.building = ''
      }
      const { user, error: authError } = await register(userData)
      
      if (user) {
        setIsSuccessOpen(true)
      } else {
        setError(authError ?? '登録に失敗しました。もう一度お試しください')
      }
    } catch {
      setError('登録に失敗しました。もう一度お試しください')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen flex flex-col">
      <Header />
      
      <div className="flex-1 bg-linear-to-br from-primary/5 via-background to-primary/10 pt-24 pb-16">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2">
              新規会員登録
            </h1>
            <p className="text-muted-foreground">
              Netomariの全機能をご利用いただけます
            </p>
          </div>

          {/* Registration Form */}
          <div className="bg-card rounded-xl p-8 border border-border shadow-lg">
            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                <p className="text-sm text-red-800">{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-6">
              {/* Name */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    姓 <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <input
                      type="text"
                      name="lastName"
                      required
                      value={formData.lastName}
                      onChange={handleChange}
                      className="w-full pl-10 pr-4 py-3 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                      placeholder="山田"
                    />
                  </div>
                  {fieldErrors.lastName && (
                    <p className="mt-2 text-xs text-red-600">{fieldErrors.lastName}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    名 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="firstName"
                    required
                    value={formData.firstName}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="太郎"
                  />
                  {fieldErrors.firstName && (
                    <p className="mt-2 text-xs text-red-600">{fieldErrors.firstName}</p>
                  )}
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  メールアドレス <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <input
                    type="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full pl-10 pr-4 py-3 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="example@email.com"
                  />
                </div>
                {fieldErrors.email && (
                  <p className="mt-2 text-xs text-red-600">{fieldErrors.email}</p>
                )}
              </div>

              {/* Password */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    パスワード <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      required
                      value={formData.password}
                      onChange={handleChange}
                      className="w-full pl-10 pr-12 py-3 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                      placeholder="英大文字・小文字・数字・記号を含む8文字以上"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  <div className="mt-3 space-y-1 text-xs">
                    <p className={passwordChecks.minLength ? 'text-green-600' : 'text-muted-foreground'}>
                      {passwordChecks.minLength ? <Check className="inline h-3 w-3 mr-1" /> : <X className="inline h-3 w-3 mr-1" />}
                      8文字以上
                    </p>
                    <p className={passwordChecks.hasLower ? 'text-green-600' : 'text-muted-foreground'}>
                      {passwordChecks.hasLower ? <Check className="inline h-3 w-3 mr-1" /> : <X className="inline h-3 w-3 mr-1" />}
                      英字（小文字）
                    </p>
                    <p className={passwordChecks.hasUpper ? 'text-green-600' : 'text-muted-foreground'}>
                      {passwordChecks.hasUpper ? <Check className="inline h-3 w-3 mr-1" /> : <X className="inline h-3 w-3 mr-1" />}
                      英字（大文字）
                    </p>
                    <p className={passwordChecks.hasNumber ? 'text-green-600' : 'text-muted-foreground'}>
                      {passwordChecks.hasNumber ? <Check className="inline h-3 w-3 mr-1" /> : <X className="inline h-3 w-3 mr-1" />}
                      数字
                    </p>
                    <p className={passwordChecks.hasSymbol ? 'text-green-600' : 'text-muted-foreground'}>
                      {passwordChecks.hasSymbol ? <Check className="inline h-3 w-3 mr-1" /> : <X className="inline h-3 w-3 mr-1" />}
                      記号（例: ! ? #）
                    </p>
                  </div>
                  {fieldErrors.password && (
                    <p className="mt-2 text-xs text-red-600">{fieldErrors.password}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    パスワード（確認） <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <input
                      type={showPasswordConfirm ? 'text' : 'password'}
                      name="passwordConfirm"
                      required
                      value={formData.passwordConfirm}
                      onChange={handleChange}
                      className="w-full pl-10 pr-12 py-3 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                      placeholder="再入力"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPasswordConfirm((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showPasswordConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {formData.passwordConfirm.length > 0 &&
                    formData.password !== formData.passwordConfirm && (
                      <p className="mt-2 text-xs text-red-600">パスワードが一致しません</p>
                    )}
                  {fieldErrors.passwordConfirm && (
                    <p className="mt-2 text-xs text-red-600">{fieldErrors.passwordConfirm}</p>
                  )}
                </div>
              </div>

              {/* Date of Birth */}
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  生年月日 <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <input
                    type="date"
                    name="dateOfBirth"
                    required
                    value={formData.dateOfBirth}
                    onChange={handleChange}
                    className="w-full pl-10 pr-4 py-3 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                {fieldErrors.dateOfBirth && (
                  <p className="mt-2 text-xs text-red-600">{fieldErrors.dateOfBirth}</p>
                )}
              </div>

              {/* Phone Number */}
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  電話番号 <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <input
                    type="tel"
                    name="phoneNumber"
                    required
                    value={formData.phoneNumber}
                    onChange={handleChange}
                    className="w-full pl-10 pr-4 py-3 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="090-1234-5678"
                  />
                </div>
                {fieldErrors.phoneNumber && (
                  <p className="mt-2 text-xs text-red-600">{fieldErrors.phoneNumber}</p>
                )}
              </div>

              {/* Address */}
              <div className="space-y-4 pt-4 border-t border-border">
                <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-primary" />
                  住所
                </h3>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    郵便番号 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="postalCode"
                    required
                    value={formData.postalCode}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="123-4567"
                  />
                  <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handlePostalLookup}
                      disabled={addressLoading}
                    >
                      {addressLoading ? '取得中...' : '住所を取得'}
                    </Button>
                    <span className="text-xs text-muted-foreground">
                      郵便番号はハイフンなしでもOKです
                    </span>
                  </div>
                  {addressLoading && (
                    <p className="mt-2 text-xs text-muted-foreground">住所を取得中...</p>
                  )}
                  {addressError && (
                    <p className="mt-2 text-xs text-red-600">{addressError}</p>
                  )}
                  {fieldErrors.postalCode && (
                    <p className="mt-2 text-xs text-red-600">{fieldErrors.postalCode}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    都道府県 <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="prefecture"
                    required
                    value={formData.prefecture}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    <option value="">選択してください</option>
                    {PREFECTURES.map(pref => (
                      <option key={pref} value={pref}>{pref}</option>
                    ))}
                  </select>
                  {fieldErrors.prefecture && fieldErrors.prefecture !== '' && (
                    <p className="mt-2 text-xs text-red-600">{fieldErrors.prefecture}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    市区町村 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="city"
                    required
                    value={formData.city}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="渋谷区"
                  />
                  {fieldErrors.city && fieldErrors.city !== '' && (
                    <p className="mt-2 text-xs text-red-600">{fieldErrors.city}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    番地 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="address"
                    required
                    value={formData.address}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="○○1-2-3"
                  />
                  {fieldErrors.address && fieldErrors.address !== '' && (
                    <p className="mt-2 text-xs text-red-600">{fieldErrors.address}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    建物名・部屋番号
                  </label>
                  <input
                    type="text"
                    name="building"
                    value={formData.building}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="○○マンション 101号室"
                  />
                </div>
              </div>

              {/* Terms */}
              <div className="pt-4 border-t border-border">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    required
                    checked={agreeToTerms}
                    onChange={(e) => setAgreeToTerms(e.target.checked)}
                    className="mt-1 w-4 h-4 rounded border-border cursor-pointer"
                  />
                  <span className="text-sm text-muted-foreground">
                    <Link href="/terms" target="_blank" className="text-primary hover:text-primary/80 underline">利用規約</Link>
                    および
                    <Link href="/privacy" target="_blank" className="text-primary hover:text-primary/80 underline">プライバシーポリシー</Link>
                    に同意します <span className="text-red-500">*</span>
                  </span>
                </label>
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-primary hover:bg-primary/90"
                size="lg"
              >
                {loading ? '登録中...' : '登録する'}
              </Button>
            </form>

            <div className="mt-8 pt-6 border-t border-border text-center">
              <p className="text-sm text-muted-foreground mb-4">
                すでにアカウントをお持ちの方
              </p>
              <Link href="/login">
                <Button variant="outline" className="w-full" size="lg">
                  ログイン
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <Footer />

      {isSuccessOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
          <div className="w-full max-w-lg rounded-2xl bg-card p-6 shadow-xl">
            <h2 className="text-xl font-semibold text-foreground">登録ありがとうございました。</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              登録内容をご確認ください。マイページへ遷移します。
            </p>
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Button variant="outline" onClick={() => setIsSuccessOpen(false)}>
                閉じる
              </Button>
              <Button
                className="bg-primary hover:bg-primary/90"
                onClick={() => router.push('/mypage')}
              >
                マイページへ
              </Button>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
