import { mockVehicles } from "@/lib/mock-data"
import { notFound } from "next/navigation"
import { Car, Users, Gauge, Weight, Ruler, Calendar, Check } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export default async function VehicleDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const vehicle = mockVehicles.find((v) => v.id === id)

  if (!vehicle) {
    notFound()
  }

  const formatPrice = (price: number) =>  {
    return new Intl.NumberFormat('ja-JP', {
      style: 'currency',
      currency: 'JPY',
    }).format(price)
  }

  return (
    <main className="min-h-screen">
      
      <div className="pt-24 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Breadcrumb */}
          <nav className="mb-6 text-sm text-muted-foreground">
            <ol className="flex items-center gap-2">
              <li><a href="/vehicles" className="hover:text-primary">車両一覧</a></li>
              <li>/</li>
              <li className="text-foreground">{vehicle.name}</li>
            </ol>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Images */}
            <div>
              <div className="relative h-96 bg-muted rounded-xl overflow-hidden mb-4">
                <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
                  <Car className="w-24 h-24" />
                </div>
                {vehicle.status !== 'Available' && (
                  <div className="absolute top-4 right-4 px-4 py-2 bg-orange-500 text-white rounded-lg font-medium">
                    {vehicle.status === 'Sold' ? '売約済み' : '予約中'}
                  </div>
                )}
              </div>
              
              <div className="grid grid-cols-3 gap-4">
                {vehicle.images.slice(1).map((img, i) => (
                  <div key={i} className="relative h-24 bg-muted rounded-lg overflow-hidden">
                    <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
                      <Car className="w-8 h-8" />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Info */}
            <div>
              <div className="mb-6">
                <span className="inline-block px-3 py-1 bg-primary/10 text-primary text-sm font-medium rounded-lg mb-3">
                  {vehicle.type}
                </span>
                <h1 className="text-4xl font-bold text-foreground mb-4">
                  {vehicle.name}
                </h1>
                <p className="text-3xl font-bold text-primary mb-4">
                  {formatPrice(vehicle.price)}
                </p>
                <p className="text-muted-foreground">
                  {vehicle.description}
                </p>
              </div>

              {/* Specs */}
              <div className="bg-muted/50 rounded-xl p-6 mb-6">
                <h3 className="font-semibold text-foreground mb-4">基本スペック</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center gap-3">
                    <Ruler className="w-5 h-5 text-primary" />
                    <div>
                      <p className="text-xs text-muted-foreground">全長</p>
                      <p className="font-medium">{vehicle.specs.length}cm</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Ruler className="w-5 h-5 text-primary" />
                    <div>
                      <p className="text-xs text-muted-foreground">全幅</p>
                      <p className="font-medium">{vehicle.specs.width}cm</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Gauge className="w-5 h-5 text-primary" />
                    <div>
                      <p className="text-xs text-muted-foreground">全高</p>
                      <p className="font-medium">{vehicle.specs.height}cm</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Weight className="w-5 h-5 text-primary" />
                    <div>
                      <p className="text-xs text-muted-foreground">車両重量</p>
                      <p className="font-medium">{vehicle.specs.weight}kg</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Users className="w-5 h-5 text-primary" />
                    <div>
                      <p className="text-xs text-muted-foreground">乗車定員</p>
                      <p className="font-medium">{vehicle.specs.capacity}名</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Users className="w-5 h-5 text-primary" />
                    <div>
                      <p className="text-xs text-muted-foreground">就寝定員</p>
                      <p className="font-medium">{vehicle.specs.sleepCapacity}名</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Features */}
              <div className="mb-6">
                <h3 className="font-semibold text-foreground mb-3">装備</h3>
                <div className="grid grid-cols-2 gap-2">
                  {vehicle.features.map((feature) => (
                    <div key={feature} className="flex items-center gap-2 text-sm">
                      <Check className="w-4 h-4 text-primary" />
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* CTA */}
              <div className="flex flex-col sm:flex-row gap-4">
                {vehicle.status === 'Available' ? (
                  <Button asChild size="lg" className="flex-1 bg-primary hover:bg-primary/90">
                    <Link href="/contact">お問い合わせ</Link>
                  </Button>
                ) : (
                  <Button size="lg" className="flex-1" disabled>
                    売約済み
                  </Button>
                )}
                <Button asChild size="lg" variant="outline" className="flex-1">
                  <Link href="/contact">見積もり依頼</Link>
                </Button>
              </div>

              {/* Meta */}
              <div className="mt-6 pt-6 border-t border-border">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground mb-1">メーカー</p>
                    <p className="font-medium">{vehicle.manufacturer}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground mb-1">年式</p>
                    <p className="font-medium">{vehicle.year}年</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

    </main>
  )
}
