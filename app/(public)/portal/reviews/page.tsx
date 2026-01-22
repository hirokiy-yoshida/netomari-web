import Link from "next/link"
import { Star, Plus } from "lucide-react"
import { prisma } from "@/lib/prisma"
import { ReviewHelpfulButton } from "@/components/reviews/review-helpful-button"

export default async function ReviewsPage() {
  const reviews = await prisma.review.findMany({
    orderBy: { createdAt: "desc" },
    include: { author: true },
  })
  const partnerIds = reviews
    .filter((review) => review.targetType === "Partner")
    .map((review) => review.targetId)
  const partners = partnerIds.length
    ? await prisma.partner.findMany({
        where: { id: { in: partnerIds } },
        select: { id: true, name: true },
      })
    : []
  const partnerMap = new Map(partners.map((partner) => [partner.id, partner.name]))

  return (
    <main className="min-h-screen">
      
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary/10 via-background to-primary/5 pt-24 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="text-4xl sm:text-5xl font-bold text-foreground mb-4">
              レビュー
            </h1>
            <p className="text-lg text-muted-foreground">
              ユーザーからの車両・スポット・サービスのレビュー
            </p>
          </div>
        </div>
      </section>

      {/* Reviews List */}
      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-foreground">レビュー一覧</h2>
            <Link
              href="/portal/reviews/new"
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              <Plus className="h-4 w-4" />
              レビューを投稿
            </Link>
          </div>

          {reviews.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border p-6 text-center text-muted-foreground">
              まだレビューがありません。
            </div>
          ) : (
            <div className="space-y-6">
            {reviews.map((review) => {
              const createdDate = new Date(review.createdAt).toLocaleDateString('ja-JP', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })
              const authorName = `${review.author.lastName}${review.author.firstName}`

              return (
                <article
                  key={review.id}
                  className="bg-card rounded-xl p-6 border border-border hover:border-primary/30 hover:shadow-md transition-all duration-300"
                >
                  {/* Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-sm font-medium text-primary">
                        {authorName.charAt(0)}
                      </div>
                      <div>
                        <p className="font-medium text-foreground">{authorName}</p>
                        <p className="text-sm text-muted-foreground">{createdDate}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-5 h-5 ${
                            i < review.rating
                              ? 'fill-yellow-400 text-yellow-400'
                              : 'text-muted'
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Content */}
                  <h3 className="text-xl font-semibold text-foreground mb-2">
                    {review.title}
                  </h3>
                  {review.targetType === "Partner" && (
                    <div className="mb-3 text-sm text-muted-foreground">
                      スポット：
                      <Link
                        href={`/partners/${review.targetId}`}
                        className="ml-1 text-primary hover:underline"
                      >
                        {partnerMap.get(review.targetId) ?? "スポットを確認する"}
                      </Link>
                    </div>
                  )}
                  <p className="text-muted-foreground mb-4">
                    {review.content}
                  </p>

                  {/* Pros & Cons */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    {Array.isArray(review.pros) && review.pros.length > 0 && (
                      <div>
                        <h4 className="text-sm font-medium text-green-600 mb-2">👍 良かった点</h4>
                        <ul className="space-y-1">
                          {review.pros.map((pro, i) => (
                            <li key={i} className="text-sm text-muted-foreground">
                              • {pro}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {Array.isArray(review.cons) && review.cons.length > 0 && (
                      <div>
                        <h4 className="text-sm font-medium text-orange-600 mb-2">👎 改善点</h4>
                        <ul className="space-y-1">
                          {review.cons.map((con, i) => (
                            <li key={i} className="text-sm text-muted-foreground">
                              • {con}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  {/* Footer */}
                  <div className="flex items-center gap-4 pt-4 border-t border-border">
                    <ReviewHelpfulButton reviewId={review.id} initialHelpful={review.helpful} />
                  </div>
                </article>
              )
            })}
          </div>
          )}
        </div>
      </section>

    </main>
  )
}
