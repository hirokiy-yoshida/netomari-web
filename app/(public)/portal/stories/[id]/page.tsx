import { notFound } from "next/navigation"
import { MapPin, Calendar, Tag } from "lucide-react"
import { StoryEngagement } from "@/components/community/story-engagement"
import { StoryQa } from "@/components/community/story-qa"
import { prisma } from "@/lib/prisma"

export default async function StoryDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const story = await prisma.story.findFirst({
    where: { id, status: 'Published' },
    include: { author: true },
  })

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
      
      <article className="pt-24 pb-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-6">
            <a
              href="/portal/stories"
              className="text-sm font-medium text-primary hover:underline"
            >
              ← コミュニティに戻る
            </a>
          </div>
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
            </div>

            {/* Author */}
            <div className="flex items-center gap-3 pb-6 border-b border-border">
              <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center text-lg font-medium text-primary">
                {story.author.lastName.charAt(0)}
              </div>
              <div>
                <p className="font-medium text-foreground">{story.author.lastName}{story.author.firstName}</p>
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
            {(Array.isArray(story.tags) ? story.tags : []).map((tag) => (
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
          <StoryEngagement
            storyId={story.id}
            initialLikes={story.likes}
            initialViews={story.views}
          />

          <StoryQa storyId={story.id} storyAuthorId={story.author.id} />
        </div>
      </article>

    </main>
  )
}
