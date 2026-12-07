import { useState } from "react";
import { Link } from "react-router-dom";
import { Clock, Eye, Maximize2, Play } from "lucide-react";

import { LiveMotionStage } from "@/components/LiveMotionStage";
import type { ProjectItem } from "@/data/projects";

interface ProjectCardProps {
  project: ProjectItem;
  onPreview: (project: ProjectItem) => void;
}

export function ProjectCard({ project, onPreview }: ProjectCardProps) {
  const [hovered, setHovered] = useState(false);
  const isVideo = project.mediaType === "video";

  return (
    <article
      className="group flex flex-col"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="relative aspect-[4/4.1] w-full overflow-hidden rounded-[22px] border border-white/10 bg-card transition-transform duration-300 group-hover:-translate-y-1">
        <LiveMotionStage
          project={project}
          mode="card"
          autoPlay={hovered}
          className="h-full w-full rounded-none border-0"
        />
        <button
          type="button"
          onClick={() => onPreview(project)}
          aria-label={`Open preview for ${project.title}`}
          className="absolute inset-0 z-20 flex items-center justify-center bg-black/45 opacity-0 backdrop-blur-[2px] transition-opacity duration-200 group-hover:opacity-100 focus-visible:opacity-100"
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
      </div>

      <div className="mt-4 flex items-end justify-between gap-3 px-0.5">
        <div className="min-w-0">
          <Link
            to={`/work/project/${project.slug}`}
            className="block truncate font-display text-lg font-semibold leading-snug text-foreground transition-colors hover:text-primary"
          >
            {project.title}
          </Link>

          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 shrink-0 text-primary/80" />
              <div className="leading-tight">
                <p className="text-[11px] font-semibold text-foreground">
                  {project.duration}
                </p>
                <p className="text-[10px] text-muted-foreground">
                  {isVideo ? "Runtime" : "Quality"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <Maximize2 className="h-3.5 w-3.5 shrink-0 text-primary/80" />
              <div className="leading-tight">
                <p className="text-[11px] font-semibold text-foreground">
                  {project.aspectRatio}
                </p>
                <p className="text-[10px] text-muted-foreground">Format</p>
              </div>
            </div>
          </div>
        </div>

        <Link
          to={`/work/project/${project.slug}`}
          className="shrink-0 rounded-full border border-white/10 bg-secondary px-4 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-primary/50 hover:bg-primary hover:text-primary-foreground"
        >
          {project.subCategory}
        </Link>
      </div>
    </article>
  );
}
