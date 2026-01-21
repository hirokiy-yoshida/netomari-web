import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { mockGear } from "@/lib/mock-data"
import Link from "next/link"
import { Star, Package } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function GearPage() {
  return (
    <main className="min-h-screen">
      <Header />
      
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary/10 via-background to-primary/5 pt-24 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="text-4xl sm:text-5xl font-bold text-foreground mb-4">
              ギア・用品
            </h1>
            <p className="text-lg text-muted-foreground">
              車中泊をもっと快適に。厳選されたキャンピングカー用品
            </p>
          </div>
        </div>
      </section>

      {/* Gear Grid */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-foreground">
              商品一覧 <span className="text-muted-foreground">({mockGear.length}件)</span>
            </h2>
            <select className="px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary">
              <option>人気順</option>
              <option>価格が安い順</option>
              <option>価格が高い順</option>
              <option>評価が高い順</option>
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {mockGear.map((item) => {
              const formatPrice = (price: number) => {
                return new Intl.NumberFormat('ja-JP', {
                  style: 'currency',
                  currency: 'JPY',
                }).format(price)
              }

              return (
                <Link
                  key={item.id}
                  href={`/gear/${item.id}`}
                  className="group"
                >
                  <article className="bg-card rounded-xl overflow-hidden border border-border hover:border-primary/30 hover:shadow-lg transition-all duration-300">
                    {/* Image */}
                    <div className="relative h-48 bg-muted">
                      <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
                        <Package className="w-16 h-16" />
                      </div>
                      {!item.inStock && (
                        <div className="absolute top-3 right-3 px-3 py-1 bg-red-500 text-white text-xs font-medium rounded">
                          在庫なし
                        </div>
                      )}
                    </div>

                    {/* Content */}
                    <div className="p-4">
                      <div className="mb-2">
                        <span className="text-xs text-muted-foreground">{item.category}</span>
                        <h3 className="text-lg font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-2 mt-1">
                          {item.name}
                        </h3>
                      </div>

                      <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                        {item.description}
                      </p>

                      {/* Rating */}
                      <div className="flex items-center gap-2 mb-3">
                        <div className="flex items-center gap-1">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={`w-4 h-4 ${
                                i < Math.floor(item.rating)
                                  ? 'fill-yellow-400 text-yellow-400'
                                  : 'text-muted'
                              }`}
                            />
                          ))}
                        </div>
                        <span className="text-xs text-muted-foreground">
                          ({item.reviewCount})
                        </span>
                      </div>

                      {/* Price */}
                      <div className="flex items-end justify-between pt-3 border-t border-border">
                        <div>
                          <p className="text-xs text-muted-foreground mb-1">{item.brand}</p>
                          <p className="text-xl font-bold text-primary">
                            {formatPrice(item.price)}
                          </p>
                        </div>
                        {item.inStock && (
                          <Button size="sm" variant="outline" className="text-xs">
                            詳細
                          </Button>
                        )}
                      </div>
                    </div>
                  </article>
                </Link>
              )
            })}
          </div>
        </div>
      </section>

      <Footer />
    </main>
  )
}
