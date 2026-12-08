import { useEffect, useMemo, useRef, useState } from "react";
import {
  ExternalLink,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";

import { LiveMotionStage } from "@/components/LiveMotionStage";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import type { ProjectItem, VideoQualityTier } from "@/data/projects";
import { cn } from "@/lib/utils";

interface ProjectPreviewDialogProps {
  project: ProjectItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const QUALITY_OPTIONS: Array<{ id: VideoQualityTier; label: string; title: string }> = [
  { id: "auto", label: "Auto", title: "Fast adaptive stream" },
  { id: "hd", label: "HD", title: "Crisp 1080p stream" },
  { id: "best", label: "Best", title: "Highest available master quality" },
];

function parseDurationToSeconds(duration: string): number {
  const parts = duration.split(":").map((part) => Number.parseInt(part, 10));
  if (parts.length === 2 && parts.every((n) => Number.isFinite(n))) {
    return Math.max(1, parts[0] * 60 + parts[1]);
  }
  if (parts.length === 3 && parts.every((n) => Number.isFinite(n))) {
    return Math.max(1, parts[0] * 3600 + parts[1] * 60 + parts[2]);
  }
  return 60;
}

function formatTime(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(clamped / 60);
  const seconds = clamped % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export function ProjectPreviewDialog({
  project,
  open,
  onOpenChange,
}: ProjectPreviewDialogProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const pendingSeekRef = useRef<{ time: number; shouldPlay: boolean } | null>(null);

  const [isPlaying, setIsPlaying] = useState(true);
  const [muted, setMuted] = useState(false);
  const [quality, setQuality] = useState<VideoQualityTier>("hd");
  const [currentTime, setCurrentTime] = useState(0);
  const [mediaDuration, setMediaDuration] = useState(60);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const fallbackDuration = useMemo(
    () => (project ? parseDurationToSeconds(project.duration) : 60),
    [project]
  );

  useEffect(() => {
    if (!project || !open) {
      videoRef.current?.pause();
      return;
    }
    setIsPlaying(true);
    setMuted(false);
    setQuality("hd");
    setCurrentTime(0);
    setMediaDuration(fallbackDuration);
    pendingSeekRef.current = null;
  }, [project?.slug, open, fallbackDuration, project]);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, []);

  useEffect(() => {
    if (
      !open ||
      !project ||
      project.mediaType !== "video" ||
      project.videoUrl ||
      !isPlaying
    ) {
      return;
    }
    const interval = window.setInterval(() => {
      setCurrentTime((prev) => (prev + 0.2 >= mediaDuration ? 0 : prev + 0.2));
    }, 200);
    return () => window.clearInterval(interval);
  }, [open, project, isPlaying, mediaDuration]);

  if (!project) return null;

  const isVideo = project.mediaType === "video";
  const activeVideoUrl = project.qualityUrls?.[quality] ?? project.videoUrl;
  const rawMediaUrl = project.imageUrl ?? project.pdfUrl ?? activeVideoUrl;
  const progressPercent =
    mediaDuration > 0
      ? Math.min(100, Math.max(0, (currentTime / mediaDuration) * 100))
      : 0;

  const handleTogglePlay = () => {
    const video = videoRef.current;
    if (activeVideoUrl && video) {
      if (video.paused) {
        void video.play();
        setIsPlaying(true);
      } else {
        video.pause();
        setIsPlaying(false);
      }
      return;
    }
    setIsPlaying((prev) => !prev);
  };

  const handleSeek = (nextPercent: number) => {
    const nextSeconds = (nextPercent / 100) * mediaDuration;
    setCurrentTime(nextSeconds);
    if (activeVideoUrl && videoRef.current) {
      videoRef.current.currentTime = nextSeconds;
    }
  };

  const handleQualityChange = (nextQuality: VideoQualityTier) => {
    if (nextQuality === quality) return;
    const video = videoRef.current;
    pendingSeekRef.current = {
      time: video ? video.currentTime : currentTime,
      shouldPlay: video ? !video.paused : isPlaying,
    };
    setQuality(nextQuality);
  };

  const handleToggleMute = () => {
    setMuted((prev) => {
      const next = !prev;
      if (videoRef.current) {
        videoRef.current.muted = next;
      }
      return next;
    });
  };

  const handleToggleFullscreen = async () => {
    const el = containerRef.current;
    if (!el) return;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await el.requestFullscreen();
      }
    } catch {
      // Fullscreen may be unavailable inside embedded contexts
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        hideClose
        className="max-w-4xl gap-0 rounded-[26px] border border-white/15 bg-[#050706] p-2.5 shadow-2xl sm:p-3"
      >
        <DialogTitle className="sr-only">{project.title}</DialogTitle>
        <DialogDescription className="sr-only">
          {project.description}
        </DialogDescription>

        <div ref={containerRef} className="flex flex-col bg-[#050706]">
          {/* Top Media Viewport */}
          <div className="relative aspect-video w-full overflow-hidden rounded-[20px] bg-black">
            <LiveMotionStage
              project={project}
              mode="stage"
              autoPlay
              minimal
              controlledPlaying={isPlaying}
              muted={muted}
              videoRef={videoRef}
              overrideVideoUrl={activeVideoUrl}
              onVideoLoadedMetadata={(video) => {
                if (pendingSeekRef.current) {
                  const { time, shouldPlay } = pendingSeekRef.current;
                  pendingSeekRef.current = null;
                  if (Number.isFinite(time) && time > 0) {
                    video.currentTime = time;
                  }
                  if (shouldPlay) {
                    void video.play().catch(() => {});
                  }
                }
              }}
              onVideoTimeUpdate={(time, duration) => {
                setCurrentTime(time);
                if (duration > 0) setMediaDuration(duration);
              }}
              onVideoEnded={() => setIsPlaying(false)}
              className="h-full w-full rounded-none border-0"
            />

            <button
              type="button"
              onClick={() => onOpenChange(false)}
              aria-label="Close preview"
              className="absolute right-3.5 top-3.5 z-30 flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-black/55 text-white/85 backdrop-blur-md transition hover:bg-black/80 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <X className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={handleToggleFullscreen}
              aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
              className="absolute bottom-3.5 right-3.5 z-30 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-black/55 text-foreground backdrop-blur-md transition hover:scale-105 hover:border-primary/60 hover:bg-primary hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              {isFullscreen ? (
                <Minimize2 className="h-4 w-4" />
              ) : (
                <Maximize2 className="h-4 w-4" />
              )}
            </button>
          </div>

          {/* Detached Bottom Control / Info Bar */}
          {isVideo ? (
            <div className="mt-2.5 flex flex-wrap items-center gap-3 rounded-[18px] border border-white/10 bg-[#101512] px-4 py-3 sm:flex-nowrap sm:gap-4 sm:px-5 sm:py-3.5">
              <button
                type="button"
                onClick={handleTogglePlay}
                aria-label={isPlaying ? "Pause video" : "Play video"}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:h-10 sm:w-10"
              >
                {isPlaying ? (
                  <Pause className="h-4 w-4 fill-current" />
                ) : (
                  <Play className="ml-0.5 h-4 w-4 fill-current" />
                )}
              </button>

              <span className="min-w-[40px] text-xs font-medium tabular-nums text-foreground/90 sm:text-sm">
                {formatTime(currentTime)}
              </span>

              <div className="relative flex h-6 min-w-[110px] flex-1 items-center">
                <div className="h-[2px] w-full rounded-full bg-white/20">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary shadow-[0_0_8px_rgba(110,231,183,0.65)]"
                  style={{ left: `${progressPercent}%` }}
                />
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={0.1}
                  value={progressPercent}
                  onChange={(e) => handleSeek(Number(e.target.value))}
                  aria-label="Seek video timeline"
                  className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                />
              </div>

              <span className="min-w-[40px] text-right text-xs font-medium tabular-nums text-muted-foreground sm:text-sm">
                {formatTime(mediaDuration)}
              </span>

              {/* Resolution / Quality Switcher */}
              <div
                role="group"
                aria-label="Video playback quality"
                className="flex items-center rounded-full border border-white/10 bg-black/50 p-0.5"
              >
                {QUALITY_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    title={opt.title}
                    onClick={() => handleQualityChange(opt.id)}
                    aria-pressed={quality === opt.id}
                    className={cn(
                      "rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors",
                      quality === opt.id
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleToggleMute}
                aria-label={muted ? "Unmute audio" : "Mute audio"}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-foreground/85 transition hover:bg-white/10 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                {muted ? (
                  <VolumeX className="h-4 w-4" />
                ) : (
                  <Volume2 className="h-4 w-4" />
                )}
              </button>
            </div>
          ) : (
            <div className="mt-2.5 flex items-center justify-between gap-4 rounded-[18px] border border-white/10 bg-[#101512] px-5 py-3.5">
              <div className="min-w-0">
                <p className="truncate font-display text-sm font-semibold text-foreground sm:text-base">
                  {project.subCategory}
                </p>
                <p className="text-xs text-muted-foreground">
                  {project.aspectRatio} &bull; {project.duration}
                </p>
              </div>

              {rawMediaUrl && (
                <a
                  href={rawMediaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-primary px-4 py-1.5 text-xs font-semibold text-primary-foreground transition hover:brightness-105"
                >
                  Open File
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
