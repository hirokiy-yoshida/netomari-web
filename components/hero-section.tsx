import Image from "next/image"
import { Button } from "@/components/ui/button"
import { ArrowRight, Play } from "lucide-react"

export function HeroSection() {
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
            <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground gap-2">
              今すぐ参加する
              <ArrowRight className="w-4 h-4" />
            </Button>
            <Button size="lg" variant="outline" className="border-card/30 text-card hover:bg-card/10 gap-2 bg-transparent">
              <Play className="w-4 h-4" />
              動画で見る
            </Button>
          </div>

          {/* Stats */}
          <div className="flex flex-wrap gap-8 mt-12 pt-8 border-t border-card/20">
            <div>
              <div className="text-3xl font-bold text-card">50,000+</div>
              <div className="text-sm text-card/60">アクティブメンバー</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-card">10,000+</div>
              <div className="text-sm text-card/60">車中泊スポット</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-card">30,000+</div>
              <div className="text-sm text-card/60">投稿された旅の記録</div>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10">
        <div className="flex flex-col items-center gap-2 text-card/60">
          <span className="text-xs tracking-widest uppercase">Scroll</span>
          <div className="w-6 h-10 rounded-full border-2 border-card/30 flex justify-center pt-2">
            <div className="w-1 h-3 rounded-full bg-card/60 animate-bounce" />
          </div>
        </div>
      </div>
    </section>
  )
}
