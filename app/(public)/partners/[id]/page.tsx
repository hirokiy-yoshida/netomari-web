import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { mockPartners } from "@/lib/mock-data"
import { notFound } from "next/navigation"
import { MapPin, Phone, Mail, Globe, Star, Clock, DollarSign } from "lucide-react"
import { Button } from "@/components/ui/button"

export default async function PartnerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const partner = mockPartners.find((p) => p.id === id)

  if (!partner) {
    notFound()
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('ja-JP', {
      style: 'currency',
      currency: 'JPY',
    }).format(price)
  }

  return (
    <main className="min-h-screen">
      <Header />
      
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
                <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
                  <MapPin className="w-24 h-24" />
                </div>
              </div>

              {/* Header */}
              <div className="mb-6">
                <div className="flex items-center gap-3 mb-3">
                  <span className="px-3 py-1 bg-primary/10 text-primary text-sm font-medium rounded-lg">
                    {partner.type}
                  </span>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-5 h-5 ${
                          i < Math.floor(partner.rating)
                            ? 'fill-yellow-400 text-yellow-400'
                            : 'text-muted'
                        }`}
                      />
                    ))}
                    <span className="ml-2 text-sm text-muted-foreground">
                      {partner.rating} ({partner.reviewCount}件のレビュー)
                    </span>
                  </div>
                </div>
                <h1 className="text-4xl font-bold text-foreground mb-4">
                  {partner.name}
                </h1>
                <p className="text-muted-foreground text-lg">
                  {partner.description}
                </p>
              </div>

              {/* Location */}
              <div className="bg-card rounded-xl p-6 border border-border mb-6">
                <h3 className="font-semibold text-foreground mb-4">アクセス</h3>
                <div className="flex items-start gap-3 mb-4">
                  <MapPin className="w-5 h-5 text-primary mt-0.5" />
                  <div>
                    <p className="font-medium mb-1">{partner.address}</p>
                    <p className="text-sm text-muted-foreground">
                      緯度: {partner.location.lat}, 経度: {partner.location.lng}
                    </p>
                  </div>
                </div>
                <div className="h-48 bg-muted rounded-lg flex items-center justify-center text-muted-foreground">
                  <MapPin className="w-12 h-12" />
                </div>
              </div>

              {/* Facilities */}
              <div className="bg-card rounded-xl p-6 border border-border mb-6">
                <h3 className="font-semibold text-foreground mb-4">設備・サービス</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {partner.facilities.map((facility) => (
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
                  {partner.pricing.map((price, i) => (
                    <div key={i} className="flex items-center justify-between py-3 border-b border-border last:border-0">
                      <span className="text-muted-foreground">{price.type}</span>
                      <span className="font-medium text-foreground">{formatPrice(price.price)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-1">
              {/* Contact Card */}
              <div className="sticky top-24 bg-card rounded-xl p-6 border border-border mb-6">
                <h3 className="font-semibold text-foreground mb-4">お問い合わせ</h3>
                <div className="space-y-4 mb-6">
                  {partner.contact.phone && (
                    <div className="flex items-start gap-3">
                      <Phone className="w-5 h-5 text-primary mt-0.5" />
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">電話</p>
                        <a href={`tel:${partner.contact.phone}`} className="font-medium hover:text-primary transition-colors">
                          {partner.contact.phone}
                        </a>
                      </div>
                    </div>
                  )}
                  {partner.contact.email && (
                    <div className="flex items-start gap-3">
                      <Mail className="w-5 h-5 text-primary mt-0.5" />
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">メール</p>
                        <a href={`mailto:${partner.contact.email}`} className="font-medium hover:text-primary transition-colors break-all">
                          {partner.contact.email}
                        </a>
                      </div>
                    </div>
                  )}
                  {partner.contact.website && (
                    <div className="flex items-start gap-3">
                      <Globe className="w-5 h-5 text-primary mt-0.5" />
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">ウェブサイト</p>
                        <a
                          href={partner.contact.website}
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

                <Button className="w-full bg-primary hover:bg-primary/90">
                  予約する
                </Button>
              </div>

              {/* Opening Hours */}
              {partner.openingHours && (
                <div className="bg-card rounded-xl p-6 border border-border">
                  <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                    <Clock className="w-5 h-5 text-primary" />
                    営業時間
                  </h3>
                  <div className="space-y-2 text-sm">
                    {Object.entries(partner.openingHours).map(([day, hours]) => {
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

      <Footer />
    </main>
  )
}
