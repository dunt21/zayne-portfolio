import {
  CheckCircle2,
  Compass,
  Film,
  MessagesSquare,
} from "lucide-react";

import { PROCESS_STEPS } from "@/data/about";
import { cn } from "@/lib/utils";

const STEP_ICONS = [Compass, MessagesSquare, Film, CheckCircle2] as const;

/**
 * Staggered zig-zag 4-step workflow matching the dashed L-connector
 * and floating circular halo-icon layout.
 */
export function ProcessSection() {
  return (
    <section className="py-20">
      <div className="container">
        <div className="mb-14 max-w-xl">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-primary">
            Process
          </p>
          <h2 className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            How we&apos;ll work together
          </h2>
          <p className="mt-3 text-base text-muted-foreground">
            A clear, collaborative workflow from initial discovery to final
            master delivery.
          </p>
        </div>

        {/* Desktop Zig-Zag Flow / Mobile Clean Vertical Stack */}
        <div className="mx-auto max-w-5xl">
          <div className="flex flex-col gap-8">
            {PROCESS_STEPS.map((step, index) => {
              const Icon = STEP_ICONS[index % STEP_ICONS.length];
              const isLeft = index % 2 === 0;
              const isLast = index === PROCESS_STEPS.length - 1;

              return (
                <div
                  key={step.number}
                  className={cn(
                    "relative flex flex-col md:flex-row",
                    isLeft ? "md:justify-start" : "md:justify-end"
                  )}
                >
                  {/* Step Card */}
                  <div className="aurora-card-interactive relative w-full rounded-2xl p-7 pt-9 sm:p-8 sm:pt-10 md:w-[46%]">
                    {/* Floating Circular Halo Icon Badge */}
                    <div
                      aria-hidden="true"
                      className={cn(
                        "process-icon-halo absolute -top-6 flex h-14 w-14 items-center justify-center rounded-full",
                        isLeft ? "left-6 md:-left-6" : "left-6 md:left-auto md:-right-6"
                      )}
                    >
                      <Icon className="h-5 w-5" />
                    </div>

                    <p className="mb-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                      Step {step.number}
                    </p>
                    <h3 className="font-display text-xl font-semibold text-foreground">
                      {step.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                      {step.description}
                    </p>
                  </div>

                  {/* Dashed L-Shaped Connector on Desktop */}
                  {!isLast && (
                    <>
                      {isLeft ? (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none hidden md:block md:absolute md:left-[46%] md:top-1/2 md:h-[calc(50%+2rem)] md:w-[31%] md:rounded-tr-2xl md:border-r-2 md:border-t-2 md:border-dashed md:border-primary/45"
                        />
                      ) : (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none hidden md:block md:absolute md:right-[46%] md:top-1/2 md:h-[calc(50%+2rem)] md:w-[31%] md:rounded-tl-2xl md:border-l-2 md:border-t-2 md:border-dashed md:border-primary/45"
                        />
                      )}

                      {/* Simple vertical dashed connector on mobile */}
                      <div
                        aria-hidden="true"
                        className="mx-auto mt-2 h-6 w-px border-l-2 border-dashed border-primary/40 md:hidden"
                      />
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
