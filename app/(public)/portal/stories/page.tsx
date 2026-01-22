import Link from "next/link"
import { Eye, Heart, MapPin, Calendar } from "lucide-react"
import { Button } from "@/components/ui/button"
import { prisma } from "@/lib/prisma"

type StoriesPageProps = {
  searchParams?: Promise<{
    page?: string
  }>
}

export default async function StoriesPage({ searchParams }: StoriesPageProps) {
  const resolvedParams = searchParams ? await searchParams : undefined
  const currentPage = Math.max(1, Number(resolvedParams?.page ?? "1") || 1)
  const pageSize = 12
  const skip = (currentPage - 1) * pageSize

  const [totalCount, stories] = await Promise.all([
    prisma.story.count({ where: { status: "Published" } }),
    prisma.story.findMany({
      where: { status: "Published" },
      orderBy: { publishedAt: "desc" },
      include: { author: true },
      skip,
      take: pageSize,
    }),
  ])
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize))
  return (
    <main className="min-h-screen">
      
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary/10 via-background to-primary/5 pt-24 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="text-4xl sm:text-5xl font-bold text-foreground mb-4">
              旅の体験記
            </h1>
            <p className="text-lg text-muted-foreground">
              ユーザーが投稿した旅の記録を読んで、次の旅のインスピレーションを得よう
            </p>
          </div>
        </div>
      </section>

      {/* Stories Grid */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-foreground">最新の体験記</h2>
            <Button asChild className="bg-primary hover:bg-primary/90">
              <Link href="/portal/stories/new">体験記を投稿する</Link>
            </Button>
          </div>

          {stories.length === 0 ? (
            <div className="rounded-xl border border-border bg-card px-6 py-10 text-center text-muted-foreground">
              まだ投稿はありません。
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {stories.map((story) => (
                <Link
                  key={story.id}
                  href={`/portal/stories/${story.id}`}
                  className="group"
                >
                  <article className="bg-card rounded-xl overflow-hidden border border-border hover:border-primary/30 hover:shadow-lg transition-all duration-300">
                    {/* Cover Image */}
                    <div className="relative h-48 bg-muted overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent z-10" />
                      <div className="absolute bottom-4 left-4 z-20">
                        {story.location && (
                          <div className="flex items-center gap-1.5 text-white text-sm">
                            <MapPin className="w-4 h-4" />
                            <span>{story.location}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Content */}
                    <div className="p-6">
                      <h3 className="text-xl font-semibold text-foreground mb-2 group-hover:text-primary transition-colors line-clamp-2">
                        {story.title}
                      </h3>
                      <p className="text-muted-foreground text-sm mb-4 line-clamp-3">
                        {story.excerpt}
                      </p>

                      {/* Tags */}
                      <div className="flex flex-wrap gap-2 mb-4">
                        {(Array.isArray(story.tags) ? story.tags : []).slice(0, 3).map((tag) => (
                          <span
                            key={tag}
                            className="px-2 py-1 text-xs bg-primary/10 text-primary rounded-md"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>

                      {/* Author & Stats */}
                      <div className="flex items-center justify-between pt-4 border-t border-border">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-sm font-medium text-primary">
                            {story.author.lastName.charAt(0)}
                          </div>
                          <span className="text-sm text-muted-foreground">
                            {story.author.lastName}{story.author.firstName}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 text-sm text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Heart className="w-4 h-4" />
                            <span>{story.likes}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Eye className="w-4 h-4" />
                            <span>{story.views}</span>
                          </div>
                        <div className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          <span>
                            {new Date(story.updatedAt ?? story.publishedAt ?? story.createdAt).toLocaleDateString('ja-JP')}
                          </span>
                        </div>
                        </div>
                      </div>
                    </div>
                  </article>
                </Link>
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
              {Array.from({ length: totalPages }, (_, index) => {
                const page = index + 1
                const isActive = page === currentPage
                return (
                  <Link
                    key={page}
                    href={`/portal/stories?page=${page}`}
                    className={`min-w-[36px] rounded-md border px-3 py-2 text-center text-sm transition-colors ${
                      isActive
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-background text-foreground hover:border-primary/40"
                    }`}
                  >
                    {page}
                  </Link>
                )
              })}
            </div>
          )}
        </div>
      </section>

    </main>
  )
}
