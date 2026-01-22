"use client"

import { useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { 
  Car, 
  Users, 
  Calendar, 
  DollarSign, 
  MapPin, 
  ArrowRight,
  Filter,
  Phone,
  Mail
} from "lucide-react"
import { mockVehicles } from "@/lib/mock-data"
import { getVehicleTypeLabel } from "@/lib/vehicle-types"

type VehicleType = "All" | "VanCon" | "CabCon" | "BusCon" | "Trailer" | "KeiVan"
type PriceRange = "All" | "～500万円" | "500～1000万円" | "1000万円～"

export default function VehiclesPage() {
  const [selectedType, setSelectedType] = useState<VehicleType>("All")
  const [selectedPrice, setSelectedPrice] = useState<PriceRange>("All")

  const vehicleTypes: VehicleType[] = ["All", "VanCon", "CabCon", "BusCon", "Trailer", "KeiVan"]
  const priceRanges: PriceRange[] = ["All", "～500万円", "500～1000万円", "1000万円～"]

  const filteredVehicles = mockVehicles.filter((vehicle) => {
    const typeMatch = selectedType === "All" || vehicle.type === selectedType
    
    let priceMatch = true
    if (selectedPrice !== "All") {
      const price = vehicle.price
      if (selectedPrice === "～500万円") priceMatch = price <= 5000000
      else if (selectedPrice === "500～1000万円") priceMatch = price > 5000000 && price <= 10000000
      else if (selectedPrice === "1000万円～") priceMatch = price > 10000000
    }
    
    return typeMatch && priceMatch
  })

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary/10 via-background to-primary/5 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <Badge className="mb-4 bg-primary/10 text-primary border-primary/20">車両販売</Badge>
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
              あなたにぴったりの
              <br />
              <span className="text-primary">キャンピングカー</span>を見つけよう
            </h1>
            <p className="text-lg text-muted-foreground mb-8">
              豊富なラインナップから、ライフスタイルに合った1台を。
              専門スタッフが丁寧にサポートします。
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild size="lg" className="gap-2">
                <Link href="/contact">
                  <Phone className="w-5 h-5" />
                  商談予約
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="gap-2">
                <Link href="/contact">
                  <Mail className="w-5 h-5" />
                  見積もり依頼
                </Link>
              </Button>
            </div>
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
            {/* Vehicle Type Filter */}
            <div>
              <label className="text-sm font-medium text-muted-foreground mb-2 block">
                車両タイプ
              </label>
              <div className="flex flex-wrap gap-2">
                {vehicleTypes.map((type) => (
                  <Button
                    key={type}
                    variant={selectedType === type ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedType(type)}
                  >
                    {type === "All" ? "すべて" : getVehicleTypeLabel(type)}
                  </Button>
                ))}
              </div>
            </div>

            {/* Price Range Filter */}
            <div>
              <label className="text-sm font-medium text-muted-foreground mb-2 block">
                価格帯
              </label>
              <div className="flex flex-wrap gap-2">
                {priceRanges.map((range) => (
                  <Button
                    key={range}
                    variant={selectedPrice === range ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedPrice(range)}
                  >
                    {range === "All" ? "すべて" : range}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Vehicle List */}
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-foreground">
              車両ラインナップ
              <span className="text-muted-foreground text-lg ml-3">
                ({filteredVehicles.length}台)
              </span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredVehicles.map((vehicle) => (
              <Card key={vehicle.id} className="group overflow-hidden hover:shadow-lg transition-shadow">
                <div className="relative h-56 bg-muted overflow-hidden">
                  <Image
                    src={vehicle.images[0]}
                    alt={vehicle.name}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-3 right-3">
                    <Badge className="bg-background/90 text-foreground">
                      {getVehicleTypeLabel(vehicle.type)}
                    </Badge>
                  </div>
                  {vehicle.status === "Available" && (
                    <div className="absolute top-3 left-3">
                      <Badge className="bg-green-500 text-white">在庫あり</Badge>
                    </div>
                  )}
                </div>

                <CardContent className="p-5">
                  <h3 className="text-xl font-bold text-foreground mb-2 group-hover:text-primary transition-colors">
                    {vehicle.name}
                  </h3>
                  
                  <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                    {vehicle.description}
                  </p>

                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Users className="w-4 h-4" />
                      <span>{vehicle.specs.capacity}名</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Calendar className="w-4 h-4" />
                      <span>{vehicle.year}年</span>
                    </div>
                  </div>

                  <div className="flex items-baseline gap-2 mb-4">
                    <DollarSign className="w-5 h-5 text-primary" />
                    <span className="text-2xl font-bold text-foreground">
                      {vehicle.price.toLocaleString()}
                    </span>
                    <span className="text-sm text-muted-foreground">円</span>
                  </div>

                  <div className="flex flex-col gap-2">
                    <Link href={`/vehicles/${vehicle.id}`} className="w-full">
                      <Button className="w-full gap-2">
                        詳細を見る
                        <ArrowRight className="w-4 h-4" />
                      </Button>
                    </Link>
                    <Button asChild variant="outline" className="w-full gap-2">
                      <Link href="/contact">
                        <Phone className="w-4 h-4" />
                        商談予約
                      </Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {filteredVehicles.length === 0 && (
            <div className="text-center py-16">
              <Car className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-foreground mb-2">
                該当する車両が見つかりませんでした
              </h3>
              <p className="text-muted-foreground">
                条件を変更して再度お試しください
              </p>
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-primary/5 py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-foreground mb-4">
            ご購入をご検討の方へ
          </h2>
          <p className="text-lg text-muted-foreground mb-8">
            専門スタッフが、お客様のライフスタイルに最適な1台をご提案します。
            <br />
            まずはお気軽にお問い合わせください。
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/contact">
              <Button size="lg" className="gap-2">
                <Mail className="w-5 h-5" />
                見積もり依頼
              </Button>
            </Link>
            <Button size="lg" variant="outline" className="gap-2">
              <Phone className="w-5 h-5" />
              電話で相談（0120-XXX-XXX）
            </Button>
          </div>
        </div>
      </section>
    </div>
  )
}
