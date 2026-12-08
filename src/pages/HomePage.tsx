import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Play } from "lucide-react";

import { AmbientLedStage } from "@/components/AmbientLedStage";
import { DeferredSection } from "@/components/DeferredSection";
import { HeroAuroraStage } from "@/components/HeroAuroraStage";
import { ServicesSection } from "@/components/ServicesSection";
import { Button } from "@/components/ui/button";
import { STUDIO_CONTACT } from "@/data/contact";
import { HERO_MEDIA, SHOWREEL } from "@/data/hero";
import type { ProjectItem } from "@/data/projects";

const FeaturedWorksDeck = lazy(() =>
  import("@/components/FeaturedWorksDeck").then((m) => ({
    default: m.FeaturedWorksDeck,
  }))
);
const ProcessSection = lazy(() =>
  import("@/components/ProcessSection").then((m) => ({
    default: m.ProcessSection,
  }))
);
const TestimonialsSection = lazy(() =>
  import("@/components/TestimonialsSection").then((m) => ({
    default: m.TestimonialsSection,
  }))
);
const ProjectPreviewDialog = lazy(() =>
  import("@/components/ProjectPreviewDialog").then((m) => ({
    default: m.ProjectPreviewDialog,
  }))
);

export function HomePage() {
  const [activePreview, setActivePreview] = useState<ProjectItem | null>(null);
  const heroRef = useRef<HTMLElement>(null);
  const currentYear = new Date().getFullYear();

  // Smooth cursor-reactive parallax on Hero stage
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const finePointer = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    ).matches;
    if (reducedMotion || !finePointer) return;

    let targetX = 0;
    let targetY = 0;
    let smoothX = 0;
    let smoothY = 0;
    let frameId = 0;

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const rect = hero.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      targetX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      targetY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };

    const onPointerLeave = () => {
      targetX = 0;
      targetY = 0;
    };

    hero.addEventListener("pointermove", onPointerMove, { passive: true });
    hero.addEventListener("pointerleave", onPointerLeave);

    const tick = () => {
      smoothX += (targetX - smoothX) * 0.065;
      smoothY += (targetY - smoothY) * 0.065;
      hero.style.setProperty("--hx", smoothX.toFixed(4));
      hero.style.setProperty("--hy", smoothY.toFixed(4));
      frameId = window.requestAnimationFrame(tick);
    };

    frameId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(frameId);
      hero.removeEventListener("pointermove", onPointerMove);
      hero.removeEventListener("pointerleave", onPointerLeave);
    };
  }, []);

  return (
    <>
      {/* Editorial Full-Bleed Hero */}
      <section
        ref={heroRef}
        className="relative -mt-[72px] flex min-h-[100svh] flex-col justify-between overflow-hidden pt-24 sm:pt-28"
        style={
          {
            "--hx": "0",
            "--hy": "0",
          } as React.CSSProperties
        }
      >
        <HeroAuroraStage />

        {/* Top Headline Block */}
        <div className="container relative z-20 animate-hero-fade-up pt-2 sm:pt-4">
          <p className="mb-2 text-sm font-medium text-foreground/90 sm:text-lg">
            Hey <span aria-hidden="true">👋</span>, I&apos;m a Creative Director
            &amp; Motion Designer
          </p>
          <h1 className="inline-block bg-gradient-to-r from-[#ecfdf5] via-[#6ee7b7] to-[#10b981] bg-clip-text font-display text-[clamp(3.2rem,11.2vw,8.75rem)] font-bold uppercase leading-[0.9] tracking-[-0.03em] text-transparent drop-shadow-[0_0_32px_rgba(110,231,183,0.22)]">
            DIR.ZAYNE
          </h1>
        </div>

        {/* Lower Editorial Stage: Metadata + Rising Center Portrait + Bio/Scroll */}
        <div className="container relative z-20 mt-4 flex flex-1 flex-col justify-end">
          <div className="relative grid items-end gap-8 pb-8 lg:grid-cols-[1fr_minmax(280px,420px)_1fr] lg:pb-10">
            {/* Left Column: Year + Contact + Quick Actions */}
            <div className="animate-hero-fade-up-delay order-2 flex flex-col justify-between gap-6 lg:order-1 lg:min-h-[280px]">
              <p className="hidden text-xs font-medium tracking-widest text-muted-foreground lg:block">
                &copy;{currentYear}
              </p>

              <div className="space-y-4">
                <div className="space-y-1 text-xs sm:text-sm">
                  <p className="text-muted-foreground">
                    <span className="mr-2 font-semibold text-primary">E</span>
                    <a
                      href={`mailto:${STUDIO_CONTACT.email}`}
                      className="text-foreground transition-colors hover:text-primary"
                    >
                      {STUDIO_CONTACT.email}
                    </a>
                  </p>
                  <p className="text-muted-foreground">
                    <span className="mr-2 font-semibold text-primary">S</span>
                    <span className="text-foreground/90">
                      120+ Projects &bull; 8 Yrs Exp
                    </span>
                  </p>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => setActivePreview(SHOWREEL)}
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    Showreel 2025
                  </Button>
                  <Button asChild variant="outline" size="sm">
                    <Link to="/work">
                      View work
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </Button>
                </div>
              </div>
            </div>

            {/* Center Column: Client Portrait rising from bottom */}
            <div
              className="pointer-events-none order-1 flex items-end justify-center self-end transition-transform duration-150 will-change-transform lg:order-2 lg:-mb-10"
              style={{
                transform:
                  "translate3d(calc(var(--hx) * 20px), calc(var(--hy) * 12px), 0)",
              }}
            >
              <img
                src={HERO_MEDIA.portraitUrl}
                srcSet={HERO_MEDIA.portraitSrcSet}
                sizes="(max-width: 768px) 340px, 470px"
                width={HERO_MEDIA.portraitWidth}
                height={HERO_MEDIA.portraitHeight}
                fetchPriority="high"
                loading="eager"
                decoding="async"
                alt={HERO_MEDIA.portraitAlt}
                className="hero-portrait-mask animate-hero-portrait-rise max-h-[340px] w-auto select-none object-contain object-bottom sm:max-h-[410px] lg:max-h-[470px]"
              />
            </div>

            {/* Right Column: Animated Vertical Scroll Indicator + Bio + Slash Links */}
            <div className="animate-hero-fade-up-delay order-3 flex flex-col justify-between gap-6 lg:min-h-[280px] lg:items-end lg:text-right">
              <a
                href="#services"
                aria-label="Scroll to services"
                className="hidden flex-col items-center gap-2.5 text-[10px] font-semibold uppercase tracking-[0.25em] text-muted-foreground transition-colors hover:text-primary lg:flex"
              >
                <span className="relative h-12 w-px overflow-hidden bg-white/15">
                  <span className="animate-scroll-line absolute inset-x-0 top-0 h-5 bg-gradient-to-b from-transparent via-primary to-transparent" />
                </span>
                <span className="[writing-mode:vertical-rl]">Scroll</span>
              </a>

              <div className="max-w-sm space-y-4 lg:text-left">
                <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
                  I craft cinematic video edits, kinetic motion design, and bold
                  visual direction for brands, artists, and creators who refuse
                  to blend in.
                </p>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-muted-foreground">
                  <Link
                    to="/work"
                    className="transition-colors hover:text-primary"
                  >
                    / Work
                  </Link>
                  <Link
                    to="/work/motion"
                    className="transition-colors hover:text-primary"
                  >
                    / Motion
                  </Link>
                  {STUDIO_CONTACT.socials.slice(0, 3).map((social) => (
                    <a
                      key={social.label}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="transition-colors hover:text-primary"
                    >
                      / {social.label}
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="aurora-divider" />

      {/* Services */}
      <div className="below-fold-section">
        <ServicesSection />
      </div>

      {/* Featured Work (deferred until near viewport) */}
      <DeferredSection minHeight={720}>
        <Suspense fallback={null}>
          <FeaturedWorksDeck onPreview={setActivePreview} />
        </Suspense>
      </DeferredSection>

      <div className="aurora-divider" />

      {/* Staggered Zig-Zag Process with Background-Free Blended Crusadez Visual */}
      <DeferredSection minHeight={640}>
        <div className="relative overflow-hidden">
          <div className="container pt-6 md:hidden">
            <AmbientLedStage
              src="/videos/ambient/led-second-clean.webm"
              fallbackSrc="/videos/ambient/led-second-loop.mp4"
              transparent
              className="led-backdrop-mask mx-auto aspect-video w-full max-w-[440px] opacity-[0.48] mix-blend-screen"
              videoClassName="scale-115 blur-[0.4px] contrast-115"
            />
          </div>
          <AmbientLedStage
            src="/videos/ambient/led-second-clean.webm"
            fallbackSrc="/videos/ambient/led-second-loop.mp4"
            transparent
            className="led-backdrop-mask hidden opacity-[0.46] mix-blend-screen md:block md:absolute md:right-[3%] md:top-8 md:h-48 md:w-[440px] lg:right-[5%] lg:top-6 lg:h-56 lg:w-[540px]"
            videoClassName="scale-110 blur-[0.4px] contrast-115"
          />
          <Suspense fallback={null}>
            <ProcessSection />
          </Suspense>
        </div>
      </DeferredSection>

      <div className="aurora-divider" />

      {/* Testimonials (deferred until near viewport) */}
      <DeferredSection minHeight={580}>
        <Suspense fallback={null}>
          <TestimonialsSection />
        </Suspense>
      </DeferredSection>

      {/* Bottom Editorial CTA */}
      <section className="below-fold-section py-20 sm:py-24">
        <div className="container">
          <div className="grid items-start gap-12 lg:grid-cols-2 lg:gap-16">
            {/* Left Column: Ready to work with us ? + Email Pill */}
            <div className="space-y-7">
              <h2 className="font-display text-4xl font-semibold leading-[1.06] tracking-tight text-foreground sm:text-5xl">
                Ready to work
                <br />
                with us ?
              </h2>

              <Link
                to="/contact"
                className="inline-flex items-center rounded-full border border-primary/80 px-6 py-2.5 text-sm font-medium text-primary transition-all duration-200 hover:bg-primary hover:text-primary-foreground"
              >
                {STUDIO_CONTACT.email}
              </Link>
            </div>

            {/* Right Column: Don't be boring + Two Compact Info Columns */}
            <div className="space-y-8">
              <h3 className="font-display text-4xl font-semibold leading-[1.06] tracking-tight text-foreground sm:text-5xl">
                Don&apos;t
                <br />
                be boring
              </h3>

              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <p className="font-display text-sm font-semibold text-foreground">
                    Zayne Studio
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                    {STUDIO_CONTACT.location}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    response : {STUDIO_CONTACT.responseTime.toLowerCase()}
                  </p>
                </div>

                <div>
                  <p className="font-display text-sm font-semibold text-foreground">
                    Direct Brief
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                    Video Editing, Motion Graphics, Flyers &amp; Visual Direction
                  </p>
                  <Link
                    to="/contact"
                    className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                  >
                    start a project
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {activePreview && (
        <Suspense fallback={null}>
          <ProjectPreviewDialog
            project={activePreview}
            open={Boolean(activePreview)}
            onOpenChange={(open) => {
              if (!open) setActivePreview(null);
            }}
          />
        </Suspense>
      )}
    </>
  );
}
