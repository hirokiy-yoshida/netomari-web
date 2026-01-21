import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { mockEvents } from "@/lib/mock-data"
import Link from "next/link"
import { Calendar, MapPin, Users, Tag } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function EventsPage() {
  return (
    <main className="min-h-screen">
      <Header />
      
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary/10 via-background to-primary/5 pt-24 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="text-4xl sm:text-5xl font-bold text-foreground mb-4">
              イベント
            </h1>
            <p className="text-lg text-muted-foreground">
              キャンピングカーユーザー向けのミートアップやイベント情報
            </p>
          </div>
        </div>
      </section>

      {/* Events List */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-foreground">開催予定のイベント</h2>
          </div>

          <div className="space-y-6">
            {mockEvents.map((event) => {
              const startDate = new Date(event.startDate).toLocaleDateString('ja-JP', {
                month: 'long',
                day: 'numeric'
              })
              const progress = (event.registered / event.capacity) * 100

              return (
                <article
                  key={event.id}
                  className="bg-card rounded-xl overflow-hidden border border-border hover:border-primary/30 hover:shadow-md transition-all duration-300"
                >
                  <div className="flex flex-col md:flex-row">
                    {/* Event Date */}
                    <div className="md:w-32 bg-primary/10 flex flex-col items-center justify-center p-6">
                      <Calendar className="w-8 h-8 text-primary mb-2" />
                      <p className="text-2xl font-bold text-primary">{startDate.split('月')[1]}</p>
                      <p className="text-sm text-muted-foreground">{startDate.split('月')[0]}月</p>
                    </div>

                    {/* Event Info */}
                    <div className="flex-1 p-6">
                      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-4">
                        <div className="flex-1">
                          <h3 className="text-2xl font-semibold text-foreground mb-2">
                            {event.title}
                          </h3>
                          <p className="text-muted-foreground mb-4">
                            {event.description}
                          </p>

                          <div className="flex flex-wrap gap-4 text-sm text-muted-foreground mb-4">
                            <div className="flex items-center gap-2">
                              <MapPin className="w-4 h-4" />
                              <span>{event.location}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Users className="w-4 h-4" />
                              <span>{event.registered}/{event.capacity}人参加</span>
                            </div>
                          </div>

                          {/* Tags */}
                          <div className="flex flex-wrap gap-2">
                            {event.tags.map((tag) => (
                              <span
                                key={tag}
                                className="px-2 py-1 text-xs bg-primary/10 text-primary rounded-md"
                              >
                                #{tag}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* CTA */}
                        <div className="flex flex-col gap-2">
                          <Button className="bg-primary hover:bg-primary/90 w-full md:w-auto">
                            参加申し込み
                          </Button>
                          <Button variant="outline" className="w-full md:w-auto">
                            詳細を見る
                          </Button>
                        </div>
                      </div>

                      {/* Progress Bar */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">参加状況</span>
                          <span className="font-medium text-primary">{Math.round(progress)}%</span>
                        </div>
                        <div className="h-2 bg-muted rounded-full overflow-hidden">
                          <div
                            className="h-full bg-primary rounded-full transition-all duration-500"
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                      </div>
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
