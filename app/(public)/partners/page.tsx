"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { 
  MapPin, 
  Star, 
  Wifi, 
  Zap, 
  Droplet, 
  Trash2,
  Phone,
  Clock,
  ArrowRight,
  Filter,
  Map,
  Heart,
  List,
  ThumbsUp
} from "lucide-react"
import type { Partner } from "@/types"

type PartnerWithStats = Partner & {
  helpfulCount?: number
}

const PREFECTURES = [
  "北海道", "青森県", "岩手県", "宮城県", "秋田県", "山形県", "福島県",
  "茨城県", "栃木県", "群馬県", "埼玉県", "千葉県", "東京都", "神奈川県",
  "新潟県", "富山県", "石川県", "福井県", "山梨県", "長野県",
  "岐阜県", "静岡県", "愛知県", "三重県",
  "滋賀県", "京都府", "大阪府", "兵庫県", "奈良県", "和歌山県",
  "鳥取県", "島根県", "岡山県", "広島県", "山口県",
  "徳島県", "香川県", "愛媛県", "高知県",
  "福岡県", "佐賀県", "長崎県", "熊本県", "大分県", "宮崎県", "鹿児島県",
  "沖縄県",
] as const

type PartnerType = "All" | "RVPark" | "CampGround" | "ServiceStation" | "Shop"
type FacilityFilter = "All" | "電源" | "給水" | "Wi-Fi" | "ゴミ処理"
type PrefectureFilter = "All" | (typeof PREFECTURES)[number]
type PriceFilter = "All" | "UNDER_3000" | "UNDER_5000" | "UNDER_8000" | "OVER_8000"
type ViewMode = "list" | "map"
type PartnerTab = "all" | "favorites"

const PRICE_OPTIONS: { value: PriceFilter; label: string }[] = [
  { value: "All", label: "すべて" },
  { value: "UNDER_3000", label: "〜3,000円" },
  { value: "UNDER_5000", label: "〜5,000円" },
  { value: "UNDER_8000", label: "〜8,000円" },
  { value: "OVER_8000", label: "8,000円以上" },
]

export default function PartnersPage() {
  const [activeTab, setActiveTab] = useState<PartnerTab>("all")
  const [selectedType, setSelectedType] = useState<PartnerType>("All")
  const [selectedFacility, setSelectedFacility] = useState<FacilityFilter>("All")
  const [selectedPrefecture, setSelectedPrefecture] = useState<PrefectureFilter>("All")
  const [selectedPrice, setSelectedPrice] = useState<PriceFilter>("All")
  const [viewMode, setViewMode] = useState<ViewMode>("list")
  const [selectedMapPartnerId, setSelectedMapPartnerId] = useState<string | null>(null)
  const [favoriteIds, setFavoriteIds] = useState<string[]>([])
  const [favoriteError, setFavoriteError] = useState("")
  const [partners, setPartners] = useState<PartnerWithStats[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState("")

  const partnerTypes: PartnerType[] = ["All", "RVPark", "CampGround", "ServiceStation", "Shop"]
  const facilityFilters: FacilityFilter[] = ["All", "電源", "給水", "Wi-Fi", "ゴミ処理"]

  const getPrefecture = (address: string) => {
    const pref = PREFECTURES.find((item) => address.startsWith(item))
    return pref ?? "その他"
  }

  const getMinPrice = (partner: Partner) => {
    if (!partner.pricing || partner.pricing.length === 0) return 0
    return Math.min(...partner.pricing.map((item) => item.price))
  }

  useEffect(() => {
    let isActive = true

    const loadPartners = async () => {
      setIsLoading(true)
      setLoadError("")
      try {
        const response = await fetch("/api/partners", { cache: "no-store" })
        if (!response.ok) {
          const data = await response.json().catch(() => ({}))
          if (isActive) {
            setLoadError(data?.error ?? "スポット情報の取得に失敗しました。")
          }
          return
        }
        const data = await response.json()
        if (isActive) {
          setPartners(data?.partners ?? [])
        }
      } catch {
        if (isActive) {
          setLoadError("スポット情報の取得に失敗しました。")
        }
      } finally {
        if (isActive) setIsLoading(false)
      }
    }

    loadPartners()

    return () => {
      isActive = false
    }
  }, [])

  useEffect(() => {
    let isActive = true

    const loadFavorites = async () => {
      try {
        const response = await fetch("/api/partners/favorites", { cache: "no-store" })
        if (!response.ok) return
        const data = await response.json()
        if (isActive) {
          setFavoriteIds(data?.favorites ?? [])
        }
      } catch {
        // ignore favorites errors
      }
    }

    loadFavorites()

    return () => {
      isActive = false
    }
  }, [])

  const filteredPartners = partners.filter((partner) => {
    const favoriteMatch = activeTab === "all" || favoriteIds.includes(partner.id)
    const typeMatch = selectedType === "All" || partner.type === selectedType

    const prefecture = getPrefecture(partner.address)
    const prefectureMatch = selectedPrefecture === "All" || prefecture === selectedPrefecture
    
    let facilityMatch = true
    if (selectedFacility !== "All") {
      if (selectedFacility === "電源") {
        facilityMatch = partner.facilities.some((item) => item.includes("電源"))
      } else if (selectedFacility === "給水") {
        facilityMatch = partner.facilities.some((item) => item.includes("給水"))
      } else if (selectedFacility === "Wi-Fi") {
        facilityMatch = partner.facilities.some((item) => item.toLowerCase().replace("-", "").includes("wifi"))
      } else if (selectedFacility === "ゴミ処理") {
        facilityMatch = partner.facilities.some((item) => item.includes("ゴミ"))
      }
    }

    const minPrice = getMinPrice(partner)
    const priceMatch =
      selectedPrice === "All" ||
      (selectedPrice === "UNDER_3000" && minPrice > 0 && minPrice <= 3000) ||
      (selectedPrice === "UNDER_5000" && minPrice > 0 && minPrice <= 5000) ||
      (selectedPrice === "UNDER_8000" && minPrice > 0 && minPrice <= 8000) ||
      (selectedPrice === "OVER_8000" && minPrice >= 8000)
    
    return favoriteMatch && typeMatch && prefectureMatch && facilityMatch && priceMatch
  })

  const mapPartner = useMemo(() => {
    if (!filteredPartners.length) return null
    return filteredPartners.find((item) => item.id === selectedMapPartnerId) ?? filteredPartners[0]
  }, [filteredPartners, selectedMapPartnerId])

  useEffect(() => {
    if (!mapPartner) return
    setSelectedMapPartnerId(mapPartner.id)
  }, [mapPartner?.id])

  const getMapSrc = (partner: Partner) => {
    const { lat, lng } = partner.location
    const delta = 0.02
    const left = lng - delta
    const right = lng + delta
    const top = lat + delta
    const bottom = lat - delta
    return `https://www.openstreetmap.org/export/embed.html?bbox=${left}%2C${bottom}%2C${right}%2C${top}&layer=mapnik&marker=${lat}%2C${lng}`
  }

  const toggleFavorite = async (partnerId: string) => {
    setFavoriteError("")
    const isFavorite = favoriteIds.includes(partnerId)
    try {
      const response = await fetch(`/api/partners/${partnerId}/favorite`, {
        method: isFavorite ? "DELETE" : "POST",
      })
      if (response.status === 401) {
        setFavoriteError("お気に入りにはログインが必要です。")
        return
      }
      if (!response.ok) return
      setFavoriteIds((prev) =>
        isFavorite ? prev.filter((id) => id !== partnerId) : [...prev, partnerId]
      )
    } catch {
      // ignore favorites errors
    }
  }

  const getFacilityIcon = (facility: string) => {
    if (facility.includes("電源")) return <Zap className="w-4 h-4" />
    if (facility.includes("給水")) return <Droplet className="w-4 h-4" />
    if (facility.includes("Wi-Fi")) return <Wifi className="w-4 h-4" />
    if (facility.includes("ゴミ")) return <Trash2 className="w-4 h-4" />
    return null
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-green-500/10 via-background to-blue-500/5 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <Badge className="mb-4 bg-green-500/10 text-green-600 border-green-500/20">
              協力店・RVパーク
            </Badge>
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
              全国の
              <span className="text-primary">安心スポット</span>
              を探す
            </h1>
            <p className="text-lg text-muted-foreground">
              キャンピングカーで快適に過ごせる、厳選された協力店とRVパークをご紹介。
              充実した設備で、安心・安全な車中泊を。
            </p>
          </div>
        </div>
      </section>

      {/* Filter Section */}
      <section className="border-b border-border bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-4 mb-4">
            <Filter className="w-5 h-5 text-muted-foreground" />
            <h2 className="text-lg font-semibold text-foreground">絞り込み</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Type Filter */}
            <div>
              <label className="text-sm font-medium text-muted-foreground mb-2 block">
                施設タイプ
              </label>
              <div className="flex flex-wrap gap-2">
                {partnerTypes.map((type) => (
                  <Button
                    key={type}
                    variant={selectedType === type ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedType(type)}
                  >
                    {type === "All" ? "すべて" : type}
                  </Button>
                ))}
              </div>
            </div>

            {/* Facility Filter */}
            <div>
              <label className="text-sm font-medium text-muted-foreground mb-2 block">
                設備
              </label>
              <div className="flex flex-wrap gap-2">
                {facilityFilters.map((facility) => (
                  <Button
                    key={facility}
                    variant={selectedFacility === facility ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedFacility(facility)}
                  >
                    {facility === "All" ? "すべて" : facility}
                  </Button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
            <div>
              <label className="text-sm font-medium text-muted-foreground mb-2 block">
                都道府県
              </label>
              <select
                value={selectedPrefecture}
                onChange={(event) => setSelectedPrefecture(event.target.value as PrefectureFilter)}
                className="w-full rounded-lg border border-border bg-background px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="All">すべて</option>
                {PREFECTURES.map((pref) => (
                  <option key={pref} value={pref}>
                    {pref}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground mb-2 block">
                料金（最安値）
              </label>
              <select
                value={selectedPrice}
                onChange={(event) => setSelectedPrice(event.target.value as PriceFilter)}
                className="w-full rounded-lg border border-border bg-background px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              >
                {PRICE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* Partner List */}
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between mb-8">
            <h2 className="text-2xl font-bold text-foreground">
              協力店・RVパーク一覧
              <span className="text-muted-foreground text-lg ml-3">
                ({filteredPartners.length}件)
              </span>
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant={activeTab === "all" ? "default" : "outline"}
                size="sm"
                className="gap-2"
                onClick={() => setActiveTab("all")}
              >
                すべて
              </Button>
              <Button
                variant={activeTab === "favorites" ? "default" : "outline"}
                size="sm"
                className="gap-2"
                onClick={() => setActiveTab("favorites")}
              >
                <Heart className="w-4 h-4" />
                お気に入り
              </Button>
              <Button
                variant={viewMode === "list" ? "default" : "outline"}
                size="sm"
                className="gap-2"
                onClick={() => setViewMode("list")}
              >
                <List className="w-4 h-4" />
                一覧
              </Button>
              <Button
                variant={viewMode === "map" ? "default" : "outline"}
                size="sm"
                className="gap-2"
                onClick={() => setViewMode("map")}
              >
                <Map className="w-4 h-4" />
                地図
              </Button>
            </div>
          </div>

          {favoriteError && (
            <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {favoriteError}
            </div>
          )}

          {loadError && (
            <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {loadError}
            </div>
          )}

          {isLoading ? (
            <div className="rounded-lg border border-dashed border-border p-6 text-center text-muted-foreground">
              スポットを読み込み中...
            </div>
          ) : filteredPartners.length === 0 ? (
            <div className="text-center py-16">
              <MapPin className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-foreground mb-2">
                {activeTab === "favorites"
                  ? "お気に入りがまだありません"
                  : "該当する施設が見つかりませんでした"}
              </h3>
              <p className="text-muted-foreground">
                {activeTab === "favorites"
                  ? "気になるスポットをお気に入りに追加してください"
                  : "条件を変更して再度お試しください"}
              </p>
            </div>
          ) : viewMode === "map" ? (
            <div className="grid grid-cols-1 lg:grid-cols-[320px,1fr] gap-6">
              <div className="space-y-3 max-h-[520px] overflow-auto pr-2">
                {filteredPartners.map((partner) => (
                  <button
                    key={partner.id}
                    type="button"
                    onClick={() => setSelectedMapPartnerId(partner.id)}
                    className={`w-full rounded-xl border px-4 py-3 text-left transition-colors ${
                      partner.id === mapPartner?.id
                        ? "border-primary bg-primary/10"
                        : "border-border hover:border-primary/40"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-foreground">{partner.name}</p>
                        <p className="text-xs text-muted-foreground">{partner.address}</p>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        ¥{getMinPrice(partner).toLocaleString()}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
              {mapPartner ? (
                <div className="rounded-xl border border-border bg-card p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className="text-sm text-muted-foreground">選択中のスポット</p>
                      <p className="text-lg font-semibold text-foreground">{mapPartner.name}</p>
                    </div>
                    <Link href={`/partners/${mapPartner.id}`} className="text-sm text-primary hover:underline">
                      詳細を見る
                    </Link>
                  </div>
                  <div className="aspect-[4/3] w-full overflow-hidden rounded-lg border border-border">
                    <iframe
                      title={`${mapPartner.name} map`}
                      src={getMapSrc(mapPartner)}
                      className="h-full w-full"
                    />
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-border bg-card p-6 text-center text-muted-foreground">
                  スポットを選択してください
                </div>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredPartners.map((partner) => (
                <Card key={partner.id} className="group overflow-hidden hover:shadow-lg transition-shadow">
                  <div className="relative h-56 bg-muted overflow-hidden">
                    <Image
                      src={partner.images[0] ?? "/placeholder.svg"}
                      alt={partner.name}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute top-3 left-3">
                      <button
                        type="button"
                        onClick={() => toggleFavorite(partner.id)}
                        className="flex h-9 w-9 items-center justify-center rounded-full bg-background/90 text-foreground hover:text-primary transition-colors"
                        aria-label="お気に入り"
                      >
                        <Heart className={`h-4 w-4 ${favoriteIds.includes(partner.id) ? "fill-primary text-primary" : ""}`} />
                      </button>
                    </div>
                    <div className="absolute top-3 right-3">
                      <Badge className="bg-background/90 text-foreground">
                        {partner.type}
                      </Badge>
                    </div>
                  <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center gap-2">
                    <div className="flex items-center gap-1 bg-background/90 px-3 py-1.5 rounded-full w-fit">
                      <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                      <span className="text-sm font-semibold">
                        {partner.reviewCount > 0 ? partner.rating.toFixed(1) : "-"}
                      </span>
                      <span className="text-xs text-muted-foreground ml-1">
                        ({partner.reviewCount})
                      </span>
                    </div>
                    <div className="flex items-center gap-1 bg-background/90 px-3 py-1.5 rounded-full text-xs text-muted-foreground">
                      <ThumbsUp className="w-3.5 h-3.5" />
                      <span>参考になった {partner.helpfulCount ?? 0}</span>
                    </div>
                  </div>
                  </div>

                  <CardContent className="p-5">
                    <h3 className="text-xl font-bold text-foreground mb-2 group-hover:text-primary transition-colors">
                      {partner.name}
                    </h3>
                    
                    <div className="flex items-start gap-2 text-sm text-muted-foreground mb-4">
                      <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
                      <span className="line-clamp-2">{partner.address}</span>
                    </div>

                    <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                      {partner.description}
                    </p>

                    {/* Facilities */}
                    <div className="flex flex-wrap gap-2 mb-4">
                      {partner.facilities.slice(0, 4).map((facility, index) => (
                        <div
                          key={index}
                          className="flex items-center gap-1.5 px-2 py-1 bg-muted rounded-md text-xs text-foreground"
                        >
                          {getFacilityIcon(facility)}
                          <span>{facility}</span>
                        </div>
                      ))}
                      {partner.facilities.length > 4 && (
                        <div className="px-2 py-1 bg-muted rounded-md text-xs text-muted-foreground">
                          +{partner.facilities.length - 4}
                        </div>
                      )}
                    </div>

                    {/* Pricing */}
                    {partner.pricing && partner.pricing.length > 0 && (
                      <div className="flex items-baseline gap-2 mb-4 pb-4 border-b border-border">
                        <span className="text-2xl font-bold text-foreground">
                          ¥{partner.pricing[0].price.toLocaleString()}
                        </span>
                        <span className="text-sm text-muted-foreground">/ {partner.pricing[0].type}</span>
                      </div>
                    )}

                    <div className="flex flex-col gap-2">
                      <Link href={`/partners/${partner.id}`} className="w-full">
                        <Button className="w-full gap-2">
                          詳細を見る
                          <ArrowRight className="w-4 h-4" />
                        </Button>
                      </Link>
                      <Button asChild variant="outline" className="w-full gap-2">
                        <Link href="/contact">
                          <Phone className="w-4 h-4" />
                          予約・問い合わせ
                        </Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Info Section */}
      <section className="bg-muted/50 py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-foreground mb-6 text-center">
            Netomari協力店について
          </h2>
          <p className="text-lg text-muted-foreground mb-8 text-center">
            Netomariの協力店は、キャンピングカーユーザーに安心・快適な車中泊環境を提供する、
            厳選されたRVパークや施設です。
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardContent className="p-6 text-center">
                <Zap className="w-12 h-12 text-primary mx-auto mb-3" />
                <h3 className="font-bold text-foreground mb-2">充実の設備</h3>
                <p className="text-sm text-muted-foreground">
                  電源、給水、排水など、必要な設備が整っています
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6 text-center">
                <MapPin className="w-12 h-12 text-primary mx-auto mb-3" />
                <h3 className="font-bold text-foreground mb-2">全国展開</h3>
                <p className="text-sm text-muted-foreground">
                  観光地や主要道路沿いなど、便利なロケーション
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6 text-center">
                <Clock className="w-12 h-12 text-primary mx-auto mb-3" />
                <h3 className="font-bold text-foreground mb-2">24時間対応</h3>
                <p className="text-sm text-muted-foreground">
                  多くの施設で24時間利用可能な体制を整備
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </div>
  )
}
