import { AmbientLedStage } from "@/components/AmbientLedStage";
import { ProcessSection } from "@/components/ProcessSection";
import { TestimonialsSection } from "@/components/TestimonialsSection";
import { ToolsMarquee } from "@/components/ToolsMarquee";
import { HERO_MEDIA } from "@/data/hero";

export function AboutPage() {
  return (
    <>
      {/* Clean 2-Column Editorial Bio + Rounded Portrait */}
      <section className="relative overflow-hidden py-16 sm:py-24">
        <div className="container relative z-10 grid items-center gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
          {/* Left: Name, Disciplines, Bio + Unoccluded First Song LED Visual Accent */}
          <div className="relative max-w-xl">
            <h1 className="inline-block bg-gradient-to-r from-[#ecfdf5] via-[#6ee7b7] to-[#10b981] bg-clip-text font-display text-4xl font-semibold tracking-tight text-transparent sm:text-5xl">
              Dir.Zayne
            </h1>
            <p className="mt-2.5 text-sm font-medium text-muted-foreground sm:text-base">
              Creative Director | Motion Designer | Video Editor | Flyer Artist
            </p>

            <p className="mt-6 text-sm leading-relaxed text-muted-foreground sm:text-base">
              Dedicated to crafting bold visual experiences that make artists
              and brands unforgettable. At Zayne Editz &amp; Visuals, I combine
              beat-driven video editing, kinetic motion graphics, and sharp
              flyer design to turn raw concepts into high-impact stories.
            </p>

            {/* Isolated First Song Shield & Swords — full crisp presence on desktop & centered on mobile */}
            <div className="relative mx-auto mt-6 h-44 w-44 sm:h-52 sm:w-52 lg:mx-0 lg:h-56 lg:w-56">
              <AmbientLedStage
                src="/videos/ambient/led-first-clean.webm"
                transparent
                className="h-full w-full opacity-90 drop-shadow-[0_12px_30px_rgba(110,231,183,0.18)]"
              />
            </div>
          </div>

          {/* Right: Clean Rounded Portrait Card */}
          <div className="flex justify-center lg:justify-end">
            <div className="relative aspect-[4/5] w-full max-w-[380px] overflow-hidden rounded-3xl border border-white/10 bg-card shadow-2xl">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_65%,hsl(var(--primary)/0.22),transparent_62%)]"
              />
              <img
                src={HERO_MEDIA.aboutPortraitUrl}
                srcSet={HERO_MEDIA.aboutPortraitSrcSet}
                sizes="(max-width: 768px) 340px, 380px"
                width={HERO_MEDIA.aboutPortraitWidth}
                height={HERO_MEDIA.aboutPortraitHeight}
                loading="eager"
                decoding="async"
                alt={HERO_MEDIA.portraitAlt}
                className="relative z-10 h-full w-full object-cover object-top"
              />
            </div>
          </div>
        </div>
      </section>

      <div className="aurora-divider" />

      {/* Two-Line Opposing Animated Tools Marquee */}
      <ToolsMarquee />

      <div className="aurora-divider" />

      {/* Process Section with Responsive Last Song Isolated Chains/Emblem */}
      <div className="relative overflow-hidden">
        <div className="container pt-8 md:hidden">
          <AmbientLedStage
            src="/videos/ambient/led-last-clean.webm"
            transparent
            className="mx-auto h-32 w-[290px] opacity-85 drop-shadow-[0_12px_28px_rgba(0,0,0,0.65)] sm:h-40 sm:w-[360px]"
          />
        </div>
        <AmbientLedStage
          src="/videos/ambient/led-last-clean.webm"
          transparent
          className="hidden opacity-80 drop-shadow-[0_12px_32px_rgba(0,0,0,0.65)] md:block md:absolute md:right-[3%] md:top-10 md:h-40 md:w-[380px] lg:right-[6%] lg:top-8 lg:h-48 lg:w-[460px]"
        />
        <div className="relative z-10">
          <ProcessSection />
        </div>
      </div>

      <div className="aurora-divider" />

      <TestimonialsSection />
    </>
  );
}
