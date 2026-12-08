import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

import { ParticleSphere } from "@/components/ParticleSphere";
import { SERVICES, type ServiceItem } from "@/data/services";
import { cn } from "@/lib/utils";

const INITIAL_ANGLES = SERVICES.map(
  (_, idx) => (idx / SERVICES.length) * Math.PI * 2 - Math.PI / 2
);

/**
 * Interactive Orbital Services stage:
 * - Concentric kinetic SVG rings & dotted particle arcs (inspired by dark cosmic telemetry)
 * - Glowing circular centerpiece featuring `INTERFACE BACKGROUND.mp4`
 * - Six 3D-projected particle-swarm service spheres orbiting around the core
 * - Hovering any sphere reveals its Service Name cleanly on top and pauses drift
 * - Clicking routes straight to that service's matching portfolio works
 */
export function ServicesSection() {
  const stageRef = useRef<HTMLDivElement>(null);
  const ringPlaneRef = useRef<HTMLDivElement>(null);
  const centerOrbRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef<Array<HTMLAnchorElement | null>>([]);
  const coreVideoRef = useRef<HTMLVideoElement>(null);

  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const hoveredRef = useRef<string | null>(null);
  hoveredRef.current = hoveredId;

  const activeService: ServiceItem | null =
    SERVICES.find((s) => s.id === hoveredId) ?? null;

  // Pause center core video offscreen & respect reduced motion
  useEffect(() => {
    const vid = coreVideoRef.current;
    const stage = stageRef.current;
    if (!vid || !stage) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reducedMotion) {
      vid.pause();
      return;
    }

    if (typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          void vid.play().catch(() => {});
        } else {
          vid.pause();
        }
      },
      { threshold: 0.08 }
    );
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  // Synchronized 60fps orbital motion + cursor-reactive 3D stage tilt
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let orbitAngle = 0;
    let speedFactor = 1;
    let visible = true;
    let pointerX = 0;
    let pointerY = 0;
    let smoothX = 0;
    let smoothY = 0;
    let lastTime = performance.now();
    let frameId = 0;

    const observer =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            ([entry]) => {
              visible = entry.isIntersecting;
            },
            { threshold: 0.05 }
          )
        : null;
    observer?.observe(stage);

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const rect = stage.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };

    const onPointerLeave = () => {
      pointerX = 0;
      pointerY = 0;
    };

    stage.addEventListener("pointermove", onPointerMove, { passive: true });
    stage.addEventListener("pointerleave", onPointerLeave);

    const layoutNodes = () => {
      const width = stage.clientWidth;
      const height = stage.clientHeight;
      if (!width || !height) return;

      const rx = Math.min(width * 0.39, 390);
      const ry = Math.min(height * 0.34, 210);
      const tilt = -0.2;
      const cosT = Math.cos(tilt);
      const sinT = Math.sin(tilt);

      for (let i = 0; i < SERVICES.length; i += 1) {
        const el = nodeRefs.current[i];
        if (!el) continue;

        const theta = INITIAL_ANGLES[i] + orbitAngle;
        const ex = Math.cos(theta) * rx;
        const ey = Math.sin(theta) * ry;

        // Tilted orbital plane coordinates + subtle cursor parallax
        const px = ex * cosT - ey * sinT + smoothX * 14;
        const py = ex * sinT + ey * cosT + smoothY * 10;

        // Depth cue (front spheres are slightly larger & overlap in front of core)
        const depth = Math.sin(theta);
        const isHovered = hoveredRef.current === SERVICES[i].id;
        const depthScale = isHovered ? 1.16 : 0.88 + (depth + 1) * 0.11;

        el.style.transform = `translate3d(calc(-50% + ${px.toFixed(1)}px), calc(-50% + ${py.toFixed(1)}px), 0) scale(${depthScale.toFixed(3)})`;
        el.style.zIndex = isHovered ? "40" : depth >= 0 ? "30" : "10";
      }

      if (ringPlaneRef.current) {
        ringPlaneRef.current.style.transform = `perspective(1100px) rotateX(${(-smoothY * 6).toFixed(2)}deg) rotateY(${(smoothX * 7).toFixed(2)}deg) translate3d(${(smoothX * 10).toFixed(1)}px, ${(smoothY * 8).toFixed(1)}px, 0)`;
      }

      if (centerOrbRef.current) {
        centerOrbRef.current.style.transform = `translate3d(${(-smoothX * 8).toFixed(1)}px, ${(-smoothY * 6).toFixed(1)}px, 0)`;
      }
    };

    layoutNodes();
    if (reducedMotion) {
      return () => {
        observer?.disconnect();
        stage.removeEventListener("pointermove", onPointerMove);
        stage.removeEventListener("pointerleave", onPointerLeave);
      };
    }

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (visible) {
        const targetSpeed = hoveredRef.current ? 0.08 : 1;
        speedFactor += (targetSpeed - speedFactor) * 0.08;
        orbitAngle += dt * 0.18 * speedFactor;

        smoothX += (pointerX - smoothX) * 0.07;
        smoothY += (pointerY - smoothY) * 0.07;
        layoutNodes();
      }

      frameId = window.requestAnimationFrame(tick);
    };

    frameId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(frameId);
      observer?.disconnect();
      stage.removeEventListener("pointermove", onPointerMove);
      stage.removeEventListener("pointerleave", onPointerLeave);
    };
  }, []);

  return (
    <section id="services" className="relative overflow-hidden py-20 sm:py-24">
      <div className="container relative z-10">
        {/* Header Row */}
        <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-7 md:flex-row md:items-center">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-primary">
              Capabilities
            </p>
            <h2 className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              My <span className="text-primary">Services</span>
            </h2>
          </div>
          <p className="max-w-sm text-xs leading-relaxed text-muted-foreground sm:text-sm">
            Hover over any orbiting sphere to reveal a discipline, or click to
            explore the matching portfolio work.
          </p>
        </div>

        {/* Interactive Orbital Stage (Desktop & Tablet) */}
        <div
          ref={stageRef}
          className="relative mt-10 hidden h-[580px] w-full items-center justify-center overflow-visible md:flex lg:h-[650px]"
        >
          {/* Tilted Cosmic Ring Field (Inspired by Image 1, tailored to Obsidian + Emerald) */}
          <div
            ref={ringPlaneRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center transition-transform duration-150 will-change-transform"
          >
            <svg
              viewBox="0 0 1000 660"
              className="h-full w-full max-w-[1040px] overflow-visible"
              fill="none"
            >
              <defs>
                <linearGradient
                  id="orbitRingMain"
                  x1="0%"
                  y1="15%"
                  x2="100%"
                  y2="85%"
                >
                  <stop offset="0%" stopColor="#fde68a" stopOpacity="0.65" />
                  <stop offset="32%" stopColor="#6ee7b7" stopOpacity="0.85" />
                  <stop offset="68%" stopColor="#34d399" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#ecfdf5" stopOpacity="0.58" />
                </linearGradient>

                <linearGradient
                  id="orbitRingSoft"
                  x1="100%"
                  y1="0%"
                  x2="0%"
                  y2="100%"
                >
                  <stop offset="0%" stopColor="#6ee7b7" stopOpacity="0.5" />
                  <stop offset="50%" stopColor="#ffffff" stopOpacity="0.1" />
                  <stop offset="100%" stopColor="#fde68a" stopOpacity="0.45" />
                </linearGradient>

                <radialGradient id="orbitCoreAura" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#6ee7b7" stopOpacity="0.26" />
                  <stop offset="45%" stopColor="#10b981" stopOpacity="0.1" />
                  <stop offset="100%" stopColor="#050706" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Soft Deep Emerald Halo Behind Center */}
              <circle cx="500" cy="330" r="275" fill="url(#orbitCoreAura)" />

              {/* Tilted Primary Orbital Plane */}
              <g transform="translate(500 330) rotate(-11.5)">
                {/* Fine Concentric Track Grooves */}
                <ellipse
                  cx="0"
                  cy="0"
                  rx="435"
                  ry="236"
                  stroke="url(#orbitRingSoft)"
                  strokeWidth="1"
                  strokeDasharray="3 9"
                  opacity="0.55"
                />
                <ellipse
                  cx="0"
                  cy="0"
                  rx="392"
                  ry="210"
                  stroke="url(#orbitRingMain)"
                  strokeWidth="1.5"
                  opacity="0.82"
                />
                <ellipse
                  cx="0"
                  cy="0"
                  rx="358"
                  ry="188"
                  stroke="#6ee7b7"
                  strokeWidth="0.75"
                  strokeDasharray="12 18"
                  opacity="0.34"
                />
                <ellipse
                  cx="0"
                  cy="0"
                  rx="302"
                  ry="154"
                  stroke="url(#orbitRingSoft)"
                  strokeWidth="1"
                  opacity="0.45"
                />
                <ellipse
                  cx="0"
                  cy="0"
                  rx="224"
                  ry="118"
                  stroke="#ecfdf5"
                  strokeWidth="0.9"
                  strokeDasharray="2 10"
                  opacity="0.32"
                />

                {/* Animated Rotating Orbital Sweeps */}
                <g className="orbit-spin-slow">
                  <circle
                    cx="0"
                    cy="0"
                    r="248"
                    stroke="url(#orbitRingMain)"
                    strokeWidth="1.1"
                    strokeDasharray="140 60 32 140"
                    opacity="0.52"
                  />
                  <circle cx="248" cy="0" r="3.5" fill="#ecfdf5" />
                  <circle cx="-248" cy="0" r="2.5" fill="#6ee7b7" />
                </g>

                <g className="orbit-spin-reverse">
                  <circle
                    cx="0"
                    cy="0"
                    r="188"
                    stroke="#6ee7b7"
                    strokeWidth="1"
                    strokeDasharray="68 48 16 84"
                    opacity="0.46"
                  />
                  <circle cx="0" cy="-188" r="3" fill="#fde68a" />
                </g>

                {/* Ascending Dotted Particle Comet Arc (echoing Image 1 upper sweep) */}
                <path
                  d="M 85 -158 C 190 -245, 315 -242, 392 -132"
                  stroke="url(#orbitRingMain)"
                  strokeWidth="1.4"
                  strokeDasharray="2 8"
                  strokeLinecap="round"
                  opacity="0.72"
                />
                <circle cx="245" cy="-214" r="4" fill="#fde68a" opacity="0.9" />
                <circle cx="332" cy="-186" r="2.5" fill="#6ee7b7" />
              </g>

              {/* Telemetry Axis Hairlines */}
              <line
                x1="500"
                y1="18"
                x2="500"
                y2="642"
                stroke="#6ee7b7"
                strokeWidth="0.7"
                strokeDasharray="2 10"
                opacity="0.22"
              />
              <line
                x1="34"
                y1="330"
                x2="966"
                y2="330"
                stroke="#6ee7b7"
                strokeWidth="0.7"
                strokeDasharray="2 10"
                opacity="0.16"
              />
            </svg>
          </div>

          {/* Glowing Center Core (`INTERFACE BACKGROUND.mp4` glowing ring + logo) */}
          <div
            ref={centerOrbRef}
            className="relative z-20 flex items-center justify-center will-change-transform"
          >
            {/* Outer Luminous Corona Rings */}
            <div
              aria-hidden="true"
              className="orbit-core-bloom pointer-events-none absolute -inset-12 rounded-full"
            />
            <div
              aria-hidden="true"
              className="orbit-ring-pulse pointer-events-none absolute -inset-4 rounded-full border border-primary/35"
            />

            <Link
              to="/work"
              aria-label="Explore all works in Zayne Studio"
              className="group relative flex h-52 w-52 items-center justify-center overflow-hidden rounded-full border border-primary/50 bg-[#050706] shadow-[0_0_80px_rgba(110,231,183,0.28),0_0_32px_rgba(253,230,138,0.16)] transition-transform duration-500 hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary lg:h-60 lg:w-60"
            >
              <video
                ref={coreVideoRef}
                src="/videos/ambient/orbit-interface-core.mp4"
                poster="/images/projects/showreel-2025-poster.webp"
                autoPlay
                loop
                muted
                playsInline
                preload="metadata"
                className="h-full w-full scale-[1.06] object-cover brightness-110 contrast-105"
              />
              {/* Soft edge vignette + emerald sheen integrating video seamlessly */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-full shadow-[inset_0_0_28px_rgba(5,7,6,0.72),inset_0_0_16px_rgba(110,231,183,0.3)]"
              />
              <span className="pointer-events-none absolute bottom-3 rounded-full border border-white/15 bg-black/70 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-primary opacity-0 backdrop-blur-md transition-opacity duration-300 group-hover:opacity-100">
                Enter Vault
              </span>
            </Link>
          </div>

          {/* 6 Orbiting Particle-Swarm Service Spheres */}
          {SERVICES.map((service, idx) => {
            const isActive = hoveredId === service.id;

            return (
              <Link
                key={service.id}
                ref={(el) => {
                  nodeRefs.current[idx] = el;
                }}
                to={service.workPath}
                onMouseEnter={() => setHoveredId(service.id)}
                onMouseLeave={() =>
                  setHoveredId((prev) => (prev === service.id ? null : prev))
                }
                onFocus={() => setHoveredId(service.id)}
                onBlur={() =>
                  setHoveredId((prev) => (prev === service.id ? null : prev))
                }
                aria-label={`${service.title} — View related work`}
                className="group absolute left-1/2 top-1/2 block rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                {/* Floating Service Name Shown Directly On Top When Hovered */}
                <div
                  className={cn(
                    "pointer-events-none absolute bottom-[calc(100%+10px)] left-1/2 z-50 -translate-x-1/2 whitespace-nowrap transition-all duration-200",
                    isActive
                      ? "translate-y-0 opacity-100"
                      : "translate-y-2 opacity-0"
                  )}
                >
                  <div className="flex items-center gap-2 rounded-full border border-primary/55 bg-[#070b09]/95 px-4 py-1.5 shadow-[0_10px_30px_rgba(0,0,0,0.75),0_0_24px_rgba(110,231,183,0.28)] backdrop-blur-md">
                    <span className="h-2 w-2 rounded-full bg-primary shadow-[0_0_8px_rgba(110,231,183,0.9)]" />
                    <span className="font-display text-xs font-semibold tracking-wide text-foreground">
                      {service.title}
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-primary" />
                  </div>
                </div>

                {/* Ambient Hover Aura Ring */}
                <span
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none absolute -inset-3 rounded-full transition-opacity duration-300",
                    isActive ? "opacity-100" : "opacity-0"
                  )}
                  style={{
                    background:
                      "radial-gradient(circle, rgba(110,231,183,0.28) 0%, transparent 70%)",
                  }}
                />

                <ParticleSphere
                  variant={service.sphereVariant}
                  active={isActive}
                  size={112}
                  className="relative block"
                />
              </Link>
            );
          })}
        </div>

        {/* Desktop Interactive Status + Quick Discipline Strip */}
        <div className="mt-2 hidden flex-col items-center gap-4 md:flex">
          <div className="min-h-[24px] text-center">
            {activeService ? (
              <p className="text-xs text-muted-foreground transition-opacity duration-200">
                <span className="font-semibold text-primary">
                  {activeService.title}:
                </span>{" "}
                {activeService.description}
              </p>
            ) : (
              <p className="text-xs tracking-wide text-muted-foreground/80">
                Hover an orbiting sphere to inspect a craft &bull; Click to open
                works
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            {SERVICES.map((service) => {
              const isActive = hoveredId === service.id;
              return (
                <Link
                  key={service.id}
                  to={service.workPath}
                  onMouseEnter={() => setHoveredId(service.id)}
                  onMouseLeave={() =>
                    setHoveredId((prev) => (prev === service.id ? null : prev))
                  }
                  onFocus={() => setHoveredId(service.id)}
                  onBlur={() =>
                    setHoveredId((prev) => (prev === service.id ? null : prev))
                  }
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all duration-200",
                    isActive
                      ? "border-primary bg-primary text-primary-foreground shadow-[0_0_20px_rgba(110,231,183,0.3)]"
                      : "border-white/10 bg-card/70 text-muted-foreground hover:border-primary/40 hover:text-foreground"
                  )}
                >
                  <span>{service.title}</span>
                  <ArrowUpRight className="h-3 w-3 opacity-80" />
                </Link>
              );
            })}
          </div>
        </div>

        {/* Mobile Orbital Showcase (Genuine Compact Orbit + Tap-Ready Quick Pills) */}
        <div className="mt-8 space-y-6 md:hidden">
          <div className="relative mx-auto flex h-[310px] w-[310px] items-center justify-center overflow-visible">
            {/* Compact Orbital SVG Tracks */}
            <svg
              viewBox="0 0 310 310"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
              fill="none"
            >
              <g transform="translate(155 155) rotate(-10)">
                <ellipse
                  cx="0"
                  cy="0"
                  rx="122"
                  ry="112"
                  stroke="#6ee7b7"
                  strokeWidth="1"
                  strokeDasharray="6 8"
                  opacity="0.38"
                />
                <ellipse
                  cx="0"
                  cy="0"
                  rx="88"
                  ry="80"
                  stroke="#ecfdf5"
                  strokeWidth="0.8"
                  opacity="0.24"
                />
              </g>
            </svg>

            {/* Mobile Glowing Core */}
            <div className="relative z-20 flex items-center justify-center">
              <div
                aria-hidden="true"
                className="orbit-core-bloom pointer-events-none absolute -inset-6 rounded-full"
              />
              <Link
                to="/work"
                aria-label="Explore Zayne Studio Portfolio"
                className="relative flex h-28 w-28 items-center justify-center overflow-hidden rounded-full border border-primary/50 bg-[#050706] shadow-[0_0_45px_rgba(110,231,183,0.28)]"
              >
                <video
                  src="/videos/ambient/orbit-interface-core.mp4"
                  poster="/images/projects/showreel-2025-poster.webp"
                  autoPlay
                  loop
                  muted
                  playsInline
                  preload="metadata"
                  className="h-full w-full scale-[1.06] object-cover"
                />
              </Link>
            </div>

            {/* 6 Particle Spheres Arranged Around the Mobile Orbit */}
            <div className="orbit-spin-slow pointer-events-none absolute inset-0">
              {SERVICES.map((service, idx) => {
                const angle = (idx / SERVICES.length) * Math.PI * 2 - Math.PI / 2;
                const x = Math.cos(angle) * 116;
                const y = Math.sin(angle) * 116;
                return (
                  <div
                    key={service.id}
                    style={{
                      transform: `translate(calc(-50% + ${x.toFixed(1)}px), calc(-50% + ${y.toFixed(1)}px))`,
                    }}
                    className="pointer-events-none absolute left-1/2 top-1/2 z-30"
                  >
                    <Link
                      to={service.workPath}
                      aria-label={`${service.title} — View related work`}
                      className="orbit-spin-reverse pointer-events-auto block rounded-full"
                    >
                      <ParticleSphere
                        variant={service.sphereVariant}
                        size={56}
                        className="block"
                      />
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {SERVICES.map((service) => (
              <Link
                key={service.id}
                to={service.workPath}
                className="flex items-center justify-between gap-2 rounded-full border border-white/10 bg-card/55 px-3.5 py-2 text-xs font-medium text-foreground backdrop-blur-sm transition-colors hover:border-primary/45 hover:text-primary"
              >
                <span className="truncate">{service.title}</span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-primary" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
