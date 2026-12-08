import { useEffect, useRef } from "react";

export type SphereVariant =
  | "shell"
  | "vortex"
  | "ribbon"
  | "beacon"
  | "lens"
  | "cut";

interface ParticleSphereProps {
  variant: SphereVariant;
  active?: boolean;
  size?: number;
  className?: string;
}

interface SpherePoint {
  phi: number;
  theta: number;
  radiusJitter: number;
  size: number;
  phase: number;
  band: number;
}

function createPoints(count: number, seedOffset: number): SpherePoint[] {
  const points: SpherePoint[] = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < count; i += 1) {
    const t = (i + 0.5) / count;
    const y = 1 - 2 * t;
    const phi = Math.acos(Math.max(-1, Math.min(1, y)));
    const theta = goldenAngle * i + seedOffset;

    const hashA = Math.sin((i + 1) * 12.9898 + seedOffset * 7.13) * 43758.5453;
    const fracA = hashA - Math.floor(hashA);
    const hashB = Math.sin((i + 1) * 78.233 + seedOffset * 3.91) * 19341.123;
    const fracB = hashB - Math.floor(hashB);

    points.push({
      phi,
      theta,
      radiusJitter: 0.84 + fracA * 0.24,
      size: 0.85 + fracB * 1.65,
      phase: fracA * Math.PI * 2,
      band: i % 3,
    });
  }

  return points;
}

const VARIANT_SEEDS: Record<SphereVariant, number> = {
  shell: 0.4,
  vortex: 1.7,
  ribbon: 2.9,
  beacon: 4.1,
  lens: 5.3,
  cut: 6.5,
};

/**
 * Animated 3D particle-swarm sphere inspired by bioluminescent & holographic
 * dot spheres, shaded in obsidian, ice-white, and emerald-mint.
 */
export function ParticleSphere({
  variant,
  active = false,
  size = 112,
  className,
}: ParticleSphereProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const activeRef = useRef(active);
  activeRef.current = active;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(size * dpr);
    canvas.height = Math.round(size * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const points = createPoints(136, VARIANT_SEEDS[variant]);
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let visible = true;
    let frameId = 0;
    let lastTime = performance.now();
    let clock = VARIANT_SEEDS[variant] * 2.5;

    const observer =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            ([entry]) => {
              visible = entry.isIntersecting;
            },
            { threshold: 0.05 }
          )
        : null;
    observer?.observe(canvas);

    const drawFrame = (timeSec: number) => {
      const cx = size * 0.5;
      const cy = size * 0.5;
      const baseRadius = size * 0.35;
      const isLit = activeRef.current;

      ctx.clearRect(0, 0, size, size);

      // Soft dark core + emerald rim bloom
      const coreGrad = ctx.createRadialGradient(
        cx - baseRadius * 0.2,
        cy - baseRadius * 0.25,
        baseRadius * 0.08,
        cx,
        cy,
        baseRadius * 1.28
      );
      coreGrad.addColorStop(
        0,
        isLit ? "rgba(167, 243, 208, 0.22)" : "rgba(110, 231, 183, 0.12)"
      );
      coreGrad.addColorStop(
        0.55,
        isLit ? "rgba(16, 185, 129, 0.14)" : "rgba(16, 185, 129, 0.06)"
      );
      coreGrad.addColorStop(1, "rgba(5, 7, 6, 0)");

      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, baseRadius * 1.28, 0, Math.PI * 2);
      ctx.fill();

      // Subtle dark glass sphere silhouette so particles pop cleanly
      ctx.fillStyle = "rgba(6, 10, 8, 0.72)";
      ctx.beginPath();
      ctx.arc(cx, cy, baseRadius * 0.98, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.globalCompositeOperation = "lighter";

      const rotY = timeSec * (variant === "vortex" ? 0.62 : 0.42);
      const rotX =
        Math.sin(timeSec * 0.35 + VARIANT_SEEDS[variant]) * 0.42 +
        (variant === "ribbon" ? 0.55 : 0.24);
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);

      for (let i = 0; i < points.length; i += 1) {
        const pt = points[i];

        // Organic fluid wave distortion inspired by swarming particle spheres
        const wave =
          variant === "vortex" || variant === "ribbon"
            ? Math.sin(pt.phi * 3.4 + timeSec * 1.35 + pt.phase) * 0.24
            : Math.sin(pt.theta * 2.5 + timeSec * 1.05 + pt.phase) * 0.14;

        const theta =
          pt.theta +
          timeSec * (0.28 + pt.band * 0.12) +
          (variant === "ribbon" ? Math.sin(pt.phi * 2 + timeSec) * 0.35 : 0);
        const phi = Math.max(
          0.08,
          Math.min(Math.PI - 0.08, pt.phi + wave * 0.32)
        );

        const radialPulse =
          pt.radiusJitter +
          Math.sin(timeSec * 1.5 + pt.phase) * (isLit ? 0.06 : 0.035);

        const x0 = Math.sin(phi) * Math.cos(theta) * radialPulse;
        const y0 = Math.cos(phi) * radialPulse;
        const z0 = Math.sin(phi) * Math.sin(theta) * radialPulse;

        // Rotate around Y then X
        const x1 = x0 * cosY - z0 * sinY;
        const z1 = x0 * sinY + z0 * cosY;
        const y2 = y0 * cosX - z1 * sinX;
        const z2 = y0 * sinX + z1 * cosX;

        const perspective = 1 / (2.4 - z2 * 0.65);
        const px = cx + x1 * baseRadius * 2.02 * perspective;
        const py = cy + y2 * baseRadius * 2.02 * perspective;

        // Fresnel limb highlight so edges glow denser like Image 2 & 3
        const depthAlpha = Math.max(0.14, Math.min(1, (z2 + 1.15) * 0.48));
        const rimBoost = Math.min(1, Math.hypot(x1, y2) * 0.95);
        const alpha =
          depthAlpha *
          (0.42 + rimBoost * 0.58) *
          (isLit ? 1 : 0.84);

        const dotRadius =
          pt.size * (0.62 + perspective * 0.55) * (isLit ? 1.12 : 1);

        if (pt.band === 0) {
          ctx.fillStyle = `rgba(236, 253, 245, ${alpha.toFixed(3)})`;
        } else if (pt.band === 1) {
          ctx.fillStyle = `rgba(110, 231, 183, ${alpha.toFixed(3)})`;
        } else {
          ctx.fillStyle = `rgba(52, 211, 153, ${(alpha * 0.9).toFixed(3)})`;
        }

        ctx.beginPath();
        ctx.arc(px, py, dotRadius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Luminous flare node orbiting sphere edge (echoing Image 3)
      const flareAngle = timeSec * 1.15 + VARIANT_SEEDS[variant];
      const fx = cx + Math.cos(flareAngle) * baseRadius * 0.96;
      const fy = cy + Math.sin(flareAngle * 0.92) * baseRadius * 0.88;
      const flareGrad = ctx.createRadialGradient(
        fx,
        fy,
        0,
        fx,
        fy,
        baseRadius * 0.42
      );
      flareGrad.addColorStop(
        0,
        isLit ? "rgba(236, 253, 245, 0.95)" : "rgba(167, 243, 208, 0.72)"
      );
      flareGrad.addColorStop(0.35, "rgba(110, 231, 183, 0.32)");
      flareGrad.addColorStop(1, "rgba(110, 231, 183, 0)");
      ctx.fillStyle = flareGrad;
      ctx.beginPath();
      ctx.arc(fx, fy, baseRadius * 0.42, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      // Fine crystalline outer ring
      ctx.strokeStyle = isLit
        ? "rgba(167, 243, 208, 0.52)"
        : "rgba(110, 231, 183, 0.22)";
      ctx.lineWidth = isLit ? 1.25 : 0.85;
      ctx.beginPath();
      ctx.arc(cx, cy, baseRadius * 1.03, 0, Math.PI * 2);
      ctx.stroke();
    };

    drawFrame(clock);
    if (reducedMotion) {
      return () => observer?.disconnect();
    }

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      if (visible) {
        clock += dt * (activeRef.current ? 1.45 : 1);
        drawFrame(clock);
      }
      frameId = window.requestAnimationFrame(tick);
    };

    frameId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(frameId);
      observer?.disconnect();
    };
  }, [variant, size]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: size, height: size }}
      aria-hidden="true"
      className={className}
    />
  );
}
