import Link from "next/link"
import Image from "next/image"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { MapPin, Star, Heart, ArrowRight } from "lucide-react"

const spots = [
  {
    id: 1,
    name: "支笏湖畔キャンプ場",
    location: "北海道千歳市",
    image: "/images/spot-lake.jpg",
    rating: 4.8,
    reviews: 234,
    tags: ["湖畔", "温泉近く", "電源あり"],
    featured: true,
  },
  {
    id: 2,
    name: "千里浜なぎさドライブウェイ",
    location: "石川県羽咋市",
    image: "/images/spot-beach.jpg",
    rating: 4.6,
    reviews: 189,
    tags: ["海辺", "夕日", "砂浜走行可"],
    featured: false,
  },
  {
    id: 3,
    name: "上高地キャンプ村",
    location: "長野県松本市",
    image: "/images/spot-forest.jpg",
    rating: 4.9,
    reviews: 312,
    tags: ["森林", "山岳", "静か"],
    featured: true,
  },
]

export function SpotsSection() {
  return (
    <section id="spots" className="py-24 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-12">
          <div>
            <span className="text-sm font-medium text-primary uppercase tracking-widest">Spots</span>
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground mt-2 text-balance">
              人気の車中泊スポット
            </h2>
            <p className="text-muted-foreground mt-3 max-w-xl">
              コミュニティメンバーが実際に訪れ、おすすめする厳選スポット。
              絶景、温泉、静かな場所など、あなたにぴったりの場所を見つけよう。
            </p>
          </div>
          <Button asChild variant="outline" className="gap-2 self-start md:self-auto bg-transparent">
            <Link href="/partners">
              すべてのスポットを見る
              <ArrowRight className="w-4 h-4" />
            </Link>
          </Button>
        </div>

        {/* Spots Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {spots.map((spot) => (
            <Card
              key={spot.id}
              className="group overflow-hidden border-border hover:border-primary/30 transition-all duration-300 hover:shadow-lg"
            >
              <div className="relative aspect-[4/3] overflow-hidden">
                <Image
                  src={spot.image || "/placeholder.svg"}
                  alt={spot.name}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                {spot.featured && (
                  <Badge className="absolute top-3 left-3 bg-accent text-accent-foreground">
                    おすすめ
                  </Badge>
                )}
                <button
                  type="button"
                  className="absolute top-3 right-3 w-9 h-9 rounded-full bg-card/80 backdrop-blur-sm flex items-center justify-center hover:bg-card transition-colors"
                >
                  <Heart className="w-4 h-4 text-muted-foreground" />
                </button>
              </div>
              <CardContent className="p-5">
                <div className="flex items-center gap-1 text-muted-foreground mb-2">
                  <MapPin className="w-4 h-4" />
                  <span className="text-sm">{spot.location}</span>
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2 group-hover:text-primary transition-colors">
                  {spot.name}
                </h3>
                <div className="flex items-center gap-2 mb-3">
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 fill-accent text-accent" />
                    <span className="font-medium text-foreground">{spot.rating}</span>
                  </div>
                  <span className="text-muted-foreground text-sm">({spot.reviews}件のレビュー)</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {spot.tags.map((tag) => (
                    <Badge key={tag} variant="secondary" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
