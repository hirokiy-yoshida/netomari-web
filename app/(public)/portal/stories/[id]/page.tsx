import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { mockStories } from "@/lib/mock-data"
import { notFound } from "next/navigation"
import { Eye, Heart, MapPin, Calendar, Tag } from "lucide-react"
import { Button } from "@/components/ui/button"

export default async function StoryDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const story = mockStories.find((s) => s.id === id)

  if (!story) {
    notFound()
  }

  const publishedDate = new Date(story.publishedAt || story.createdAt).toLocaleDateString('ja-JP', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })

  return (
    <main className="min-h-screen">
      <Header />
      
      <article className="pt-24 pb-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <header className="mb-8">
            <h1 className="text-4xl sm:text-5xl font-bold text-foreground mb-4">
              {story.title}
            </h1>
            
            <div className="flex flex-wrap items-center gap-6 text-muted-foreground mb-6">
              {story.location && (
                <div className="flex items-center gap-2">
                  <MapPin className="w-5 h-5" />
                  <span>{story.location}</span>
                </div>
              )}
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                <span>{publishedDate}</span>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1.5">
                  <Heart className="w-5 h-5" />
                  <span>{story.likes}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Eye className="w-5 h-5" />
                  <span>{story.views}</span>
                </div>
              </div>
            </div>

            {/* Author */}
            <div className="flex items-center gap-3 pb-6 border-b border-border">
              <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center text-lg font-medium text-primary">
                {story.author.name.charAt(0)}
              </div>
              <div>
                <p className="font-medium text-foreground">{story.author.name}</p>
                <p className="text-sm text-muted-foreground">投稿者</p>
              </div>
            </div>
          </header>

          {/* Cover Image */}
          <div className="relative h-96 bg-muted rounded-xl overflow-hidden mb-8">
            <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
              <MapPin className="w-16 h-16" />
            </div>
          </div>

          {/* Content */}
          <div className="prose prose-lg max-w-none mb-8">
            <div dangerouslySetInnerHTML={{ __html: story.content }} />
          </div>

          {/* Tags */}
          <div className="flex flex-wrap gap-2 mb-8 pb-8 border-b border-border">
            {story.tags.map((tag) => (
              <button
                key={tag}
                className="flex items-center gap-1.5 px-3 py-1.5 text-sm bg-primary/10 text-primary rounded-lg hover:bg-primary/20 transition-colors"
              >
                <Tag className="w-4 h-4" />
                {tag}
              </button>
            ))}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-4">
            <Button size="lg" variant="outline" className="gap-2">
              <Heart className="w-5 h-5" />
              いいね
            </Button>
            <Button size="lg" variant="ghost">
              シェア
            </Button>
          </div>
        </div>
      </article>

      <Footer />
    </main>
  )
}
