import { notFound } from "next/navigation"
import { MapPin, Phone, Mail, Globe, Star, Clock, ThumbsUp } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { getPartnerById } from "@/lib/partners"
import { PartnerFavoriteButton } from "@/components/partners/partner-favorite-button"
import { ReviewHelpfulButton } from "@/components/reviews/review-helpful-button"
import { prisma } from "@/lib/prisma"

export default async function PartnerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const partner = await getPartnerById(id)
  const reviews = await prisma.review.findMany({
    where: { targetType: "Partner", targetId: id },
    orderBy: { createdAt: "desc" },
    include: { author: true },
  })

  if (!partner) {
    notFound()
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('ja-JP', {
      style: 'currency',
      currency: 'JPY',
    }).format(price)
  }

  const location = partner.location as { lat: number; lng: number }
  const contact = partner.contact as { phone?: string; email?: string; website?: string }
  const facilities = partner.facilities as string[]
  const pricing = partner.pricing as { type: string; price: number }[]
  const openingHours = partner.openingHours as Record<string, string> | null
  const images = partner.images as string[]
  const reviewCount = reviews.length
  const averageRating = reviewCount
    ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviewCount
    : 0
  const helpfulCount = reviews.reduce((sum, review) => sum + review.helpful, 0)

  const getMapSrc = () => {
    const delta = 0.02
    const left = location.lng - delta
    const right = location.lng + delta
    const top = location.lat + delta
    const bottom = location.lat - delta
    return `https://www.openstreetmap.org/export/embed.html?bbox=${left}%2C${bottom}%2C${right}%2C${top}&layer=mapnik&marker=${location.lat}%2C${location.lng}`
  }

  return (
    <main className="min-h-screen">
      
      <div className="pt-24 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Breadcrumb */}
          <nav className="mb-6 text-sm text-muted-foreground">
            <ol className="flex items-center gap-2">
              <li><a href="/partners" className="hover:text-primary">協力店</a></li>
              <li>/</li>
              <li className="text-foreground">{partner.name}</li>
            </ol>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2">
              {/* Hero Image */}
              <div className="relative h-96 bg-muted rounded-xl overflow-hidden mb-6">
                {images[0] ? (
                  <img
                    src={images[0]}
                    alt={partner.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
                    <MapPin className="w-24 h-24" />
                  </div>
                )}
              </div>

              {/* Header */}
              <div className="mb-6">
                <div className="flex items-center gap-3 mb-3">
                  <span className="px-3 py-1 bg-primary/10 text-primary text-sm font-medium rounded-lg">
                    {partner.type}
                  </span>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-5 h-5 ${
                          i < Math.floor(averageRating)
                            ? 'fill-yellow-400 text-yellow-400'
                            : 'text-muted'
                        }`}
                      />
                    ))}
                    <span className="ml-2 text-sm text-muted-foreground">
                      {reviewCount > 0 ? averageRating.toFixed(1) : '-'} ({reviewCount}件のレビュー)
                    </span>
                    </div>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <ThumbsUp className="w-4 h-4" />
                      <span>参考になった {helpfulCount}</span>
                    </div>
                  </div>
                </div>
                <h1 className="text-4xl font-bold text-foreground mb-4">
                  {partner.name}
                </h1>
                <p className="text-muted-foreground text-lg">
                  {partner.description}
                </p>
                <div className="mt-4">
                  <PartnerFavoriteButton partnerId={partner.id} />
                </div>
                <div className="mt-3">
                  <Button asChild variant="outline">
                    <Link href={`/portal/reviews/new?targetType=Partner&targetId=${partner.id}`}>
                      レビューを書く
                    </Link>
                  </Button>
                </div>
              </div>

              {/* Location */}
              <div className="bg-card rounded-xl p-6 border border-border mb-6">
                <h3 className="font-semibold text-foreground mb-4">アクセス</h3>
                <div className="flex items-start gap-3 mb-4">
                  <MapPin className="w-5 h-5 text-primary mt-0.5" />
                  <div>
                    <p className="font-medium mb-1">{partner.address}</p>
                    <p className="text-sm text-muted-foreground">
                      緯度: {location.lat}, 経度: {location.lng}
                    </p>
                  </div>
                </div>
                <div className="h-56 bg-muted rounded-lg overflow-hidden">
                  <iframe
                    title={`${partner.name} map`}
                    src={getMapSrc()}
                    className="h-full w-full"
                  />
                </div>
              </div>

              {/* Facilities */}
              <div className="bg-card rounded-xl p-6 border border-border mb-6">
                <h3 className="font-semibold text-foreground mb-4">設備・サービス</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {facilities.map((facility) => (
                    <div key={facility} className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-primary" />
                      <span>{facility}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Pricing */}
              <div className="bg-card rounded-xl p-6 border border-border">
                <h3 className="font-semibold text-foreground mb-4">料金</h3>
                <div className="space-y-3">
                  {pricing.map((price, i) => (
                    <div key={i} className="flex items-center justify-between py-3 border-b border-border last:border-0">
                      <span className="text-muted-foreground">{price.type}</span>
                      <span className="font-medium text-foreground">{formatPrice(price.price)}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-card rounded-xl p-6 border border-border mt-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-foreground">レビュー</h3>
                  <Button asChild variant="outline">
                    <Link href={`/portal/reviews/new?targetType=Partner&targetId=${partner.id}`}>
                      レビューを書く
                    </Link>
                  </Button>
                </div>
                {reviews.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-border p-4 text-center text-sm text-muted-foreground">
                    まだレビューがありません。
                  </div>
                ) : (
                  <div className="space-y-4">
                    {reviews.map((review) => {
                      const createdDate = new Date(review.createdAt).toLocaleDateString("ja-JP")
                      const authorName = `${review.author.lastName}${review.author.firstName}`
                      return (
                        <div key={review.id} className="rounded-lg border border-border p-4">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p className="text-sm font-semibold text-foreground">{review.title}</p>
                              <p className="text-xs text-muted-foreground">
                                {authorName} ・ {createdDate}
                              </p>
                            </div>
                            <div className="flex items-center gap-1 text-sm text-muted-foreground">
                              {Array.from({ length: 5 }).map((_, i) => (
                                <Star
                                  key={i}
                                  className={`w-4 h-4 ${
                                    i < review.rating ? "fill-yellow-400 text-yellow-400" : "text-muted"
                                  }`}
                                />
                              ))}
                            </div>
                          </div>
                          <p className="mt-3 text-sm text-muted-foreground">{review.content}</p>
                          <div className="mt-3">
                            <ReviewHelpfulButton reviewId={review.id} initialHelpful={review.helpful} />
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-1">
              {/* Contact Card */}
              <div className="bg-card rounded-xl p-6 border border-border mb-6">
                <h3 className="font-semibold text-foreground mb-4">お問い合わせ</h3>
                <div className="space-y-4 mb-6">
                  {contact.phone && (
                    <div className="flex items-start gap-3">
                      <Phone className="w-5 h-5 text-primary mt-0.5" />
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">電話</p>
                        <a href={`tel:${contact.phone}`} className="font-medium hover:text-primary transition-colors">
                          {contact.phone}
                        </a>
                      </div>
                    </div>
                  )}
                  {contact.email && (
                    <div className="flex items-start gap-3">
                      <Mail className="w-5 h-5 text-primary mt-0.5" />
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">メール</p>
                        <a href={`mailto:${contact.email}`} className="font-medium hover:text-primary transition-colors break-all">
                          {contact.email}
                        </a>
                      </div>
                    </div>
                  )}
                  {contact.website && (
                    <div className="flex items-start gap-3">
                      <Globe className="w-5 h-5 text-primary mt-0.5" />
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">ウェブサイト</p>
                        <a
                          href={contact.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-medium hover:text-primary transition-colors break-all"
                        >
                          公式サイト →
                        </a>
                      </div>
                    </div>
                  )}
                </div>

                <Button asChild className="w-full bg-primary hover:bg-primary/90">
                  <Link href="/contact">予約する</Link>
                </Button>
              </div>

              {/* Opening Hours */}
              {openingHours && (
                <div className="bg-card rounded-xl p-6 border border-border">
                  <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                    <Clock className="w-5 h-5 text-primary" />
                    営業時間
                  </h3>
                  <div className="space-y-2 text-sm">
                    {Object.entries(openingHours).map(([day, hours]) => {
                      const dayNames: { [key: string]: string } = {
                        monday: '月曜日',
                        tuesday: '火曜日',
                        wednesday: '水曜日',
                        thursday: '木曜日',
                        friday: '金曜日',
                        saturday: '土曜日',
                        sunday: '日曜日',
                      }
                      return (
                        <div key={day} className="flex items-center justify-between">
                          <span className="text-muted-foreground">{dayNames[day]}</span>
                          <span className="font-medium">{hours}</span>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

    </main>
  )
}
