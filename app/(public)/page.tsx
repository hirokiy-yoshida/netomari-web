import { HeroSection } from "@/components/hero-section"
import { SpotsSection } from "@/components/spots-section"
import { FeaturesSection } from "@/components/features-section"
import { CommunitySection } from "@/components/community-section"
import { CTASection } from "@/components/cta-section"

export default function Home() {
  return (
    <main className="min-h-screen">
      <HeroSection />
      <SpotsSection />
      <FeaturesSection />
      <CommunitySection />
      <CTASection />
    </main>
  )
}
