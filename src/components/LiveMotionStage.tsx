import { useEffect, useRef, useState, type RefObject } from "react";
import { AlertCircle, FileText, Film, Loader2, Pause, Play, RotateCcw, Sparkles } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { ProjectItem } from "@/data/projects";
import { cn } from "@/lib/utils";

interface LiveMotionStageProps {
  project: ProjectItem;
  mode?: "card" | "stage";
  autoPlay?: boolean;
  priority?: boolean;
  className?: string;
  minimal?: boolean;
  controlledPlaying?: boolean;
  muted?: boolean;
  videoRef?: RefObject<HTMLVideoElement | null>;
  overrideVideoUrl?: string;
  onVideoLoadedMetadata?: (video: HTMLVideoElement) => void;
  onVideoTimeUpdate?: (currentSeconds: number, durationSeconds: number) => void;
  onVideoEnded?: () => void;
}

const ACTIVE_PREVIEW_EVENT = "zayne:active-preview";

function canHoverPlayPreview(): boolean {
  if (typeof window === "undefined") return false;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  return !reducedMotion && finePointer;
}

/**
 * High-performance media stage:
 * - Card mode: renders lightweight WebP thumbnails on initial load and lazily streams
 *   lightweight preview clips only during fine-pointer hover while pausing offscreen.
 * - Stage mode: loads full-length Cloudinary video on demand with poster, loader, and fallback.
 */
export function LiveMotionStage({
  project,
  mode = "stage",
  autoPlay = mode === "stage",
  priority = false,
  className,
  minimal = false,
  controlledPlaying,
  muted = false,
  videoRef,
  overrideVideoUrl,
  onVideoLoadedMetadata,
  onVideoTimeUpdate,
  onVideoEnded,
}: LiveMotionStageProps) {
  const stageContainerRef = useRef<HTMLDivElement>(null);
  const internalVideoRef = useRef<HTMLVideoElement>(null);

  const [internalPlaying, setInternalPlaying] = useState(autoPlay);
  const [hoverClipActive, setHoverClipActive] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [mediaError, setMediaError] = useState(false);
  const [progress, setProgress] = useState(18);

  const isPlaying = controlledPlaying ?? internalPlaying;
  const activeVideoRef = videoRef ?? internalVideoRef;

  useEffect(() => {
    setInternalPlaying(autoPlay);
    setProgress(18);
    setMediaError(false);
    setIsBuffering(false);
  }, [project.slug, autoPlay]);

  // Trigger lightweight card preview clip only when hovered on non-touch devices
  useEffect(() => {
    if (mode !== "card" || project.mediaType !== "video") return;
    if (autoPlay && canHoverPlayPreview()) {
      setHoverClipActive(true);
      window.dispatchEvent(
        new CustomEvent(ACTIVE_PREVIEW_EVENT, { detail: project.slug })
      );
      return;
    }
    setHoverClipActive(false);
    internalVideoRef.current?.pause();
  }, [autoPlay, mode, project.mediaType, project.slug]);

  // Enforce single active video playback across cards/modals
  useEffect(() => {
    const onAnotherActive = (event: Event) => {
      const custom = event as CustomEvent<string>;
      if (custom.detail !== project.slug) {
        if (mode === "card") {
          setHoverClipActive(false);
          internalVideoRef.current?.pause();
        }
      }
    };
    window.addEventListener(ACTIVE_PREVIEW_EVENT, onAnotherActive);
    return () => window.removeEventListener(ACTIVE_PREVIEW_EVENT, onAnotherActive);
  }, [mode, project.slug]);

  // Pause active video immediately when card/stage leaves the viewport
  useEffect(() => {
    const target = stageContainerRef.current;
    if (!target || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) {
          if (mode === "card") {
            setHoverClipActive(false);
          }
          activeVideoRef.current?.pause();
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [mode, activeVideoRef]);

  useEffect(() => {
    if (mode !== "card" || !hoverClipActive) return;
    const vid = internalVideoRef.current;
    if (!vid) return;
    void vid.play().catch(() => {});
  }, [hoverClipActive, mode]);

  useEffect(() => {
    if (minimal || !isPlaying || project.videoUrl || project.imageUrl || project.pdfUrl) {
      return;
    }
    const timer = window.setInterval(() => {
      setProgress((prev) => (prev >= 100 ? 0 : prev + 1.25));
    }, 120);
    return () => window.clearInterval(timer);
  }, [minimal, isPlaying, project.videoUrl, project.imageUrl, project.pdfUrl]);

  // 1. Hi-res Image Artwork (Branding, Cover Arts, Flyers)
  if (project.mediaType === "image" && project.imageUrl) {
    return (
      <div
        ref={stageContainerRef}
        className={cn(
          "relative overflow-hidden rounded-lg border border-white/10 bg-[#070a08]",
          mode === "stage" ? "aspect-video w-full" : "h-52 w-full",
          className
        )}
      >
        <img
          src={mode === "stage" ? project.imageUrl : project.thumbnail}
          srcSet={mode === "stage" ? project.imageSrcSet : undefined}
          sizes={
            mode === "stage"
              ? "(max-width: 1024px) 92vw, 896px"
              : "(max-width: 768px) 92vw, 380px"
          }
          width={project.width}
          height={project.height}
          alt={project.title}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          onError={() => setMediaError(true)}
          className={cn(
            "h-full w-full transition-transform duration-500",
            mode === "stage"
              ? "object-contain"
              : "object-cover group-hover:scale-[1.03]"
          )}
        />
        {mediaError && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-card/90 p-4 text-center text-xs text-muted-foreground">
            <AlertCircle className="h-5 w-5 text-primary" />
            <span>Unable to load image preview.</span>
          </div>
        )}
      </div>
    );
  }

  // 2. Vector Logo PDF
  if (project.mediaType === "pdf" && project.pdfUrl) {
    if (mode === "stage") {
      return (
        <div
          ref={stageContainerRef}
          className={cn(
            "relative aspect-video w-full overflow-hidden rounded-lg border border-white/15 bg-white",
            className
          )}
        >
          <iframe
            src={`${project.pdfUrl}#view=FitH`}
            title={project.title}
            className="h-full w-full border-0"
          />
        </div>
      );
    }

    return (
      <div
        ref={stageContainerRef}
        className={cn(
          "relative flex h-52 w-full flex-col items-center justify-center overflow-hidden rounded-lg border border-white/10 p-6 text-center",
          project.gradientClass,
          className
        )}
      >
        <div className="studio-grid pointer-events-none absolute inset-0 opacity-65" />
        <div className="relative z-10 flex h-14 w-14 items-center justify-center rounded-2xl border border-primary/40 bg-black/70 text-primary shadow-lg">
          <FileText className="h-6 w-6" />
        </div>
        <p className="relative z-10 mt-3 font-display text-sm font-semibold text-foreground">
          {project.subCategory}
        </p>
        <span className="relative z-10 mt-1 text-[11px] font-medium uppercase tracking-widest text-primary">
          Vector Brand Sheet &bull; PDF
        </span>
      </div>
    );
  }

  // 3. Real Video Asset (WebP thumbnail at rest; lightweight hover preview on card; full stream in modal/detail)
  if (project.videoUrl || project.previewVideoUrl) {
    const streamUrl = overrideVideoUrl ?? project.videoUrl ?? project.previewVideoUrl;
    const isEmbed = Boolean(
      streamUrl &&
        (streamUrl.includes("youtube.com/embed") ||
          streamUrl.includes("player.vimeo.com"))
    );

    if (mode === "card") {
      return (
        <div
          ref={stageContainerRef}
          className={cn(
            "relative h-52 w-full overflow-hidden rounded-lg border border-white/10 bg-black",
            className
          )}
        >
          <img
            src={project.thumbnail}
            alt={project.title}
            width={project.width}
            height={project.height}
            loading={priority ? "eager" : "lazy"}
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />

          {hoverClipActive && project.previewVideoUrl && (
            <video
              ref={internalVideoRef}
              poster={project.thumbnail}
              preload="none"
              muted
              loop
              playsInline
              onError={() => setHoverClipActive(false)}
              className="absolute inset-0 z-10 h-full w-full object-cover"
            >
              {project.animationUrl && (
                <source src={project.animationUrl} type="video/webm" />
              )}
              <source src={project.previewVideoUrl} type="video/mp4" />
            </video>
          )}

          <span className="pointer-events-none absolute bottom-2.5 left-2.5 z-20 rounded-full border border-white/15 bg-black/65 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-foreground/90 backdrop-blur-sm">
            {project.subCategory}
          </span>
        </div>
      );
    }

    return (
      <div
        ref={stageContainerRef}
        className={cn(
          "relative aspect-video w-full overflow-hidden rounded-lg border border-aurora-mint/25 bg-black",
          className
        )}
      >
        {isEmbed ? (
          <iframe
            src={streamUrl}
            title={project.title}
            className="h-full w-full"
            allow="autoplay; fullscreen; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <>
            <video
              ref={activeVideoRef}
              src={streamUrl}
              poster={project.posterImage}
              controls={!minimal}
              autoPlay={autoPlay}
              muted={muted}
              preload="auto"
              playsInline
              onLoadStart={() => setIsBuffering(true)}
              onWaiting={() => setIsBuffering(true)}
              onLoadedMetadata={(e) => onVideoLoadedMetadata?.(e.currentTarget)}
              onCanPlay={() => setIsBuffering(false)}
              onPlaying={() => setIsBuffering(false)}
              onError={() => {
                setIsBuffering(false);
                setMediaError(true);
              }}
              onTimeUpdate={(e) => {
                const video = e.currentTarget;
                if (onVideoTimeUpdate && Number.isFinite(video.duration)) {
                  onVideoTimeUpdate(video.currentTime, video.duration);
                }
              }}
              onEnded={onVideoEnded}
              className="h-full w-full bg-black object-contain"
            />
            {isBuffering && !mediaError && (
              <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-black/35">
                <Loader2 className="h-7 w-7 animate-spin text-primary" />
              </div>
            )}
            {mediaError && (
              <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-2 bg-black/85 p-6 text-center text-sm text-muted-foreground">
                <AlertCircle className="h-6 w-6 text-primary" />
                <p>Video stream could not be loaded right now.</p>
                {project.previewVideoUrl && (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setMediaError(false);
                      if (activeVideoRef.current && project.previewVideoUrl) {
                        activeVideoRef.current.src = project.previewVideoUrl;
                        void activeVideoRef.current.play().catch(() => {});
                      }
                    }}
                  >
                    Play Lightweight Preview
                  </Button>
                )}
              </div>
            )}
          </>
        )}
      </div>
    );
  }

  // Fallback Interactive Motion Stage
  return (
    <div
      ref={stageContainerRef}
      className={cn(
        "group relative overflow-hidden rounded-lg border border-white/10",
        project.gradientClass,
        mode === "stage" ? "aspect-video w-full" : "h-52 w-full",
        className
      )}
    >
      <div className="studio-grid pointer-events-none absolute inset-0 opacity-75" />
      <div
        className={cn(
          "pointer-events-none absolute inset-x-0 h-20 bg-gradient-to-b from-transparent via-primary/15 to-transparent",
          isPlaying ? "animate-motion-scan" : "opacity-0"
        )}
      />

      {!minimal && (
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
      )}

      <div
        className={cn(
          "relative z-10 flex flex-col items-center justify-center px-6 text-center",
          minimal ? "h-full" : "h-[calc(100%-6.25rem)]"
        )}
      >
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
              {project.title}
            </p>
            <p className="text-xs uppercase tracking-[0.42em] text-primary">
              {project.subCategory} • 60 FPS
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

      {!minimal &&
        (mode === "stage" ? (
          <div className="relative z-10 flex items-center gap-3 border-t border-white/10 bg-black/75 px-4 py-2.5 backdrop-blur-md">
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className="aurora-btn-primary h-8 w-8 rounded-full"
              onClick={() => setInternalPlaying((prev) => !prev)}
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
                setInternalPlaying(true);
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
        ))}
    </div>
  );
}
