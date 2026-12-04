import { ArrowRight } from "lucide-react";
import { Features } from "@/components/landing/Features";
import { Footer } from "@/components/landing/Footer";
import { Hero } from "@/components/landing/Hero";
import { Navbar } from "@/components/landing/Navbar";
import { Pricing } from "@/components/landing/Pricing";
import { ButtonLink } from "@/components/ui/Button";

export default function LandingPage() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <Features />
        <Pricing />
        <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
          <div className="rounded-3xl border border-ink-700 bg-gradient-to-r from-brand-600/20 via-ink-900 to-accent-500/20 p-10 text-center">
            <h2 className="text-2xl font-bold text-white sm:text-3xl">See the workflow for yourself</h2>
            <p className="mx-auto mt-3 max-w-lg text-zinc-400">Open the dashboard, drop in a video and set up your first shorts job.</p>
            <ButtonLink href="/dashboard" size="lg" className="mt-6">
              Open dashboard <ArrowRight className="h-4 w-4" />
            </ButtonLink>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
