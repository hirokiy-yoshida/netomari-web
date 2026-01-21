import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowRight, Check } from "lucide-react"

const benefits = [
  "全機能が無料で利用可能",
  "1,000人のコミュニティに参加",
  "1,000以上のスポット情報",
  "旅の記録を無制限に保存",
]

export function CTASection() {
  return (
    <section className="py-24 bg-primary">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h2 className="text-3xl sm:text-4xl font-bold text-primary-foreground text-balance">
          さあ、次の旅を始めよう
        </h2>
        <p className="text-primary-foreground/80 mt-4 max-w-2xl mx-auto">
          Netomariに参加して、車中泊・キャンピングカーライフをもっと豊かに。
          今すぐ無料で始められます。
        </p>

        <div className="flex flex-wrap justify-center gap-x-8 gap-y-3 mt-8">
          {benefits.map((benefit) => (
            <div key={benefit} className="flex items-center gap-2">
              <div className="w-5 h-5 rounded-full bg-primary-foreground/20 flex items-center justify-center">
                <Check className="w-3 h-3 text-primary-foreground" />
              </div>
              <span className="text-sm text-primary-foreground">{benefit}</span>
            </div>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center mt-10">
          <Button asChild size="lg" className="bg-card hover:bg-card/90 text-foreground gap-2">
            <Link href="/register">
              無料で始める
              <ArrowRight className="w-4 h-4" />
            </Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10 bg-transparent"
          >
            <Link href="/about">詳しく見る</Link>
          </Button>
        </div>
      </div>
    </section>
  )
}
