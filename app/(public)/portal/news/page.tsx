import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { mockNews } from "@/lib/mock-data"
import { Calendar, Tag as TagIcon } from "lucide-react"

export default function NewsPage() {
  return (
    <main className="min-h-screen">
      <Header />
      
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary/10 via-background to-primary/5 pt-24 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="text-4xl sm:text-5xl font-bold text-foreground mb-4">
              お知らせ
            </h1>
            <p className="text-lg text-muted-foreground">
              Netomariからの最新情報とアップデート
            </p>
          </div>
        </div>
      </section>

      {/* News List */}
      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="space-y-6">
            {mockNews.map((newsItem) => {
              const publishedDate = new Date(newsItem.publishedAt).toLocaleDateString('ja-JP', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })

              const categoryColors = {
                Update: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
                Event: 'bg-green-500/10 text-green-500 border-green-500/20',
                Maintenance: 'bg-orange-500/10 text-orange-500 border-orange-500/20',
                Campaign: 'bg-purple-500/10 text-purple-500 border-purple-500/20',
              }

              return (
                <article
                  key={newsItem.id}
                  className="bg-card rounded-xl p-6 border border-border hover:border-primary/30 hover:shadow-md transition-all duration-300"
                >
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0">
                      <div className={`px-3 py-1.5 rounded-lg border ${categoryColors[newsItem.category]}`}>
                        <span className="text-sm font-medium">{newsItem.category}</span>
                      </div>
                    </div>

                    <div className="flex-1">
                      <h2 className="text-2xl font-semibold text-foreground mb-2">
                        {newsItem.title}
                      </h2>
                      
                      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
                        <Calendar className="w-4 h-4" />
                        <span>{publishedDate}</span>
                      </div>

                      <p className="text-muted-foreground mb-4">
                        {newsItem.excerpt}
                      </p>

                      <button className="text-primary hover:text-primary/80 text-sm font-medium transition-colors">
                        続きを読む →
                      </button>
                    </div>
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
