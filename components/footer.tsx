import Link from "next/link"
import { Car } from "lucide-react"

const footerLinks = {
  サービス: [
    { label: "スポット検索", href: "/partners" },
    { label: "コミュニティ", href: "/portal/stories" },
    { label: "車両ギャラリー", href: "/vehicles" },
    { label: "レンタル検索", href: "/rental/search" },
  ],
  サポート: [
    { label: "使い方ガイド", href: "/about" },
    { label: "よくある質問", href: "/portal/qa" },
    { label: "お問い合わせ", href: "/contact" },
    { label: "ニュース", href: "/portal/news" },
  ],
  会社情報: [
    { label: "運営会社", href: "/about" },
    { label: "プライバシーポリシー", href: "/privacy" },
    { label: "利用規約", href: "/terms" },
    { label: "特定商取引法", href: "/tokushoho" },
  ],
}

export function Footer() {
  return (
    <footer className="bg-foreground text-background py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12">
          {/* Brand */}
          <div className="lg:col-span-2">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center">
                <Car className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold text-background">Netomari</span>
            </Link>
            <p className="mt-4 text-background/60 max-w-sm leading-relaxed">
              キャンピングカーの販売・レンタル、協力店検索、ユーザーコミュニティを提供する総合プラットフォーム。
              車中泊とアウトドアライフをトータルサポート。
            </p>
          </div>

          {/* Links */}
          {Object.entries(footerLinks).map(([category, links]) => (
            <div key={category}>
              <h4 className="font-semibold text-background mb-4">{category}</h4>
              <ul className="space-y-3">
                {links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-background/60 hover:text-background transition-colors text-sm"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom */}
        <div className="mt-12 pt-8 border-t border-background/10 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-sm text-background/40">
            © 2026 Netomari. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <Link href="#" className="text-sm text-background/60 hover:text-background transition-colors">
              X (Twitter)
            </Link>
            <Link href="#" className="text-sm text-background/60 hover:text-background transition-colors">
              Instagram
            </Link>
            <Link href="#" className="text-sm text-background/60 hover:text-background transition-colors">
              YouTube
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
