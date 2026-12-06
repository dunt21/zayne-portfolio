import {
  Aperture,
  Box,
  Film,
  Layers,
  Palette,
  PenTool,
  Sparkles,
  Volume2,
} from "lucide-react";

import {
  TOOLS_ROW_ONE,
  TOOLS_ROW_TWO,
  type ToolItem,
} from "@/data/about";
import { cn } from "@/lib/utils";

function ToolLogo({ tool }: { tool: ToolItem }) {
  const iconMap: Record<string, typeof Film> = {
    "After Effects": Sparkles,
    "Premiere Pro": Film,
    "DaVinci Resolve": Aperture,
    Blender: Box,
    Photoshop: Layers,
    Illustrator: PenTool,
    "Cinema 4D": Box,
    "Flyer Design": PenTool,
    "Color Grading": Palette,
    "Sound Design": Volume2,
    Storyboarding: Layers,
    "Creative Direction": Sparkles,
  };

  const Icon = iconMap[tool.name] ?? Sparkles;

  return (
    <div className="inline-flex shrink-0 items-center gap-3 rounded-full border border-white/10 bg-card/80 px-5 py-2.5 transition-colors hover:border-primary/45">
      <span
        className={cn(
          "flex h-8 w-8 items-center justify-center rounded-lg border text-xs font-bold tracking-tight",
          tool.kind === "software"
            ? "border-primary/35 bg-primary/15 text-primary"
            : "border-white/15 bg-secondary text-foreground"
        )}
      >
        {tool.kind === "software" ? (
          tool.badge
        ) : (
          <Icon className="h-4 w-4 text-primary" />
        )}
      </span>
      <span className="whitespace-nowrap font-display text-sm font-medium text-foreground">
        {tool.name}
      </span>
    </div>
  );
}

function MarqueeRow({
  items,
  direction,
}: {
  items: ToolItem[];
  direction: "go" | "come";
}) {
  const looped = [...items, ...items];

  return (
    <div className="marquee-track overflow-hidden py-1.5">
      <div
        className={cn(
          "flex w-max items-center gap-4",
          direction === "go" ? "animate-marquee-go" : "animate-marquee-come"
        )}
      >
        {looped.map((tool, index) => (
          <ToolLogo key={`${tool.name}-${index}`} tool={tool} />
        ))}
      </div>
    </div>
  );
}

/**
 * Two-line opposing animated marquee ("going and coming") of studio software
 * and creative disciplines with edge fade masks.
 */
export function ToolsMarquee() {
  return (
    <section className="py-16 sm:py-20">
      <div className="container mb-10">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-primary">
          Toolkit
        </p>
        <h2 className="font-display text-3xl font-bold tracking-tight text-foreground">
          Skills &amp; tools
        </h2>
        <p className="mt-2 text-muted-foreground">
          Industry-standard software and creative disciplines in daily motion.
        </p>
      </div>

      <div className="marquee-edge-fade mx-auto max-w-[1440px] space-y-4 overflow-hidden">
        <MarqueeRow items={TOOLS_ROW_ONE} direction="go" />
        <MarqueeRow items={TOOLS_ROW_TWO} direction="come" />
      </div>
    </section>
  );
}

