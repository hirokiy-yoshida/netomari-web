import Link from "next/link"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { MessageCircle, Heart, Share2, ArrowRight } from "lucide-react"
import { mockStories } from "@/lib/mock-data"

const posts = [
  {
    id: 1,
    author: {
      name: "田中太郎",
      initials: "TT",
      role: "ベテランキャンパー",
    },
    content: "週末に北海道の道の駅巡りしてきました！特に「道の駅 ニセコビュープラザ」からの羊蹄山の眺めが最高でした。朝焼けの時間帯がおすすめです。",
    likes: 124,
    comments: 23,
    timeAgo: "2時間前",
  },
  {
    id: 2,
    author: {
      name: "佐藤花子",
      initials: "SH",
      role: "DIYエンジョイ勢",
    },
    content: "愛車のハイエースに自作のベッドキットを取り付けました！材料費3万円で快適な車中泊スペースが完成。作り方のブログも書いたので良かったら見てください。",
    likes: 256,
    comments: 45,
    timeAgo: "5時間前",
  },
  {
    id: 3,
    author: {
      name: "鈴木健一",
      initials: "SK",
      role: "週末バンライファー",
    },
    content: "初めての冬の車中泊に挑戦！FFヒーターのありがたみを身に染みて感じました。断熱対策もしっかりやったおかげで、氷点下でも快適に過ごせました。",
    likes: 189,
    comments: 34,
    timeAgo: "昨日",
  },
]

export function CommunitySection() {
  const formatCount = (count: number) => {
    return new Intl.NumberFormat("ja-JP").format(count)
  }

  return (
    <section id="community" className="py-24 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 items-start">
          {/* Left Column - Info */}
          <div className="lg:sticky lg:top-24">
            <span className="text-sm font-medium text-primary uppercase tracking-widest">Community</span>
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground mt-2 text-balance">
              仲間と情報を共有
            </h2>
            <p className="text-muted-foreground mt-4 leading-relaxed">
              50,000人以上のアクティブメンバーが日々、旅の情報やTipsを共有しています。
              質問すれば経験豊富な先輩たちが答えてくれる、温かいコミュニティです。
            </p>
            
            <div className="mt-8 space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <MessageCircle className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <div className="font-medium text-foreground">
                    毎日{formatCount(mockStories.length)}件の新規投稿
                  </div>
                  <div className="text-sm text-muted-foreground">活発な情報交換</div>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center">
                  <Heart className="w-5 h-5 text-accent" />
                </div>
                <div>
                  <div className="font-medium text-foreground">初心者大歓迎</div>
                  <div className="text-sm text-muted-foreground">質問には必ず誰かが答えます</div>
                </div>
              </div>
            </div>

            <Button asChild className="mt-8 bg-primary hover:bg-primary/90 text-primary-foreground gap-2">
              <Link href="/portal/stories">
                コミュニティに参加
                <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
          </div>

          {/* Right Column - Posts */}
          <div className="space-y-4">
            {posts.map((post) => (
              <Card key={post.id} className="border-border hover:border-primary/30 transition-colors">
                <CardContent className="p-5">
                  <div className="flex items-start gap-4">
                    <Avatar className="w-10 h-10">
                      <AvatarFallback className="bg-secondary text-secondary-foreground text-sm">
                        {post.author.initials}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-medium text-foreground">{post.author.name}</span>
                        <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                          {post.author.role}
                        </span>
                        <span className="text-sm text-muted-foreground">・{post.timeAgo}</span>
                      </div>
                      <p className="mt-2 text-foreground leading-relaxed">{post.content}</p>
                      <div className="flex items-center gap-6 mt-4">
                        <button type="button" className="flex items-center gap-1.5 text-muted-foreground hover:text-accent transition-colors">
                          <Heart className="w-4 h-4" />
                          <span className="text-sm">{post.likes}</span>
                        </button>
                        <button type="button" className="flex items-center gap-1.5 text-muted-foreground hover:text-primary transition-colors">
                          <MessageCircle className="w-4 h-4" />
                          <span className="text-sm">{post.comments}</span>
                        </button>
                        <button type="button" className="flex items-center gap-1.5 text-muted-foreground hover:text-primary transition-colors">
                          <Share2 className="w-4 h-4" />
                          <span className="text-sm">共有</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
