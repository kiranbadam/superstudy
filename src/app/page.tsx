import { Hero } from "@/components/landing/hero";
import { FeaturesGrid } from "@/components/landing/features-grid";
import { HowItWorks } from "@/components/landing/how-it-works";
import { CtaSection } from "@/components/landing/cta-section";

export default function Home() {
  return (
    <main className="min-h-screen">
      <Hero />
      <FeaturesGrid />
      <HowItWorks />
      <CtaSection />
      <footer className="py-8 px-6 text-center text-sm text-gray-500 bg-white border-t">
        <p>SuperStudy — Research that feels like a quest.</p>
      </footer>
    </main>
  );
}
