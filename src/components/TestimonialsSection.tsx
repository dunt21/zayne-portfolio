import { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";

import { TESTIMONIALS } from "@/data/about";
import { cn } from "@/lib/utils";

/**
 * Full-bleed curved testimonial carousel matching the arched 4-card strip:
 * two wide landscape cards centered with gentle counter-tilts, flanked by
 * two outer cards tilted steeper and bleeding cleanly off the screen edges.
 */
export function TestimonialsSection() {
  const [activeIndex, setActiveIndex] = useState(1);
  const total = TESTIMONIALS.length;

  const goPrev = () => setActiveIndex((prev) => (prev - 1 + total) % total);
  const goNext = () => setActiveIndex((prev) => (prev + 1) % total);

  const visibleSlots = [-1, 0, 1, 2].map((offset) => {
    const idx = (activeIndex + offset + total) % total;
    return { item: TESTIMONIALS[idx], index: idx, offset };
  });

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

      {/* Full-Width Arched Horizontal Strip (bleeds cleanly off left & right edges) */}
      <div className="relative w-full overflow-hidden py-10">
        <div className="flex items-start justify-center gap-5 px-4 sm:gap-7">
          {visibleSlots.map(({ item, index, offset }) => {
            const arcClasses =
              offset === -1
                ? "hidden md:flex -rotate-[8deg] translate-y-10 opacity-75 hover:opacity-100"
                : offset === 0
                  ? "flex -rotate-[2.5deg] translate-y-0 border-primary/35 shadow-2xl"
                  : offset === 1
                    ? "hidden sm:flex rotate-[2.5deg] translate-y-0 border-white/15 shadow-2xl"
                    : "hidden md:flex rotate-[8deg] translate-y-10 opacity-75 hover:opacity-100";

            return (
              <article
                key={`${item.name}-${offset}`}
                onClick={() => setActiveIndex(index)}
                className={cn(
                  "aurora-card w-[310px] shrink-0 cursor-pointer flex-col justify-between rounded-2xl p-6 transition-all duration-500 ease-out hover:border-primary/45 sm:w-[390px] lg:w-[440px] sm:p-7",
                  arcClasses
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
