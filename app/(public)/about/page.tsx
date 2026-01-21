import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Target, Users, Heart, Zap } from "lucide-react"

export default function AboutPage() {
  return (
    <main className="min-h-screen">
      <Header />
      
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary/10 via-background to-primary/5 pt-24 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="text-4xl sm:text-5xl font-bold text-foreground mb-6">
              Netomariについて
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed">
              キャンピングカーと車中泊を愛するすべての人のために。<br />
              販売・レンタル・コミュニティを一つに。
            </p>
          </div>
        </div>
      </section>

      {/* Mission */}
      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-card rounded-2xl p-8 border border-border">
            <div className="flex items-start gap-4 mb-6">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Target className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-foreground mb-4">私たちのミッション</h2>
                <p className="text-muted-foreground leading-relaxed">
                  Netomariは、キャンピングカーライフをもっと身近に、もっと楽しくするための総合プラットフォームです。
                  車両の販売・レンタルサービスから、協力店検索、ユーザーコミュニティまで、
                  車中泊とアウトドアライフに必要なすべてを一か所で提供します。
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-16 bg-muted/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center text-foreground mb-12">
            私たちの価値観
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-card rounded-xl p-6 border border-border">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                <Users className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-3">コミュニティ第一</h3>
              <p className="text-muted-foreground">
                ユーザー同士の交流と情報共有を大切にし、
                みんなで作り上げるプラットフォームを目指します。
              </p>
            </div>

            <div className="bg-card rounded-xl p-6 border border-border">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                <Heart className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-3">品質へのこだわり</h3>
              <p className="text-muted-foreground">
                厳選された車両、信頼できる協力店、
                充実したサポート体制で安心・安全をお届けします。
              </p>
            </div>

            <div className="bg-card rounded-xl p-6 border border-border">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                <Zap className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-3">継続的な進化</h3>
              <p className="text-muted-foreground">
                ユーザーの声を聞き、常に新しい機能やサービスを追加し、
                より良い体験を提供し続けます。
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center text-foreground mb-12">
            提供サービス
          </h2>

          <div className="space-y-6">
            <div className="bg-card rounded-xl p-6 border border-border">
              <h3 className="text-xl font-semibold text-foreground mb-2">車両販売</h3>
              <p className="text-muted-foreground">
                新車・中古車問わず、豊富なラインナップからあなたにぴったりの1台をご提案します。
              </p>
            </div>

            <div className="bg-card rounded-xl p-6 border border-border">
              <h3 className="text-xl font-semibold text-foreground mb-2">レンタルサービス</h3>
              <p className="text-muted-foreground">
                まずは体験してみたい方に。気軽にキャンピングカーをレンタルできます。
              </p>
            </div>

            <div className="bg-card rounded-xl p-6 border border-border">
              <h3 className="text-xl font-semibold text-foreground mb-2">協力店検索</h3>
              <p className="text-muted-foreground">
                RVパーク、キャンプ場、サービス拠点など、旅の拠点となる施設を簡単に検索できます。
              </p>
            </div>

            <div className="bg-card rounded-xl p-6 border border-border">
              <h3 className="text-xl font-semibold text-foreground mb-2">コミュニティポータル</h3>
              <p className="text-muted-foreground">
                体験記、イベント、Q&Aなど、ユーザー同士で情報交換できる場を提供しています。
              </p>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  )
}
