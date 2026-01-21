import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { ArrowRight, Play } from "lucide-react"
import { mockPartners, mockStories, mockUsers } from "@/lib/mock-data"

export function HeroSection() {
  const stats = [
    {
      value: mockUsers.length,
      label: "アクティブメンバー",
    },
    {
      value: mockPartners.length,
      label: "車中泊スポット",
    },
    {
      value: mockStories.length,
      label: "投稿された旅の記録",
    },
  ]

  const formatCount = (count: number) => {
    return new Intl.NumberFormat("ja-JP").format(count)
  }

  return (
    <section className="relative min-h-screen flex items-center">
      {/* Background Image */}
      <div className="absolute inset-0 z-0">
        <Image
          src="/images/hero-vanlife.jpg"
          alt="キャンピングカーで山の絶景を楽しむ"
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-r from-foreground/80 via-foreground/50 to-transparent" />
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-card/20 backdrop-blur-sm border border-card/30 mb-6">
            <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
            <span className="text-sm text-card font-medium">全国10,000+のスポット掲載中</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-card leading-tight text-balance mb-6">
            自由な旅を、
            <br />
            <span className="text-accent">仲間</span>と共に。
          </h1>

          <p className="text-lg sm:text-xl text-card/80 leading-relaxed mb-8 max-w-xl">
            車中泊・キャンピングカー愛好家のためのコミュニティ。
            旅の記録を共有し、新しいスポットを発見し、
            同じ情熱を持つ仲間とつながろう。
          </p>

          <div className="flex flex-col sm:flex-row gap-4">
            <Button asChild size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground gap-2">
              <Link href="/register">
                今すぐ参加する
                <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="border-card/30 text-card hover:bg-card/10 gap-2 bg-transparent"
            >
              <Link href="/about">
                <Play className="w-4 h-4" />
                動画で見る
              </Link>
            </Button>
          </div>

          {/* Stats */}
          <div className="flex flex-wrap gap-8 mt-12 pt-8 border-t border-card/20">
            {stats.map((stat) => (
              <div key={stat.label}>
                <div className="text-3xl font-bold text-card">{formatCount(stat.value)}</div>
                <div className="text-sm text-card/60">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

    </section>
  )
}
