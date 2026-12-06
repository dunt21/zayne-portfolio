import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  Camera,
  Play,
} from "lucide-react";

import { LiveMotionStage } from "@/components/LiveMotionStage";
import { Button } from "@/components/ui/button";
import { PROJECTS, type ProjectItem } from "@/data/projects";
import { cn } from "@/lib/utils";

interface FeaturedWorksDeckProps {
  onPreview: (project: ProjectItem) => void;
}

type DeckPosition = "back-far" | "back-near" | "left" | "right" | "center";

function DeckCard({
  project,
  position,
  onSelect,
  onPreview,
}: {
  project: ProjectItem;
  position: DeckPosition;
  onSelect: () => void;
  onPreview: (project: ProjectItem) => void;
}) {
  const isCenter = position === "center";
  const isInteractiveWing = position === "left" || position === "right";

  const toolBadges = project.tools.slice(0, 2).map((tool) =>
    tool
      .split(" ")
      .map((word) => word[0])
      .join("")
      .slice(0, 2)
      .toUpperCase()
  );

  return (
    <article
      onClick={() => {
        if (isInteractiveWing) {
          onSelect();
        }
      }}
      className={cn(
        "works-vault-card flex w-full max-w-[350px] flex-col rounded-[24px] p-4 select-none sm:max-w-[360px]",
        position === "center" &&
          "works-vault-card-center relative z-30 mx-auto lg:absolute lg:left-1/2 lg:top-1/2 lg:-translate-x-1/2 lg:-translate-y-1/2 lg:rotate-0 lg:scale-100",
        position === "left" &&
          "hidden lg:flex lg:absolute lg:left-1/2 lg:top-1/2 lg:z-20 lg:-translate-x-[calc(50%+190px)] lg:-translate-y-[calc(50%-14px)] lg:-rotate-[8deg] lg:scale-[0.94] lg:opacity-90 lg:cursor-pointer lg:hover:-translate-x-[calc(50%+208px)] lg:hover:-rotate-[10deg] lg:hover:opacity-100",
        position === "right" &&
          "hidden lg:flex lg:absolute lg:left-1/2 lg:top-1/2 lg:z-20 lg:-translate-x-[calc(50%-190px)] lg:-translate-y-[calc(50%-14px)] lg:rotate-[8deg] lg:scale-[0.94] lg:opacity-90 lg:cursor-pointer lg:hover:-translate-x-[calc(50%-208px)] lg:hover:rotate-[10deg] lg:hover:opacity-100",
        position === "back-near" &&
          "pointer-events-none hidden lg:flex lg:absolute lg:left-1/2 lg:top-1/2 lg:z-10 lg:-translate-x-1/2 lg:-translate-y-[calc(50%+16px)] lg:scale-[0.96] lg:opacity-75",
        position === "back-far" &&
          "pointer-events-none hidden lg:flex lg:absolute lg:left-1/2 lg:top-1/2 lg:z-0 lg:-translate-x-1/2 lg:-translate-y-[calc(50%+30px)] lg:scale-[0.91] lg:opacity-45"
      )}
    >
      {/* Top Card Bar */}
      <div className="mb-3 flex items-center justify-between px-1">
        <span className="inline-flex items-center gap-2 text-xs font-medium text-muted-foreground">
          <span className="flex h-6 w-6 items-center justify-center rounded-md border border-white/10 bg-secondary font-display text-[11px] font-bold text-primary">
            Z
          </span>
          {project.tag}
        </span>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onPreview(project);
          }}
          aria-label={`Watch live preview for ${project.title}`}
          className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-secondary text-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
        >
          <Bookmark className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Preview Frame */}
      <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-background">
        <LiveMotionStage
          project={project}
          mode="card"
          autoPlay={isCenter}
          className="h-44 rounded-none border-0"
        />
        {isCenter && (
          <button
            type="button"
            onClick={() => onPreview(project)}
            aria-label={`Play ${project.title} live preview`}
            className="group/play absolute inset-0 z-20 flex items-center justify-center bg-black/25 opacity-0 transition-opacity duration-200 hover:opacity-100 focus-visible:opacity-100"
          >
            <span className="aurora-play-badge inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-wider">
              <Play className="h-3.5 w-3.5 fill-current" />
              Watch Live
            </span>
          </button>
        )}
      </div>

      {/* Overlapping Circular Studio Avatar + Mini Camera Badge */}
      <div className="relative z-20 -mt-7 ml-3 flex items-end gap-1.5">
        <div className="flex h-14 w-14 items-center justify-center rounded-full border-[3px] border-card bg-secondary font-display text-base font-bold text-primary shadow-lg">
          DZ
        </div>
        <span
          aria-hidden="true"
          className="-ml-4 mb-0.5 flex h-6 w-6 items-center justify-center rounded-full border-2 border-card bg-primary text-primary-foreground"
        >
          <Camera className="h-3 w-3" />
        </span>
      </div>

      {/* Card Body Metadata */}
      <div className="mt-3 px-1 pb-1">
        <h3 className="truncate font-display text-lg font-semibold text-foreground">
          {project.title}{" "}
          <span className="text-xs font-normal text-muted-foreground">
            &middot; {project.year}
          </span>
        </h3>
        <p className="mt-0.5 truncate text-xs text-muted-foreground">
          {project.client} &middot; {project.tag}
        </p>

        {/* Bottom Metadata + Circular Badges */}
        <div className="mt-5 flex items-end justify-between border-t border-white/10 pt-3.5">
          <div>
            <p className="text-xs font-semibold text-foreground">
              {project.duration} &bull; {project.aspectRatio}
            </p>
            <p className="text-[11px] text-muted-foreground">
              Master Showcase
            </p>
          </div>

          <div className="flex items-center gap-1.5">
            {toolBadges.map((abbr) => (
              <span
                key={abbr}
                title={project.tools.join(", ")}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-secondary text-[10px] font-bold tracking-tight text-foreground"
              >
                {abbr}
              </span>
            ))}
            {isCenter && (
              <Link
                to={`/work/project/${project.slug}`}
                aria-label={`Open ${project.title} case study`}
                className="aurora-btn-primary flex h-8 w-8 items-center justify-center rounded-full"
              >
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

/**
 * Tightly stacked, fanned interactive project deck with top-edge depth cards
 * and tilted left/right wings tucked behind the front showcase card.
 */
export function FeaturedWorksDeck({ onPreview }: FeaturedWorksDeckProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const total = PROJECTS.length;

  const leftIndex = (activeIndex - 1 + total) % total;
  const rightIndex = (activeIndex + 1) % total;
  const backNearIndex = (activeIndex + 2) % total;
  const backFarIndex = (activeIndex + 3) % total;

  const activeProject = PROJECTS[activeIndex];

  const goPrev = () => setActiveIndex((prev) => (prev - 1 + total) % total);
  const goNext = () => setActiveIndex((prev) => (prev + 1) % total);

  return (
    <section className="relative overflow-hidden py-20">

      <div className="container relative z-10">
        {/* Top Row: Editorial Heading + Category Quick Links */}
        <div className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-xl">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-primary">
              Portfolio Vault
            </p>
            <h2 className="font-display text-3xl font-bold leading-tight tracking-tight text-foreground sm:text-5xl">
              Showcases the best{" "}
              <span className="text-primary">visual works</span>
            </h2>
            <p className="mt-3 text-sm text-muted-foreground sm:text-base">
              Click either side card in the stack to bring it forward, watch the
              live reel, or open the full breakdown.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline" size="sm">
              <Link to="/work/motion">Motion Reels</Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link to="/work/video">Video Edits</Link>
            </Button>
            <Button asChild size="sm">
              <Link to="/work">
                All Projects
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>
        </div>

        {/* Overlapping Fanned Card Stack Stage */}
        <div className="relative mx-auto flex items-center justify-center py-6 lg:h-[470px] lg:max-w-[820px]">
          <DeckCard
            project={PROJECTS[backFarIndex]}
            position="back-far"
            onSelect={() => {}}
            onPreview={onPreview}
          />
          <DeckCard
            project={PROJECTS[backNearIndex]}
            position="back-near"
            onSelect={() => {}}
            onPreview={onPreview}
          />
          <DeckCard
            project={PROJECTS[leftIndex]}
            position="left"
            onSelect={() => setActiveIndex(leftIndex)}
            onPreview={onPreview}
          />
          <DeckCard
            project={PROJECTS[rightIndex]}
            position="right"
            onSelect={() => setActiveIndex(rightIndex)}
            onPreview={onPreview}
          />
          <DeckCard
            project={activeProject}
            position="center"
            onSelect={() => {}}
            onPreview={onPreview}
          />
        </div>

        {/* Bottom Deck Controls + Active Project Actions */}
        <div className="mt-6 flex flex-col items-center justify-between gap-5 sm:flex-row">
          <div className="flex items-center gap-3">
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={goPrev}
              aria-label="Previous project"
              className="rounded-full"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>

            <div className="flex items-center gap-2">
              {PROJECTS.map((item, idx) => (
                <button
                  key={item.slug}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Show ${item.title}`}
                  className={cn(
                    "h-2 rounded-full transition-all duration-300",
                    idx === activeIndex
                      ? "w-7 bg-primary"
                      : "w-2 bg-white/20 hover:bg-primary/55"
                  )}
                />
              ))}
            </div>

            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={goNext}
              aria-label="Next project"
              className="rounded-full"
            >
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="button"
              size="sm"
              onClick={() => onPreview(activeProject)}
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              Watch Live
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link to={`/work/project/${activeProject.slug}`}>
                Open case study
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
