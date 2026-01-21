import { MapPin, Users, Car, Camera, MessageCircle, Compass } from "lucide-react"

const features = [
  {
    icon: MapPin,
    title: "スポット検索",
    description: "全国10,000以上の車中泊スポットを検索。設備、景色、アクセスで絞り込み可能。",
  },
  {
    icon: Camera,
    title: "旅の記録",
    description: "写真と一緒に旅の思い出を記録。ルートや費用も管理できる。",
  },
  {
    icon: Users,
    title: "コミュニティ",
    description: "同じ趣味を持つ仲間とつながる。質問、情報交換、オフ会の企画も。",
  },
  {
    icon: Car,
    title: "車両ギャラリー",
    description: "みんなの愛車を紹介。カスタム事例やDIYアイデアを共有。",
  },
  {
    icon: MessageCircle,
    title: "リアルタイム情報",
    description: "現地の天気、混雑状況、道路情報をメンバーがリアルタイムで共有。",
  },
  {
    icon: Compass,
    title: "ルートプランナー",
    description: "目的地を選んで最適なルートを計画。途中のおすすめスポットも提案。",
  },
]

export function FeaturesSection() {
  return (
    <section className="py-24 bg-muted">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-sm font-medium text-primary uppercase tracking-widest">Features</span>
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground mt-2 text-balance">
            車中泊をもっと楽しく
          </h2>
          <p className="text-muted-foreground mt-4">
            Netomariは車中泊・キャンピングカーライフをサポートする機能が充実。
            初心者からベテランまで、みんなの旅をもっと豊かに。
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="bg-card rounded-xl p-6 border border-border hover:border-primary/30 hover:shadow-md transition-all duration-300 group"
            >
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                <feature.icon className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">{feature.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
