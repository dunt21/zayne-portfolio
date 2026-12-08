import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

interface FieldMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  phase: number;
  warm: boolean;
}

function drawShinyStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  alpha: number,
  warm: boolean,
  flareStrength: number
) {
  const glowR = radius * 3.6;
  const grad = ctx.createRadialGradient(x, y, 0, x, y, glowR);
  grad.addColorStop(
    0,
    `rgba(255, 255, 255, ${Math.min(1, alpha * 1.15).toFixed(3)})`
  );
  grad.addColorStop(
    0.28,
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
  ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(1, alpha * 1.25).toFixed(3)})`;
  ctx.beginPath();
  ctx.arc(x, y, Math.max(0.95, radius * 0.48), 0, Math.PI * 2);
  ctx.fill();

  if (flareStrength > 0.3) {
    const arm = radius * (2.6 + flareStrength * 2.4);
    ctx.strokeStyle = `rgba(236, 253, 245, ${(alpha * flareStrength * 0.68).toFixed(3)})`;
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
 * Full-page ambient visual layer:
 * - Fewer, gleaming starlight particles with soft radial halos & cursor wake
 * - Drifting emerald ambient orbs with smooth cursor parallax
 * - Home-only ("/") Burn & Second Song ("Crusadez") LED loops;
 *   other routes showcase their own unoccluded LED visuals cleanly per page.
 */
export function AmbientMotionBackdrop() {
  const { pathname } = useLocation();
  const isHome = pathname === "/";

  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const burnWrapRef = useRef<HTMLDivElement>(null);
  const secondWrapRef = useRef<HTMLDivElement>(null);
  const burnVideoRef = useRef<HTMLVideoElement>(null);
  const secondVideoRef = useRef<HTMLVideoElement>(null);

  // Cursor-driven spotlight, orb parallax, and shiny starlight canvas
  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const finePointer = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    ).matches;

    let vw = window.innerWidth;
    let vh = window.innerHeight;
    let targetX = vw * 0.5;
    let targetY = vh * 0.35;
    let smoothX = targetX;
    let smoothY = targetY;
    let prevX = smoothX;
    let prevY = smoothY;
    let frameId = 0;

    const motes: FieldMote[] = [];
    const initMotes = () => {
      motes.length = 0;
      const count = vw < 768 ? 12 : 24;
      for (let i = 0; i < count; i += 1) {
        motes.push({
          x: Math.random() * vw,
          y: Math.random() * vh,
          vx: (Math.random() - 0.5) * 0.62,
          vy: (Math.random() - 0.5) * 0.58 - 0.1,
          radius: 1.7 + Math.random() * 2.1,
          alpha: 0.38 + Math.random() * 0.42,
          phase: Math.random() * Math.PI * 2,
          warm: i % 4 === 0,
        });
      }
    };

    const resize = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      canvas.width = Math.round(vw * dpr);
      canvas.height = Math.round(vh * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initMotes();
    };

    resize();

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      targetX = e.clientX;
      targetY = e.clientY;
    };

    window.addEventListener("resize", resize, { passive: true });
    if (finePointer) {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
    }

    const drawStatic = () => {
      ctx.clearRect(0, 0, vw, vh);
      for (let i = 0; i < motes.length; i += 1) {
        const m = motes[i];
        drawShinyStar(ctx, m.x, m.y, m.radius, m.alpha, m.warm, 0.7);
      }
    };

    if (reducedMotion) {
      drawStatic();
      return () => {
        window.removeEventListener("resize", resize);
        if (finePointer) {
          window.removeEventListener("pointermove", onPointerMove);
        }
      };
    }

    let time = 0;
    const tick = () => {
      time += 0.02;
      smoothX += (targetX - smoothX) * 0.09;
      smoothY += (targetY - smoothY) * 0.09;

      const velX = smoothX - prevX;
      const velY = smoothY - prevY;
      prevX = smoothX;
      prevY = smoothY;

      const normX = (smoothX / Math.max(1, vw) - 0.5) * 2;
      const normY = (smoothY / Math.max(1, vh) - 0.5) * 2;

      root.style.setProperty("--cursor-px", `${smoothX.toFixed(1)}px`);
      root.style.setProperty("--cursor-py", `${smoothY.toFixed(1)}px`);
      root.style.setProperty("--tilt-x", normX.toFixed(4));
      root.style.setProperty("--tilt-y", normY.toFixed(4));

      ctx.clearRect(0, 0, vw, vh);
      ctx.save();
      ctx.globalCompositeOperation = "lighter";

      const influenceRadius = vw < 768 ? 170 : 290;

      for (let i = 0; i < motes.length; i += 1) {
        const m = motes[i];
        m.x += m.vx + Math.sin(time * 0.85 + m.phase) * 0.34;
        m.y += m.vy + Math.cos(time * 0.78 + m.phase) * 0.3;

        let boost = 0;
        if (finePointer) {
          const dx = m.x - smoothX;
          const dy = m.y - smoothY;
          const dist = Math.hypot(dx, dy);
          if (dist < influenceRadius && dist > 1) {
            const strength = 1 - dist / influenceRadius;
            boost = strength * 0.5;
            m.x += velX * strength * 0.52 + (dx / dist) * strength * 1.35;
            m.y += velY * strength * 0.52 + (dy / dist) * strength * 1.35;

            ctx.strokeStyle = m.warm
              ? `rgba(253, 186, 116, ${(strength * 0.16).toFixed(3)})`
              : `rgba(110, 231, 183, ${(strength * 0.18).toFixed(3)})`;
            ctx.lineWidth = 0.85;
            ctx.beginPath();
            ctx.moveTo(m.x, m.y);
            ctx.lineTo(smoothX, smoothY);
            ctx.stroke();
          }
        }

        if (m.x < -18) m.x = vw + 18;
        if (m.x > vw + 18) m.x = -18;
        if (m.y < -18) m.y = vh + 18;
        if (m.y > vh + 18) m.y = -18;

        const twinkle = 0.5 + 0.5 * Math.sin(time * 2.2 + m.phase);
        const alpha = Math.min(0.95, m.alpha * (0.72 + twinkle * 0.32) + boost);
        drawShinyStar(
          ctx,
          m.x,
          m.y,
          m.radius + boost * 1.25,
          alpha,
          m.warm,
          Math.max(twinkle, boost * 1.4)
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
      }
    };
  }, []);

  // Viewport-gated playback for the Landing page Burn & Second Song LED backdrops
  useEffect(() => {
    if (!isHome) return;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reducedMotion || typeof IntersectionObserver === "undefined") return;

    const pairs = [
      { wrap: burnWrapRef.current, video: burnVideoRef.current },
      { wrap: secondWrapRef.current, video: secondVideoRef.current },
    ];

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const match = pairs.find((p) => p.wrap === entry.target);
          if (!match?.video) continue;
          if (entry.isIntersecting) {
            void match.video.play().catch(() => {});
          } else {
            match.video.pause();
          }
        }
      },
      { rootMargin: "220px 0px", threshold: 0.02 }
    );

    for (const pair of pairs) {
      if (pair.wrap) observer.observe(pair.wrap);
    }

    return () => observer.disconnect();
  }, [isHome]);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      style={
        {
          "--cursor-px": "50vw",
          "--cursor-py": "35vh",
          "--tilt-x": "0",
          "--tilt-y": "0",
        } as React.CSSProperties
      }
    >
      {/* Interactive Cursor-Reactive Aurora Spotlight */}
      <div
        className="fixed inset-0 z-0 transition-opacity duration-300"
        style={{
          background:
            "radial-gradient(760px circle at var(--cursor-px) var(--cursor-py), hsl(var(--primary) / 0.16), transparent 64%)",
        }}
      />

      {/* Full-Viewport Shiny Starlight Field */}
      <canvas ref={canvasRef} className="fixed inset-0 z-0 h-full w-full" />

      {/* Cursor-Reactive Drifting Ambient Orbs */}
      <div
        className="absolute -left-24 top-[24%] h-96 w-96 transition-transform duration-150 will-change-transform"
        style={{
          transform:
            "translate3d(calc(var(--tilt-x) * 68px), calc(var(--tilt-y) * 44px), 0)",
        }}
      >
        <div className="ambient-orb animate-ambient-drift h-full w-full rounded-full" />
      </div>
      <div
        className="absolute -right-24 top-[52%] h-[28rem] w-[28rem] transition-transform duration-150 will-change-transform"
        style={{
          transform:
            "translate3d(calc(var(--tilt-x) * -76px), calc(var(--tilt-y) * -48px), 0)",
        }}
      >
        <div className="ambient-orb ambient-orb-alt animate-ambient-drift-reverse h-full w-full rounded-full" />
      </div>
      <div
        className="absolute left-[12%] top-[78%] h-80 w-80 transition-transform duration-150 will-change-transform"
        style={{
          transform:
            "translate3d(calc(var(--tilt-x) * 58px), calc(var(--tilt-y) * -36px), 0)",
        }}
      >
        <div className="ambient-orb animate-ambient-drift h-full w-full rounded-full" />
      </div>

      {/* Landing Page Only: "Burn" & "Second Song (Crusadez)" LED Backdrops */}
      {isHome && (
        <>
          <div
            ref={burnWrapRef}
            className="led-backdrop-mask absolute -right-12 top-[30%] h-[360px] w-[600px] opacity-[0.34] mix-blend-screen transition-transform duration-200 will-change-transform sm:h-[420px] sm:w-[740px] lg:right-[2%] lg:h-[480px] lg:w-[860px]"
            style={{
              transform:
                "translate3d(calc(var(--tilt-x) * -58px), calc(var(--tilt-y) * 38px), 0)",
            }}
          >
            <video
              ref={burnVideoRef}
              src="/videos/ambient/led-burn-loop.mp4"
              poster="/images/projects/led-stage-visuals-burn-poster.webp"
              loop
              muted
              playsInline
              preload="none"
              className="h-full w-full scale-105 object-cover contrast-115"
            />
          </div>

          <div
            ref={secondWrapRef}
            className="absolute -left-12 top-[60%] h-[360px] w-[600px] opacity-[0.42] mix-blend-screen transition-transform duration-200 will-change-transform sm:h-[420px] sm:w-[740px] lg:left-[2%] lg:h-[480px] lg:w-[860px]"
            style={{
              transform:
                "translate3d(calc(var(--tilt-x) * 58px), calc(var(--tilt-y) * -38px), 0)",
            }}
          >
            <video
              ref={secondVideoRef}
              loop
              muted
              playsInline
              preload="none"
              className="h-full w-full scale-105 object-contain contrast-115"
            >
              <source src="/videos/ambient/led-second-clean.webm" type="video/webm" />
              <source src="/videos/ambient/led-second-loop.mp4" type="video/mp4" />
            </video>
          </div>
        </>
      )}
    </div>
  );
}
