import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

interface AmbientLedStageProps {
  src: string;
  fallbackSrc?: string;
  poster?: string;
  transparent?: boolean;
  className?: string;
  videoClassName?: string;
}

/**
 * Unoccluded LED visual stage:
 * - Supports native alpha-channel WebM (`transparent=true`) for isolated floating elements
 * - Falls back to `mix-blend-screen` + radial mask for glow-based dark clips
 */
export function AmbientLedStage({
  src,
  fallbackSrc,
  poster,
  transparent = false,
  className,
  videoClassName,
}: AmbientLedStageProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const wrap = wrapRef.current;
    const vid = videoRef.current;
    if (!wrap || !vid) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reducedMotion) {
      vid.pause();
      return;
    }

    if (typeof IntersectionObserver === "undefined") {
      void vid.play().catch(() => {});
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          void vid.play().catch(() => {});
        } else {
          vid.pause();
        }
      },
      { rootMargin: "160px 0px", threshold: 0.02 }
    );

    observer.observe(wrap);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className={cn(
        "pointer-events-none select-none overflow-hidden",
        !transparent && "led-backdrop-mask mix-blend-screen",
        className
      )}
    >
      <video
        ref={videoRef}
        poster={poster}
        autoPlay
        loop
        muted
        playsInline
        preload="metadata"
        onCanPlay={() => setReady(true)}
        className={cn(
          "h-full w-full transition-opacity duration-700",
          transparent ? "object-contain" : "object-cover",
          ready ? "opacity-100" : "opacity-0",
          videoClassName
        )}
      >
        <source src={src} type={src.endsWith(".webm") ? "video/webm" : "video/mp4"} />
        {fallbackSrc && <source src={fallbackSrc} type="video/mp4" />}
      </video>
    </div>
  );
}
