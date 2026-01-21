"use client"

import { useState } from "react"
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
  Map
} from "lucide-react"
import { mockPartners } from "@/lib/mock-data"

type PartnerType = "All" | "RVPark" | "CampGround" | "ServiceStation" | "Shop"
type FacilityFilter = "All" | "電源" | "給水" | "Wi-Fi" | "ゴミ処理"

export default function PartnersPage() {
  const [selectedType, setSelectedType] = useState<PartnerType>("All")
  const [selectedFacility, setSelectedFacility] = useState<FacilityFilter>("All")

  const partnerTypes: PartnerType[] = ["All", "RVPark", "CampGround", "ServiceStation", "Shop"]
  const facilityFilters: FacilityFilter[] = ["All", "電源", "給水", "Wi-Fi", "ゴミ処理"]

  const filteredPartners = mockPartners.filter((partner) => {
    const typeMatch = selectedType === "All" || partner.type === selectedType
    
    let facilityMatch = true
    if (selectedFacility !== "All") {
      const facilityMap: { [key: string]: string } = {
        "電源": "電源供給",
        "給水": "給水設備",
        "Wi-Fi": "Wi-Fi",
        "ゴミ処理": "ゴミ処理"
      }
      facilityMatch = partner.facilities.includes(facilityMap[selectedFacility])
    }
    
    return typeMatch && facilityMatch
  })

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
            <p className="text-lg text-muted-foreground mb-8">
              キャンピングカーで快適に過ごせる、厳選された協力店とRVパークをご紹介。
              充実した設備で、安心・安全な車中泊を。
            </p>
            <Button size="lg" className="gap-2">
              <Map className="w-5 h-5" />
              マップで探す（近日公開）
            </Button>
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
        </div>
      </section>

      {/* Partner List */}
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-foreground">
              協力店・RVパーク一覧
              <span className="text-muted-foreground text-lg ml-3">
                ({filteredPartners.length}件)
              </span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPartners.map((partner) => (
              <Card key={partner.id} className="group overflow-hidden hover:shadow-lg transition-shadow">
                <div className="relative h-56 bg-muted overflow-hidden">
                  <Image
                    src={partner.images[0]}
                    alt={partner.name}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-3 right-3">
                    <Badge className="bg-background/90 text-foreground">
                      {partner.type}
                    </Badge>
                  </div>
                  <div className="absolute bottom-3 left-3 right-3">
                    <div className="flex items-center gap-1 bg-background/90 px-3 py-1.5 rounded-full w-fit">
                      <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                      <span className="text-sm font-semibold">{partner.rating}</span>
                      <span className="text-xs text-muted-foreground ml-1">
                        ({partner.reviewCount})
                      </span>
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

          {filteredPartners.length === 0 && (
            <div className="text-center py-16">
              <MapPin className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-foreground mb-2">
                該当する施設が見つかりませんでした
              </h3>
              <p className="text-muted-foreground">
                条件を変更して再度お試しください
              </p>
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
