import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

import { SERVICES } from "@/data/services";
import { cn } from "@/lib/utils";

/**
 * Stacked preview card Services section following the unified 2-color palette:
 * neutral dark cards + single solid primary accent on the active card.
 */
export function ServicesSection() {
  const [activeId, setActiveId] = useState<string>(SERVICES[1].id);

  return (
    <section id="services" className="py-20">
      <div className="container">
        {/* Header Row */}
        <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-7 md:flex-row md:items-center">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-primary">
              Capabilities
            </p>
            <h2 className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              My <span className="text-primary">Services</span>
            </h2>
          </div>
          <p className="max-w-sm text-xs leading-relaxed text-muted-foreground sm:text-sm">
            End-to-end visual direction, motion graphics, and video production
            crafted to make brands and artists unmistakable.
          </p>
        </div>

        {/* 3-Column Stacked Card Grid (6 Services) */}
        <div className="mt-10 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((service) => {
            const isActive = activeId === service.id;

            return (
              <Link
                key={service.id}
                to={service.workPath}
                onMouseEnter={() => setActiveId(service.id)}
                onFocus={() => setActiveId(service.id)}
                className="group relative block pb-2 pr-2"
              >
                <div
                  className={cn(
                    "flex h-full flex-col overflow-hidden rounded-[24px] transition-transform duration-300 group-hover:-translate-y-1.5",
                    isActive
                      ? "service-deck-card-active"
                      : "service-deck-card"
                  )}
                >
                  {/* Card Title & Overview Description */}
                  <div
                    className={cn(
                      "border-b px-6 py-5 transition-colors duration-300",
                      isActive ? "border-black/15" : "border-white/10"
                    )}
                  >
                    <h3 className="font-display text-xl font-medium tracking-tight">
                      {service.title}
                    </h3>
                    <p
                      className={cn(
                        "mt-1.5 line-clamp-2 text-xs leading-relaxed transition-colors duration-300",
                        isActive ? "text-black/75" : "text-muted-foreground"
                      )}
                    >
                      {service.description}
                    </p>
                  </div>

                  {/* Stacked Backing Layers + Front Image */}
                  <div className="relative flex flex-1 flex-col items-center px-3 pt-6">
                    <div
                      aria-hidden="true"
                      className={cn(
                        "h-3 w-[78%] rounded-t-2xl transition-transform duration-300 ease-out group-hover:-translate-y-1.5",
                        isActive ? "bg-black/15" : "bg-white/15"
                      )}
                    />
                    <div
                      aria-hidden="true"
                      className={cn(
                        "-mt-1 h-3 w-[89%] rounded-t-2xl transition-transform duration-300 ease-out group-hover:-translate-y-1",
                        isActive ? "bg-black/25" : "bg-white/25"
                      )}
                    />

                    <div className="relative -mt-0.5 aspect-[4/3] w-full overflow-hidden rounded-[20px] bg-background">
                      <img
                        src={service.imageUrl}
                        srcSet={service.imageSrcSet}
                        sizes="(max-width: 640px) 92vw, (max-width: 1024px) 44vw, 340px"
                        width={service.width}
                        height={service.height}
                        alt={service.imageAlt}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                      />
                    </div>
                  </div>
                </div>

                {/* Notched Bottom-Right Circular Arrow Button */}
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute bottom-0 right-0 z-10 flex h-14 w-14 items-center justify-center rounded-full shadow-lg",
                    isActive
                      ? "service-deck-notch-active"
                      : "service-deck-notch"
                  )}
                >
                  <ArrowUpRight className="h-5 w-5 transition-transform duration-300 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
