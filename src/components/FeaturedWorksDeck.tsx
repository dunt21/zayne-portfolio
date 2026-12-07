import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  Camera,
  Eye,
  Play,
} from "lucide-react";

import { LiveMotionStage } from "@/components/LiveMotionStage";
import { Button } from "@/components/ui/button";
import { HERO_MEDIA } from "@/data/hero";
import { FEATURED_PROJECTS } from "@/data/featured";
import type { ProjectItem } from "@/data/projects";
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
  const isVideo = project.mediaType === "video";

  const toolBadges = project.tools.slice(0, 2).map((tool) =>
    tool
      .split(" ")
      .map((word) => word[0])
      .join("")
      .slice(0, 2)
      .toUpperCase()
  );

  const [hovered, setHovered] = useState(false);

  return (
    <article
      onMouseEnter={() => isCenter && setHovered(true)}
      onMouseLeave={() => setHovered(false)}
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
          {project.subCategory}
        </span>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onPreview(project);
          }}
          aria-label={`Open preview for ${project.title}`}
          className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-secondary text-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
        >
          <Bookmark className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Real Media Preview Frame */}
      <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-background">
        <LiveMotionStage
          project={project}
          mode="card"
          autoPlay={isCenter && hovered}
          className="h-44 rounded-none border-0"
        />
        {isCenter && (
          <button
            type="button"
            onClick={() => onPreview(project)}
            aria-label={`Preview ${project.title}`}
            className="group/play absolute inset-0 z-20 flex items-center justify-center bg-black/30 opacity-0 transition-opacity duration-200 hover:opacity-100 focus-visible:opacity-100"
          >
            <span className="aurora-play-badge inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-wider">
              {isVideo ? (
                <>
                  <Play className="h-3.5 w-3.5 fill-current" />
                  Watch Live
                </>
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5" />
                  View Work
                </>
              )}
            </span>
          </button>
        )}
      </div>

      {/* Overlapping Circular Creator Portrait + Camera Badge */}
      <div className="relative z-20 -mt-7 ml-3 flex items-end gap-1.5">
        <img
          src={HERO_MEDIA.aboutPortraitUrl}
          srcSet={HERO_MEDIA.aboutPortraitSrcSet}
          sizes="56px"
          width={56}
          height={56}
          loading="lazy"
          decoding="async"
          alt={HERO_MEDIA.portraitAlt}
          className="h-14 w-14 rounded-full border-[3px] border-card bg-secondary object-cover object-top shadow-lg"
        />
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

        <div className="mt-5 flex items-end justify-between border-t border-white/10 pt-3.5">
          <div>
            <p className="text-xs font-semibold text-foreground">
              {project.duration} &bull; {project.aspectRatio}
            </p>
            <p className="text-[11px] text-muted-foreground">
              {project.subCategory}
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
 * Stacked interactive project deck on the landing page displaying real client media assets.
 */
export function FeaturedWorksDeck({ onPreview }: FeaturedWorksDeckProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const total = FEATURED_PROJECTS.length;

  const leftIndex = (activeIndex - 1 + total) % total;
  const rightIndex = (activeIndex + 1) % total;
  const backNearIndex = (activeIndex + 2) % total;
  const backFarIndex = (activeIndex + 3) % total;

  const activeProject = FEATURED_PROJECTS[activeIndex];
  const isVideo = activeProject.mediaType === "video";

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
              Click either side card in the stack to bring it forward, preview
              the real production asset, or browse every category in Works.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline" size="sm">
              <Link to="/work/motion">Motion Design</Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link to="/work/video">Video Editing</Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link to="/work/graphic">Graphic Design</Link>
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
            project={FEATURED_PROJECTS[backFarIndex]}
            position="back-far"
            onSelect={() => {}}
            onPreview={onPreview}
          />
          <DeckCard
            project={FEATURED_PROJECTS[backNearIndex]}
            position="back-near"
            onSelect={() => {}}
            onPreview={onPreview}
          />
          <DeckCard
            project={FEATURED_PROJECTS[leftIndex]}
            position="left"
            onSelect={() => setActiveIndex(leftIndex)}
            onPreview={onPreview}
          />
          <DeckCard
            project={FEATURED_PROJECTS[rightIndex]}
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

            <div className="flex items-center gap-0.5">
              {FEATURED_PROJECTS.map((item, idx) => (
                <button
                  key={item.slug}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Show ${item.title}`}
                  className="flex h-7 min-w-7 items-center justify-center rounded-full px-1"
                >
                  <span
                    className={cn(
                      "block h-2 rounded-full transition-all duration-300",
                      idx === activeIndex
                        ? "w-7 bg-primary"
                        : "w-2 bg-white/25 hover:bg-primary/55"
                    )}
                  />
                </button>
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
              {isVideo ? (
                <>
                  <Play className="h-3.5 w-3.5 fill-current" />
                  Watch Live
                </>
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5" />
                  View Work
                </>
              )}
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

