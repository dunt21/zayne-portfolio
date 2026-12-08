import { useEffect, useRef, useState } from "react";

import { HERO_MEDIA } from "@/data/hero";
import { cn } from "@/lib/utils";

interface HeroSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
  warm: boolean;
}

/**
 * Draw a shiny luminous starlight mote with a soft outer aura, crisp
 * specular core, and delicate 4-point sparkle rays on peak twinkle.
 */
function drawShinyStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  alpha: number,
  warm: boolean,
  flareStrength: number
) {
  const glowR = radius * 3.4;
  const grad = ctx.createRadialGradient(x, y, 0, x, y, glowR);
  grad.addColorStop(0, `rgba(255, 255, 255, ${Math.min(1, alpha * 1.15).toFixed(3)})`);
  grad.addColorStop(
    0.3,
    warm
      ? `rgba(253, 186, 116, ${(alpha * 0.72).toFixed(3)})`
      : `rgba(110, 231, 183, ${(alpha * 0.78).toFixed(3)})`
  );
  grad.addColorStop(
    0.65,
    warm
      ? `rgba(251, 146, 60, ${(alpha * 0.22).toFixed(3)})`
      : `rgba(16, 185, 129, ${(alpha * 0.24).toFixed(3)})`
  );
  grad.addColorStop(1, "rgba(5, 7, 6, 0)");

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, glowR, 0, Math.PI * 2);
  ctx.fill();

  // Sharp specular gleam center
  ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(1, alpha * 1.2).toFixed(3)})`;
  ctx.beginPath();
  ctx.arc(x, y, Math.max(0.9, radius * 0.48), 0, Math.PI * 2);
  ctx.fill();

  // 4-point star glint rays
  if (flareStrength > 0.35) {
    const arm = radius * (2.6 + flareStrength * 2.2);
    ctx.strokeStyle = `rgba(236, 253, 245, ${(alpha * flareStrength * 0.65).toFixed(3)})`;
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(x - arm, y);
    ctx.lineTo(x + arm, y);
    ctx.moveTo(x, y - arm);
    ctx.lineTo(x, y + arm);
    ctx.stroke();
  }
}

/**
 * Animated Hero Stage Backdrop:
 * - Smooth fade-and-scale mount reveal
 * - Cursor-reactive parallax over the mirrored aurora circles (`hero-bg`)
 * - Animated rotating glowing eclipse rings & pulsing center light horizon
 * - Embedded "Burn" LED stage visual (`led-burn-loop.mp4`) fading in smoothly
 * - Sparse shiny rising starlight particles reactive to cursor movement
 */
export function HeroAuroraStage() {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const burnRef = useRef<HTMLVideoElement>(null);
  const [burnReady, setBurnReady] = useState(false);

  // Viewport-gated Burn LED video playback in Hero
  useEffect(() => {
    const vid = burnRef.current;
    const stage = stageRef.current;
    if (!vid || !stage) return;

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
      { threshold: 0.05 }
    );

    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  // Sparse shiny starlight particles reactive to Hero cursor
  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const finePointer = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    ).matches;

    let w = stage.clientWidth || window.innerWidth;
    let h = stage.clientHeight || window.innerHeight;
    let pointerX = w * 0.5;
    let pointerY = h * 0.5;
    let smoothX = pointerX;
    let smoothY = pointerY;
    let prevX = smoothX;
    let prevY = smoothY;
    let pointerInside = false;
    let frameId = 0;

    const sparks: HeroSpark[] = [];
    const initSparks = () => {
      sparks.length = 0;
      const count = w < 768 ? 10 : 18;
      for (let i = 0; i < count; i += 1) {
        sparks.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.4,
          vy: -(0.32 + Math.random() * 0.72),
          size: 1.8 + Math.random() * 1.9,
          alpha: 0.42 + Math.random() * 0.42,
          phase: Math.random() * Math.PI * 2,
          warm: i % 3 === 0,
        });
      }
    };

    const resize = () => {
      w = stage.clientWidth || window.innerWidth;
      h = stage.clientHeight || window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initSparks();
    };

    resize();

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const rect = stage.getBoundingClientRect();
      pointerX = e.clientX - rect.left;
      pointerY = e.clientY - rect.top;
      pointerInside = true;
    };

    const onPointerLeave = () => {
      pointerInside = false;
    };

    window.addEventListener("resize", resize, { passive: true });
    if (finePointer) {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      stage.addEventListener("pointerleave", onPointerLeave);
    }

    if (reducedMotion) {
      ctx.clearRect(0, 0, w, h);
      for (const s of sparks) {
        drawShinyStar(ctx, s.x, s.y, s.size, s.alpha, s.warm, 0.7);
      }
      return () => {
        window.removeEventListener("resize", resize);
        if (finePointer) {
          window.removeEventListener("pointermove", onPointerMove);
          stage.removeEventListener("pointerleave", onPointerLeave);
        }
      };
    }

    let time = 0;
    const tick = () => {
      time += 0.02;
      smoothX += (pointerX - smoothX) * 0.09;
      smoothY += (pointerY - smoothY) * 0.09;
      const velX = smoothX - prevX;
      const velY = smoothY - prevY;
      prevX = smoothX;
      prevY = smoothY;

      ctx.clearRect(0, 0, w, h);
      ctx.save();
      ctx.globalCompositeOperation = "lighter";

      const radius = w < 768 ? 140 : 250;

      for (let i = 0; i < sparks.length; i += 1) {
        const s = sparks[i];
        s.x += s.vx + Math.sin(time * 1.25 + s.phase) * 0.34;
        s.y += s.vy;

        let boost = 0;
        if (finePointer && pointerInside) {
          const dx = s.x - smoothX;
          const dy = s.y - smoothY;
          const dist = Math.hypot(dx, dy);
          if (dist < radius && dist > 1) {
            const strength = 1 - dist / radius;
            boost = strength * 0.45;
            s.x += velX * strength * 0.48 + (dx / dist) * strength * 1.35;
            s.y += velY * strength * 0.42 + (dy / dist) * strength * 1.05;
          }
        }

        if (s.y < -16) {
          s.y = h + 16;
          s.x = Math.random() * w;
        }
        if (s.x < -16) s.x = w + 16;
        if (s.x > w + 16) s.x = -16;

        const twinkle = 0.55 + 0.45 * Math.sin(time * 2.4 + s.phase);
        const alpha = Math.min(0.95, s.alpha * (0.7 + twinkle * 0.35) + boost);
        drawShinyStar(
          ctx,
          s.x,
          s.y,
          s.size + boost * 1.2,
          alpha,
          s.warm,
          Math.max(twinkle, boost * 1.5)
        );
      }

      ctx.restore();
      frameId = window.requestAnimationFrame(tick);
    };

    frameId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener("resize", resize);
      if (finePointer) {
        window.removeEventListener("pointermove", onPointerMove);
        stage.removeEventListener("pointerleave", onPointerLeave);
      }
    };
  }, []);

  return (
    <div
      ref={stageRef}
      aria-hidden="true"
      className="animate-hero-stage-mount pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* Layer 1: Mirrored Aurora Circles Backdrop with Cursor Parallax & Drift */}
      <img
        src={HERO_MEDIA.backgroundUrl}
        srcSet={HERO_MEDIA.backgroundSrcSet}
        sizes="100vw"
        width={HERO_MEDIA.backgroundWidth}
        height={HERO_MEDIA.backgroundHeight}
        loading="eager"
        decoding="async"
        alt=""
        className="hero-bg-image-fade animate-hero-aurora-breathe absolute inset-0 h-full w-full object-cover object-center opacity-90 transition-transform duration-150 will-change-transform"
        style={{
          transform:
            "translate3d(calc(var(--hx) * -36px), calc(var(--hy) * -22px), 0) scale(1.1)",
        }}
      />

      {/* Layer 2: Burn LED Visual Fading In Smoothly Behind Portrait & Aurora Horizon */}
      <div
        className="hero-burn-mask absolute inset-0 mix-blend-screen transition-transform duration-200 will-change-transform"
        style={{
          transform:
            "translate3d(calc(var(--hx) * 42px), calc(var(--hy) * 24px), 0) scale(1.12)",
        }}
      >
        <video
          ref={burnRef}
          src="/videos/ambient/led-burn-loop.mp4"
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          onCanPlay={() => setBurnReady(true)}
          className={cn(
            "h-full w-full object-cover object-center saturate-110 contrast-115 transition-opacity duration-1000 ease-out",
            burnReady ? "opacity-[0.38]" : "opacity-0"
          )}
        />
      </div>

      {/* Layer 3: Animated Moving Aurora Eclipse Circles Aligned Over Backdrop */}
      <div
        className="absolute inset-0 flex items-center justify-center transition-transform duration-150 will-change-transform"
        style={{
          transform:
            "translate3d(calc(var(--hx) * -24px), calc(var(--hy) * -14px), 0)",
        }}
      >
        <svg
          viewBox="0 0 1200 780"
          className="h-[118%] w-[118%] max-w-none overflow-visible opacity-90"
          fill="none"
        >
          <defs>
            <linearGradient
              id="heroAuroraTop"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#ecfdf5" stopOpacity="0" />
              <stop offset="48%" stopColor="#ecfdf5" stopOpacity="0.88" />
              <stop offset="72%" stopColor="#6ee7b7" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#6ee7b7" stopOpacity="0" />
            </linearGradient>

            <linearGradient
              id="heroAuroraBottom"
              x1="100%"
              y1="0%"
              x2="0%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#6ee7b7" stopOpacity="0" />
              <stop offset="50%" stopColor="#6ee7b7" stopOpacity="0.92" />
              <stop offset="78%" stopColor="#a7f3d0" stopOpacity="0.38" />
              <stop offset="100%" stopColor="#050706" stopOpacity="0" />
            </linearGradient>

            <radialGradient id="heroSeamFlare" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ecfdf5" stopOpacity="0.72" />
              <stop offset="35%" stopColor="#6ee7b7" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#6ee7b7" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Upper Aurora Circle — Rotating Light Arcs */}
          <g transform="translate(600 185)">
            <g className="hero-circle-spin">
              <circle
                cx="0"
                cy="0"
                r="198"
                stroke="url(#heroAuroraTop)"
                strokeWidth="2.4"
                strokeDasharray="380 260 120 260"
              />
              <circle
                cx="0"
                cy="0"
                r="142"
                stroke="#ecfdf5"
                strokeWidth="1"
                strokeDasharray="18 28"
                opacity="0.32"
              />
              <circle cx="0" cy="198" r="3.5" fill="#ecfdf5" opacity="0.85" />
            </g>
          </g>

          {/* Lower Aurora Circle — Counter-Rotating Emerald Arcs */}
          <g transform="translate(600 585)">
            <g className="hero-circle-spin-reverse">
              <circle
                cx="0"
                cy="0"
                r="198"
                stroke="url(#heroAuroraBottom)"
                strokeWidth="2.6"
                strokeDasharray="410 240 90 260"
              />
              <circle
                cx="0"
                cy="0"
                r="142"
                stroke="#6ee7b7"
                strokeWidth="1.1"
                strokeDasharray="14 24"
                opacity="0.38"
              />
              <circle cx="0" cy="-198" r="3.5" fill="#6ee7b7" opacity="0.9" />
            </g>
          </g>

          {/* Center Horizon Flare Where the Two Circles Kiss */}
          <ellipse
            cx="600"
            cy="386"
            rx="240"
            ry="34"
            fill="url(#heroSeamFlare)"
            className="animate-pulse-slow"
          />

          {/* Wide Studio Reticle Rings Orbiting Behind Zayne's Portrait */}
          <g transform="translate(600 450)">
            <g className="orbit-spin-slow">
              <circle
                cx="0"
                cy="0"
                r="310"
                stroke="#6ee7b7"
                strokeWidth="1"
                strokeDasharray="120 90 24 110"
                opacity="0.28"
              />
              <circle cx="310" cy="0" r="3" fill="#6ee7b7" opacity="0.8" />
            </g>
            <g className="orbit-spin-reverse">
              <circle
                cx="0"
                cy="0"
                r="252"
                stroke="#fde68a"
                strokeWidth="0.9"
                strokeDasharray="65 80 18 95"
                opacity="0.22"
              />
              <circle cx="-252" cy="0" r="2.5" fill="#fde68a" opacity="0.75" />
            </g>
          </g>
        </svg>
      </div>

      {/* Layer 4: Shiny Rising Starlight Sparks */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

      {/* Vignette Readability Overlay */}
      <div className="hero-bg-overlay absolute inset-0" />
    </div>
  );
}
