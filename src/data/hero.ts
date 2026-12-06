import type { ProjectItem } from "@/data/projects";

export const HERO_MEDIA = {
  backgroundUrl: "/images/hero-bg.jpg",
  /** Swap this path with your client's transparent portrait PNG/WebP in `public/images/` */
  portraitUrl: "/images/portrait-placeholder.svg",
  portraitAlt: "Dir.Zayne — Creative Director, Motion & Flyer Designer",
} as const;

export const SHOWREEL: ProjectItem = {
  slug: "showreel-2025",
  title: "Dir.Zayne — Showreel 2025",
  tag: "Studio Reel",
  category: "motion",
  summary:
    "Selected frames from music videos, kinetic title sequences, and commercial campaigns.",
  description:
    "A curated 75-second reel capturing rhythm-driven editing, bespoke motion graphics, 3D sequences, and filmic color grades delivered for artists and brands.",
  client: "Zayne Editz & Visuals",
  year: "2025",
  duration: "01:15",
  aspectRatio: "16:9",
  deliverables: ["4K Master Reel", "Social Cutdowns", "Sound Design Mix"],
  tools: ["Premiere Pro", "After Effects", "DaVinci Resolve", "Blender"],
  gradientClass: "project-backdrop-reel",
  motionStyle: "cinema",
};
