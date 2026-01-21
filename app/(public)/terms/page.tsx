export default function TermsPage() {
  return (
    <main className="min-h-screen">
      {/* Hero */}
      <section className="bg-gradient-to-br from-primary/10 via-background to-primary/5 pt-24 pb-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl sm:text-5xl font-bold text-foreground mb-4">
            利用規約
          </h1>
          <p className="text-muted-foreground">
            本規約は、Netomariのサービス利用に関する条件を定めるものです。
          </p>
          <p className="text-xs text-muted-foreground mt-4">最終更新日: 2026-01-21</p>
        </div>
      </section>

      {/* Content */}
      <section className="py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <section className="space-y-3">
            <h2 className="text-2xl font-bold text-foreground">1. 適用</h2>
            <p className="text-muted-foreground leading-relaxed">
              本規約は、Netomariが提供するサービス（以下「本サービス」）の利用に関する一切に適用されます。
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-2xl font-bold text-foreground">2. 会員登録</h2>
            <p className="text-muted-foreground leading-relaxed">
              会員は、当社の定める方法により登録を行い、当社が承認することで本サービスを利用できます。
              登録情報に虚偽がある場合、当社は利用停止等の措置を行うことがあります。
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-2xl font-bold text-foreground">3. 禁止事項</h2>
            <p className="text-muted-foreground leading-relaxed">
              会員は、法令または公序良俗に違反する行為、サービス運営を妨害する行為、
              他者の権利を侵害する行為等を行ってはなりません。
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-2xl font-bold text-foreground">4. 料金・支払</h2>
            <p className="text-muted-foreground leading-relaxed">
              本サービスの一部は有料です。料金、支払方法、キャンセル等の条件は各ページに定めるとおりとします。
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-2xl font-bold text-foreground">5. 免責</h2>
            <p className="text-muted-foreground leading-relaxed">
              当社は、本サービスに関連して会員に生じた損害について、当社に故意または重過失がある場合を除き責任を負いません。
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-2xl font-bold text-foreground">6. 規約の変更</h2>
            <p className="text-muted-foreground leading-relaxed">
              当社は必要に応じて本規約を変更できます。変更後の規約は本ページに掲示した時点で効力を生じます。
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-2xl font-bold text-foreground">7. お問い合わせ</h2>
            <p className="text-muted-foreground leading-relaxed">
              本規約に関するお問い合わせは、問い合わせページからご連絡ください。
            </p>
          </section>
        </div>
      </section>
    </main>
  )
}
