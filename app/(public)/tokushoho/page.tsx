export default function TokushohoPage() {
  return (
    <main className="min-h-screen">
      {/* Hero */}
      <section className="bg-gradient-to-br from-primary/10 via-background to-primary/5 pt-24 pb-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl sm:text-5xl font-bold text-foreground mb-4">
            特定商取引法に基づく表記
          </h1>
          <p className="text-muted-foreground">
            本ページは、特定商取引法に基づき必要事項を表示しています。
          </p>
          <p className="text-xs text-muted-foreground mt-4">最終更新日: 2026-01-21</p>
        </div>
      </section>

      {/* Content */}
      <section className="py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="rounded-2xl border border-border bg-card p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <h2 className="text-lg font-semibold text-foreground">販売事業者</h2>
              <span className="text-muted-foreground">Netomari運営事務局</span>
            </div>
            <div className="border-t border-border pt-4 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <span className="text-muted-foreground">運営責任者</span>
                <span className="text-foreground">代表 山田太郎</span>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <span className="text-muted-foreground">所在地</span>
                <span className="text-foreground">秋田県秋田市中通1-2-3</span>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <span className="text-muted-foreground">電話番号</span>
                <span className="text-foreground">018-000-0000</span>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <span className="text-muted-foreground">メールアドレス</span>
                <span className="text-foreground">support@netomari.jp</span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-6 space-y-4">
            <h2 className="text-lg font-semibold text-foreground">販売価格</h2>
            <p className="text-muted-foreground">
              各サービス・商品ページに表示されます（表示価格は税込です）。
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-card p-6 space-y-4">
            <h2 className="text-lg font-semibold text-foreground">商品代金以外の必要料金</h2>
            <p className="text-muted-foreground">
              銀行振込手数料、通信料などはお客様のご負担となります。
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-card p-6 space-y-4">
            <h2 className="text-lg font-semibold text-foreground">支払方法・支払時期</h2>
            <p className="text-muted-foreground">
              クレジットカード、銀行振込等。詳細は決済画面にてご案内します。
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-card p-6 space-y-4">
            <h2 className="text-lg font-semibold text-foreground">引渡し時期</h2>
            <p className="text-muted-foreground">
              予約確定後、利用開始日にサービス提供します。
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-card p-6 space-y-4">
            <h2 className="text-lg font-semibold text-foreground">キャンセル・返品</h2>
            <p className="text-muted-foreground">
              予約のキャンセル規定は各サービスの詳細ページに定めるとおりとします。
            </p>
          </div>
        </div>
      </section>
    </main>
  )
}
