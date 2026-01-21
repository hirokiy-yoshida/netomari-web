import { mockRentalVehicles } from "@/lib/mock-data"
import Link from "next/link"
import { Search, MapPin, Calendar, Users } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function RentalSearchPage() {
  return (
    <main className="min-h-screen">
      
      {/* Hero Section with Search */}
      <section className="bg-gradient-to-br from-primary/10 via-background to-primary/5 pt-24 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-8">
            <h1 className="text-4xl sm:text-5xl font-bold text-foreground mb-4">
              レンタル検索
            </h1>
            <p className="text-lg text-muted-foreground">
              豊富なキャンピングカーラインナップから、あなたにぴったりの1台を見つけよう
            </p>
          </div>

          {/* Search Form */}
          <div className="max-w-4xl mx-auto bg-card rounded-2xl p-6 border border-border shadow-lg">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  利用開始日
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <input
                    type="date"
                    className="w-full pl-10 pr-4 py-3 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  利用終了日
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <input
                    type="date"
                    className="w-full pl-10 pr-4 py-3 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <Button className="w-full sm:w-auto bg-primary hover:bg-primary/90 gap-2">
                <Search className="w-4 h-4" />
                検索
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Results */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-foreground">
              レンタル可能な車両 <span className="text-muted-foreground">({mockRentalVehicles.length}件)</span>
            </h2>
            <select className="px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary">
              <option>人気順</option>
              <option>料金が安い順</option>
              <option>料金が高い順</option>
            </select>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {mockRentalVehicles.map((rental) => {
              const { vehicle } = rental
              const formatPrice = (price: number) => {
                return new Intl.NumberFormat('ja-JP', {
                  style: 'currency',
                  currency: 'JPY',
                }).format(price)
              }

              return (
                <Link
                  key={rental.id}
                  href={`/rental/${rental.id}`}
                  className="group"
                >
                  <article className="bg-card rounded-xl overflow-hidden border border-border hover:border-primary/30 hover:shadow-lg transition-all duration-300">
                    <div className="flex flex-col sm:flex-row">
                      {/* Image */}
                      <div className="relative sm:w-48 h-48 bg-muted flex-shrink-0">
                        <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
                          <Search className="w-12 h-12" />
                        </div>
                      </div>

                      {/* Content */}
                      <div className="flex-1 p-6">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <span className="inline-block px-2 py-1 text-xs bg-primary/10 text-primary rounded mb-2">
                              {vehicle.type}
                            </span>
                            <h3 className="text-xl font-semibold text-foreground group-hover:text-primary transition-colors">
                              {vehicle.name}
                            </h3>
                          </div>
                          <div className="text-right">
                            <p className="text-2xl font-bold text-primary">
                              {formatPrice(rental.pricePerDay)}
                            </p>
                            <p className="text-xs text-muted-foreground">/日</p>
                          </div>
                        </div>

                        <p className="text-sm text-muted-foreground mb-4">
                          {vehicle.description}
                        </p>

                        <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                          <div className="flex items-center gap-1.5">
                            <MapPin className="w-4 h-4" />
                            <span>{rental.location}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Users className="w-4 h-4" />
                            <span>{vehicle.specs.capacity}人乗り</span>
                          </div>
                        </div>

                        <div className="mt-4 pt-4 border-t border-border">
                          <Button size="sm" className="w-full sm:w-auto bg-primary hover:bg-primary/90">
                            詳細を見る →
                          </Button>
                        </div>
                      </div>
                    </div>
                  </article>
                </Link>
              )
            })}
          </div>
        </div>
      </section>

    </main>
  )
}
