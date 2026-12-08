import { useEffect, useRef } from "react";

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
  const glowR = radius * 2.4;
  const grad = ctx.createRadialGradient(x, y, 0, x, y, glowR);
  grad.addColorStop(
    0,
    `rgba(255, 255, 255, ${Math.min(1, alpha * 1.1).toFixed(3)})`
  );
  grad.addColorStop(
    0.3,
    warm
      ? `rgba(253, 186, 116, ${(alpha * 0.64).toFixed(3)})`
      : `rgba(110, 231, 183, ${(alpha * 0.72).toFixed(3)})`
  );
  grad.addColorStop(1, "rgba(5, 7, 6, 0)");

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, glowR, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(1, alpha * 1.15).toFixed(3)})`;
  ctx.beginPath();
  ctx.arc(x, y, Math.max(0.75, radius * 0.42), 0, Math.PI * 2);
  ctx.fill();

  if (flareStrength > 0.45) {
    const arm = radius * (1.8 + flareStrength * 1.4);
    ctx.strokeStyle = `rgba(236, 253, 245, ${(alpha * flareStrength * 0.52).toFixed(3)})`;
    ctx.lineWidth = 0.7;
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
 * - Petite, fewer gleaming starlight particles with smooth cursor wake
 * - Drifting emerald ambient orbs with responsive cursor parallax
 * (Section-specific LED visuals live directly inside their page sections so they
 *  never get clipped or hidden behind cards across mobile, tablet, or desktop.)
 */
export function AmbientMotionBackdrop() {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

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
      const count = vw < 768 ? 7 : 12;
      for (let i = 0; i < count; i += 1) {
        motes.push({
          x: Math.random() * vw,
          y: Math.random() * vh,
          vx: (Math.random() - 0.5) * 0.55,
          vy: (Math.random() - 0.5) * 0.5 - 0.08,
          radius: 1.0 + Math.random() * 0.9,
          alpha: 0.36 + Math.random() * 0.38,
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

      const influenceRadius = vw < 768 ? 150 : 250;

      for (let i = 0; i < motes.length; i += 1) {
        const m = motes[i];
        m.x += m.vx + Math.sin(time * 0.85 + m.phase) * 0.3;
        m.y += m.vy + Math.cos(time * 0.78 + m.phase) * 0.26;

        let boost = 0;
        if (finePointer) {
          const dx = m.x - smoothX;
          const dy = m.y - smoothY;
          const dist = Math.hypot(dx, dy);
          if (dist < influenceRadius && dist > 1) {
            const strength = 1 - dist / influenceRadius;
            boost = strength * 0.42;
            m.x += velX * strength * 0.48 + (dx / dist) * strength * 1.25;
            m.y += velY * strength * 0.48 + (dy / dist) * strength * 1.25;

            ctx.strokeStyle = m.warm
              ? `rgba(253, 186, 116, ${(strength * 0.14).toFixed(3)})`
              : `rgba(110, 231, 183, ${(strength * 0.16).toFixed(3)})`;
            ctx.lineWidth = 0.75;
            ctx.beginPath();
            ctx.moveTo(m.x, m.y);
            ctx.lineTo(smoothX, smoothY);
            ctx.stroke();
          }
        }

        if (m.x < -16) m.x = vw + 16;
        if (m.x > vw + 16) m.x = -16;
        if (m.y < -16) m.y = vh + 16;
        if (m.y > vh + 16) m.y = -16;

        const twinkle = 0.5 + 0.5 * Math.sin(time * 2.1 + m.phase);
        const alpha = Math.min(0.92, m.alpha * (0.72 + twinkle * 0.28) + boost);
        drawShinyStar(
          ctx,
          m.x,
          m.y,
          m.radius + boost * 0.75,
          alpha,
          m.warm,
          Math.max(twinkle, boost * 1.2)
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
            "radial-gradient(720px circle at var(--cursor-px) var(--cursor-py), hsl(var(--primary) / 0.14), transparent 64%)",
        }}
      />

      {/* Full-Viewport Petite Shiny Starlight Field */}
      <canvas ref={canvasRef} className="fixed inset-0 z-0 h-full w-full" />

      {/* Cursor-Reactive Drifting Ambient Orbs */}
      <div
        className="absolute -left-24 top-[22%] h-80 w-80 transition-transform duration-150 will-change-transform sm:h-96 sm:w-96"
        style={{
          transform:
            "translate3d(calc(var(--tilt-x) * 64px), calc(var(--tilt-y) * 42px), 0)",
        }}
      >
        <div className="ambient-orb animate-ambient-drift h-full w-full rounded-full" />
      </div>
      <div
        className="absolute -right-24 top-[54%] h-96 w-96 transition-transform duration-150 will-change-transform sm:h-[28rem] sm:w-[28rem]"
        style={{
          transform:
            "translate3d(calc(var(--tilt-x) * -72px), calc(var(--tilt-y) * -44px), 0)",
        }}
      >
        <div className="ambient-orb ambient-orb-alt animate-ambient-drift-reverse h-full w-full rounded-full" />
      </div>
      <div
        className="absolute left-[10%] top-[80%] h-72 w-72 transition-transform duration-150 will-change-transform sm:h-80 sm:w-80"
        style={{
          transform:
            "translate3d(calc(var(--tilt-x) * 54px), calc(var(--tilt-y) * -32px), 0)",
        }}
      >
        <div className="ambient-orb animate-ambient-drift h-full w-full rounded-full" />
      </div>
    </div>
  );
}
