export default function PrivacyPage() {
  return (
    <main className="min-h-screen">
      {/* Hero */}
      <section className="bg-gradient-to-br from-primary/10 via-background to-primary/5 pt-24 pb-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl sm:text-5xl font-bold text-foreground mb-4">
            プライバシーポリシー
          </h1>
          <p className="text-muted-foreground">
            Netomariは、個人情報の保護を重要な責務と考え、適切に取り扱います。
          </p>
          <p className="text-xs text-muted-foreground mt-4">最終更新日: 2026-01-21</p>
        </div>
      </section>

      {/* Content */}
      <section className="py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <section className="space-y-3">
            <h2 className="text-2xl font-bold text-foreground">1. 取得する情報</h2>
            <p className="text-muted-foreground leading-relaxed">
              本サービスでは、氏名、メールアドレス、電話番号、住所、利用履歴等の情報を取得する場合があります。
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-2xl font-bold text-foreground">2. 利用目的</h2>
            <p className="text-muted-foreground leading-relaxed">
              取得した情報は、サービス提供、本人確認、サポート対応、重要なお知らせの送付等の目的で利用します。
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-2xl font-bold text-foreground">3. 第三者提供</h2>
            <p className="text-muted-foreground leading-relaxed">
              法令に基づく場合を除き、本人の同意なく第三者に提供しません。
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-2xl font-bold text-foreground">4. 安全管理</h2>
            <p className="text-muted-foreground leading-relaxed">
              個人情報の漏えい・滅失・毀損を防止するため、適切な安全管理措置を講じます。
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-2xl font-bold text-foreground">5. 開示・訂正・削除</h2>
            <p className="text-muted-foreground leading-relaxed">
              保有する個人情報の開示、訂正、削除をご希望の場合は、問い合わせページよりご連絡ください。
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-2xl font-bold text-foreground">6. お問い合わせ</h2>
            <p className="text-muted-foreground leading-relaxed">
              本ポリシーに関するお問い合わせは、問い合わせページからご連絡ください。
            </p>
          </section>
        </div>
      </section>
    </main>
  )
}
