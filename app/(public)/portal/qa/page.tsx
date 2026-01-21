import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { mockQAs } from "@/lib/mock-data"
import { MessageCircle, CheckCircle, Clock, ThumbsUp } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function QAPage() {
  return (
    <main className="min-h-screen">
      <Header />
      
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary/10 via-background to-primary/5 pt-24 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="text-4xl sm:text-5xl font-bold text-foreground mb-4">
              Q&A
            </h1>
            <p className="text-lg text-muted-foreground">
              キャンピングカーや車中泊に関する質問と回答
            </p>
          </div>
        </div>
      </section>

      {/* Q&A List */}
      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-foreground">よくある質問</h2>
            <Button className="bg-primary hover:bg-primary/90">
              質問を投稿する
            </Button>
          </div>

          <div className="space-y-6">
            {mockQAs.map((qa) => {
              const statusConfig = {
                Answered: {
                  icon: CheckCircle,
                  color: 'text-green-600',
                  bg: 'bg-green-500/10',
                  label: '回答済み'
                },
                Open: {
                  icon: Clock,
                  color: 'text-orange-600',
                  bg: 'bg-orange-500/10',
                  label: '未回答'
                },
                Closed: {
                  icon: MessageCircle,
                  color: 'text-muted-foreground',
                  bg: 'bg-muted',
                  label: 'クローズ'
                }
              }

              const config = statusConfig[qa.status]
              const StatusIcon = config.icon

              return (
                <article
                  key={qa.id}
                  className="bg-card rounded-xl p-6 border border-border hover:border-primary/30 hover:shadow-md transition-all duration-300"
                >
                  {/* Question */}
                  <div className="flex items-start gap-4 mb-4">
                    <div className="flex-shrink-0">
                      <div className={`w-10 h-10 rounded-full ${config.bg} ${config.color} flex items-center justify-center`}>
                        <StatusIcon className="w-5 h-5" />
                      </div>
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className={`text-xs font-medium px-2 py-1 rounded ${config.bg} ${config.color}`}>
                          {config.label}
                        </span>
                        <span className="text-xs text-muted-foreground">{qa.category}</span>
                      </div>
                      <h3 className="text-xl font-semibold text-foreground mb-2">
                        {qa.question}
                      </h3>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <span>{qa.author.name}</span>
                        <span>•</span>
                        <span>{qa.views} views</span>
                      </div>
                    </div>
                  </div>

                  {/* Answer */}
                  {qa.answer && (
                    <div className="ml-14 pl-4 border-l-2 border-primary/30">
                      <p className="text-muted-foreground mb-3">
                        {qa.answer}
                      </p>
                    </div>
                  )}

                  {/* Tags */}
                  <div className="ml-14 flex flex-wrap gap-2 mb-3">
                    {qa.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-1 text-xs bg-primary/10 text-primary rounded-md"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>

                  {/* Actions */}
                  <div className="ml-14 flex items-center gap-4">
                    <button className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors">
                      <ThumbsUp className="w-4 h-4" />
                      <span>参考になった ({qa.helpful})</span>
                    </button>
                    {!qa.answer && (
                      <button className="text-sm text-primary hover:text-primary/80 transition-colors">
                        回答する
                      </button>
                    )}
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      <Footer />
    </main>
  )
}
