import { useEffect, useState } from "react";
import { Film, Pause, Play, RotateCcw, Sparkles } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { ProjectItem } from "@/data/projects";
import { cn } from "@/lib/utils";

interface LiveMotionStageProps {
  project: ProjectItem;
  mode?: "card" | "stage";
  autoPlay?: boolean;
  className?: string;
}

/**
 * Interactive live motion/video preview stage.
 * Plays an external video/embed when `project.videoUrl` is provided,
 * and otherwise renders an interactive real-time motion reel simulation.
 */
export function LiveMotionStage({
  project,
  mode = "stage",
  autoPlay = mode === "stage",
  className,
}: LiveMotionStageProps) {
  const [isPlaying, setIsPlaying] = useState(autoPlay);
  const [progress, setProgress] = useState(18);

  useEffect(() => {
    setIsPlaying(autoPlay);
    setProgress(18);
  }, [project.slug, autoPlay]);

  useEffect(() => {
    if (!isPlaying || project.videoUrl) return;
    const timer = window.setInterval(() => {
      setProgress((prev) => (prev >= 100 ? 0 : prev + 1.25));
    }, 120);
    return () => window.clearInterval(timer);
  }, [isPlaying, project.videoUrl]);

  if (project.videoUrl && mode === "stage") {
    const isEmbed =
      project.videoUrl.includes("youtube.com/embed") ||
      project.videoUrl.includes("player.vimeo.com");

    return (
      <div
        className={cn(
          "relative aspect-video w-full overflow-hidden rounded-lg border border-aurora-mint/25 bg-black",
          className,
        )}
      >
        {isEmbed ? (
          <iframe
            src={project.videoUrl}
            title={project.title}
            className="h-full w-full"
            allow="autoplay; fullscreen; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <video
            src={project.videoUrl}
            controls
            autoPlay={autoPlay}
            playsInline
            className="h-full w-full object-cover"
          />
        )}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-lg border border-white/10",
        project.gradientClass,
        mode === "stage" ? "aspect-video w-full" : "h-52 w-full",
        className
      )}
    >
      {/* Studio grid and moving scan beam */}
      <div className="studio-grid pointer-events-none absolute inset-0 opacity-75" />
      <div
        className={cn(
          "pointer-events-none absolute inset-x-0 h-20 bg-gradient-to-b from-transparent via-primary/15 to-transparent",
          isPlaying ? "animate-motion-scan" : "opacity-0"
        )}
      />

      {/* Top HUD */}
      <div className="relative z-10 flex items-center justify-between p-3.5 text-[11px] font-medium uppercase tracking-widest text-foreground/85">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/65 px-2.5 py-1 backdrop-blur-sm">
          <span
            className={cn(
              "h-1.5 w-1.5 rounded-full",
              isPlaying ? "aurora-dot-glow animate-pulse" : "bg-white/35"
            )}
          />
          {isPlaying ? "Live Preview" : "Paused"}
        </span>
        <span className="rounded-full border border-white/15 bg-black/65 px-2.5 py-1 backdrop-blur-sm">
          {project.aspectRatio} • {project.duration}
        </span>
      </div>

      {/* Motion Visual Core */}
      <div className="relative z-10 flex h-[calc(100%-6.25rem)] flex-col items-center justify-center px-6 text-center">
        {project.motionStyle === "waveform" && (
          <div className="flex h-16 items-end gap-1.5">
            {[0.35, 0.8, 0.55, 1, 0.7, 0.9, 0.45, 0.85, 0.6, 0.95, 0.5].map(
              (height, idx) => (
                <span
                  key={idx}
                  style={{
                    height: `${height * 100}%`,
                    animationDelay: `${idx * 85}ms`,
                    animationPlayState: isPlaying ? "running" : "paused",
                  }}
                  className="w-1.5 origin-bottom rounded-full bg-primary animate-beat-bar"
                />
              )
            )}
          </div>
        )}

        {project.motionStyle === "kinetic" && (
          <div
            className={cn(
              "space-y-1 transition-transform duration-500",
              isPlaying && "animate-kinetic-drift"
            )}
          >
            <p className="font-display text-2xl font-bold uppercase tracking-[0.22em] text-foreground sm:text-3xl">
              NEON DRIFT
            </p>
            <p className="text-xs uppercase tracking-[0.42em] text-primary">
              KINETIC TYPE • 60 FPS
            </p>
          </div>
        )}

        {project.motionStyle === "product" && (
          <div
            className={cn(
              "relative flex items-center justify-center",
              isPlaying && "animate-kinetic-drift"
            )}
          >
            <div className="h-20 w-36 rounded-xl border border-white/15 bg-black/70 p-3 shadow-lg backdrop-blur-md">
              <div className="mb-2 flex gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                <span className="h-1.5 w-1.5 rounded-full bg-white/50" />
                <span className="h-1.5 w-1.5 rounded-full bg-white/25" />
              </div>
              <div className="h-2 w-20 rounded bg-primary" />
              <div className="mt-2 h-2 w-12 rounded bg-white/25" />
            </div>
            <Sparkles className="-ml-3 -mt-14 h-5 w-5 text-primary" />
          </div>
        )}

        {(project.motionStyle === "cinema" ||
          project.motionStyle === "reels" ||
          project.motionStyle === "identity") && (
          <div
            className={cn(
              "flex flex-col items-center gap-2",
              isPlaying && "animate-kinetic-drift"
            )}
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full border border-primary/40 bg-black/65 backdrop-blur-sm">
              <Film className="h-5 w-5 text-primary" />
            </div>
            <p className="font-display text-lg font-semibold tracking-tight text-foreground">
              {project.title}
            </p>
            <Badge variant="outline" className="bg-black/55 text-primary">
              {project.tag}
            </Badge>
          </div>
        )}
      </div>

      {/* Bottom Interactive Controls */}
      {mode === "stage" ? (
        <div className="relative z-10 flex items-center gap-3 border-t border-white/10 bg-black/75 px-4 py-2.5 backdrop-blur-md">
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="aurora-btn-primary h-8 w-8 rounded-full"
            onClick={() => setIsPlaying((prev) => !prev)}
            aria-label={isPlaying ? "Pause preview" : "Play preview"}
          >
            {isPlaying ? (
              <Pause className="h-3.5 w-3.5" />
            ) : (
              <Play className="ml-0.5 h-3.5 w-3.5" />
            )}
          </Button>
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(progress)}
            onChange={(e) => setProgress(Number(e.target.value))}
            aria-label="Preview timeline"
            className="h-1.5 flex-1 cursor-pointer appearance-none rounded-full bg-white/15 accent-primary"
          />
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="h-8 w-8 rounded-full text-muted-foreground hover:text-primary"
            onClick={() => {
              setProgress(0);
              setIsPlaying(true);
            }}
            aria-label="Restart preview"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </Button>
        </div>
      ) : (
        <div className="relative z-10 px-4 pb-3">
          <div className="h-1 w-full overflow-hidden rounded-full bg-white/15">
            <div
              className="h-full rounded-full bg-primary transition-all duration-150"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
