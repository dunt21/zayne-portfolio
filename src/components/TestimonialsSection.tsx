import { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";

import { TESTIMONIALS } from "@/data/about";
import { cn } from "@/lib/utils";

type ArcSlot = "left-wing" | "center-left" | "center-right" | "right-wing" | "offscreen";

function getTestimonialSlot(
  index: number,
  activeIndex: number,
  total: number
): ArcSlot {
  const offset = (index - activeIndex + total) % total;
  if (offset === 0) return "center-left";
  if (offset === 1) return "center-right";
  if (offset === total - 1) return "left-wing";
  if (offset === 2) return "right-wing";
  return "offscreen";
}

/**
 * Full-bleed curved testimonial carousel with smooth arc-gliding transitions:
 * cards stay keyed by item identity so Prev/Next/click glides cards along the arch.
 */
export function TestimonialsSection() {
  const [activeIndex, setActiveIndex] = useState(1);
  const total = TESTIMONIALS.length;

  const goPrev = () => setActiveIndex((prev) => (prev - 1 + total) % total);
  const goNext = () => setActiveIndex((prev) => (prev + 1) % total);

  const progressPercent = ((activeIndex + 1) / total) * 100;

  return (
    <section className="overflow-hidden py-24">
      <div className="container">
        {/* Centered Header */}
        <div className="mx-auto mb-16 max-w-3xl text-center">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-primary">
            ({total})
          </p>
          <h2 className="font-display text-3xl font-bold uppercase leading-[1.06] tracking-tight text-foreground sm:text-5xl">
            Voices of clients who value{" "}
            <span className="text-primary">quality</span> over compromise
          </h2>
        </div>
      </div>

      {/* Full-Width Arched Horizontal Strip (keyed by client name for smooth arc glide) */}
      <div className="relative h-[340px] w-full overflow-hidden py-6 sm:h-[360px]">
        {TESTIMONIALS.map((item, index) => {
          const slot = getTestimonialSlot(index, activeIndex, total);

          const slotClasses: Record<ArcSlot, string> = {
            "center-left":
              "left-1/2 -translate-x-1/2 rotate-0 translate-y-0 scale-100 opacity-100 z-30 border-primary/35 shadow-2xl sm:-translate-x-[calc(50%+206px)] sm:-rotate-[2.5deg] lg:-translate-x-[calc(50%+232px)]",
            "center-right":
              "left-1/2 translate-x-[120%] opacity-0 pointer-events-none z-10 sm:pointer-events-auto sm:-translate-x-[calc(50%-206px)] sm:rotate-[2.5deg] sm:translate-y-0 sm:scale-100 sm:opacity-100 sm:z-30 sm:border-white/15 sm:shadow-2xl lg:-translate-x-[calc(50%-232px)]",
            "left-wing":
              "left-1/2 -translate-x-[220%] opacity-0 pointer-events-none z-0 md:pointer-events-auto md:-translate-x-[calc(50%+615px)] md:-rotate-[8deg] md:translate-y-10 md:scale-[0.95] md:opacity-75 md:z-20 md:hover:opacity-100 lg:-translate-x-[calc(50%+690px)]",
            "right-wing":
              "left-1/2 translate-x-[180%] opacity-0 pointer-events-none z-0 md:pointer-events-auto md:-translate-x-[calc(50%-615px)] md:rotate-[8deg] md:translate-y-10 md:scale-[0.95] md:opacity-75 md:z-20 md:hover:opacity-100 lg:-translate-x-[calc(50%-690px)]",
            offscreen:
              "left-1/2 translate-x-[220%] opacity-0 scale-90 rotate-[12deg] translate-y-16 pointer-events-none -z-10",
          };

          return (
            <article
              key={item.name}
              onClick={() => setActiveIndex(index)}
              className={cn(
                "aurora-card absolute top-6 flex w-[calc(100%-2rem)] max-w-[360px] shrink-0 cursor-pointer flex-col justify-between rounded-2xl p-6 transition-all duration-700 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)] hover:border-primary/45 sm:w-[390px] sm:max-w-none sm:p-7 lg:w-[440px]",
                slotClasses[slot]
              )}
            >
              {/* Top Row: Circular Avatar + Right-Aligned Name / Role / Tenure */}
              <div className="flex items-start justify-between gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-white/15 bg-secondary font-display text-base font-bold text-primary">
                  {item.initials}
                </div>

                <div className="text-right">
                  <h3 className="font-display text-xl font-semibold leading-tight text-foreground">
                    {item.name}
                  </h3>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {item.role}
                  </p>
                  <p className="text-[11px] text-muted-foreground/80">
                    {item.tenure}
                  </p>
                </div>
              </div>

              {/* Quoted Copy */}
              <div className="mt-5">
                <span
                  aria-hidden="true"
                  className="block font-display text-lg leading-none text-primary"
                >
                  &ldquo;
                </span>
                <p className="mt-1 text-sm italic leading-relaxed text-foreground/95">
                  {item.quote}
                </p>
                <span
                  aria-hidden="true"
                  className="mt-1 block text-right font-display text-lg leading-none text-primary"
                >
                  &rdquo;
                </span>
              </div>

              {/* Bottom Right Focus Tag */}
              <div className="mt-4 flex justify-end border-t border-white/10 pt-3">
                <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                  Focus:{" "}
                  <span className="font-medium normal-case tracking-normal text-foreground">
                    {item.focus}
                  </span>
                </p>
              </div>
            </article>
          );
        })}
      </div>

      {/* Bottom Controls: Far-Left Arrow, Center Line Track, Far-Right Arrow */}
      <div className="container mt-8 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={goPrev}
          aria-label="Previous testimonial"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-card text-foreground transition-colors hover:border-primary/50 hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>

        <div
          role="progressbar"
          aria-label={`Testimonial ${activeIndex + 1} of ${total}`}
          aria-valuemin={1}
          aria-valuemax={total}
          aria-valuenow={activeIndex + 1}
          className="h-0.5 w-44 overflow-hidden rounded-full bg-white/15 sm:w-64"
        >
          <div
            className="h-full rounded-full bg-primary transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <button
          type="button"
          onClick={goNext}
          aria-label="Next testimonial"
          className="aurora-btn-primary flex h-10 w-10 items-center justify-center rounded-full"
        >
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </section>
  );
}
