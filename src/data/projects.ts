export type ProjectCategory = "video" | "motion" | "brand";

export interface ProjectItem {
  slug: string;
  title: string;
  tag: string;
  category: ProjectCategory;
  summary: string;
  description: string;
  client: string;
  year: string;
  duration: string;
  aspectRatio: "16:9" | "9:16" | "2.39:1";
  deliverables: string[];
  tools: string[];
  gradientClass: string;
  motionStyle: "waveform" | "kinetic" | "cinema" | "reels" | "product" | "identity";
  /**
   * Optional real video URL:
   * - Local file in `public/videos/...`, e.g. "/videos/midnight-pulse.mp4"
   * - Or YouTube/Vimeo embed URL, e.g. "https://www.youtube.com/embed/VIDEO_ID"
   */
  videoUrl?: string;
}

export const PROJECTS: ProjectItem[] = [
  {
    slug: "midnight-pulse-music-video",
    title: "Midnight Pulse — Music Video",
    tag: "Video Edit",
    category: "video",
    summary:
      "High-energy artist visual with rapid cuts, glitch transitions, and bold color grading.",
    description:
      "Built around a 142 BPM trap-electronic track, this edit locks every transition, speed ramp, and flash cut directly to transient markers. Graded in DaVinci Resolve for deep obsidian shadows and crisp metallic highlights.",
    client: "Kairo Beats",
    year: "2025",
    duration: "03:18",
    aspectRatio: "2.39:1",
    deliverables: [
      "Full Music Video Cut",
      "Spotify Canvas Loops",
      "3x Vertical Teasers",
    ],
    tools: ["Premiere Pro", "DaVinci Resolve", "After Effects"],
    gradientClass: "project-backdrop-1",
    motionStyle: "waveform",
  },
  {
    slug: "urban-threads-campaign",
    title: "Urban Threads Campaign",
    tag: "Brand Film",
    category: "brand",
    summary:
      "60-second brand story for a streetwear label — cinematic b-roll and narrative pacing.",
    description:
      "Directed the post-production narrative for Urban Threads' Autumn drop. Combined anamorphic street footage with rhythmic sound design and restrained title cards.",
    client: "Urban Threads Co.",
    year: "2025",
    duration: "01:00",
    aspectRatio: "16:9",
    deliverables: [
      "60s Hero Brand Film",
      "15s Paid Social Cutdowns",
      "Color LUT Package",
    ],
    tools: ["DaVinci Resolve", "Premiere Pro", "Photoshop"],
    gradientClass: "project-backdrop-2",
    motionStyle: "cinema",
  },
  {
    slug: "neon-drift-title-sequence",
    title: "Neon Drift Title Sequence",
    tag: "Motion Design",
    category: "motion",
    summary:
      "Kinetic typography and particle effects for a sci-fi web series opener.",
    description:
      "Designed and animated a 42-second main title sequence combining 3D camera tracking, reactive kinetic typography, and procedural particle sweeps in After Effects and Cinema 4D.",
    client: "Drift Originals",
    year: "2025",
    duration: "00:42",
    aspectRatio: "2.39:1",
    deliverables: [
      "4K Title Sequence",
      "Lower Thirds Package",
      "End-Card Motion System",
    ],
    tools: ["After Effects", "Cinema 4D", "Illustrator"],
    gradientClass: "project-backdrop-3",
    motionStyle: "kinetic",
  },
  {
    slug: "fitlife-reels-series",
    title: "FitLife Reels Series",
    tag: "Social Edit",
    category: "video",
    summary:
      "12-part short-form series optimized for Instagram and TikTok engagement.",
    description:
      "Retention-focused short-form edits featuring dynamic caption timing, whip-pan match cuts, and punchy SFX layering designed to hold viewer attention past the 3-second hook.",
    client: "FitLife Athletics",
    year: "2024",
    duration: "00:35",
    aspectRatio: "9:16",
    deliverables: [
      "12x Vertical Reels",
      "Hook A/B Variations",
      "Motion Caption Templates",
    ],
    tools: ["Premiere Pro", "After Effects", "Sound Design"],
    gradientClass: "project-backdrop-1",
    motionStyle: "reels",
  },
  {
    slug: "techforward-product-launch",
    title: "TechForward Product Launch",
    tag: "Motion Graphics",
    category: "motion",
    summary:
      "Animated explainer with 3D-inspired UI motion and seamless transitions.",
    description:
      "Turned static Figma product screens into a fluid 3D UI launch film with custom easing curves, depth-of-field camera moves, and synchronized micro-interaction sound effects.",
    client: "TechForward Labs",
    year: "2025",
    duration: "01:25",
    aspectRatio: "16:9",
    deliverables: [
      "Product Keynote Video",
      "Feature Loop Clips",
      "Social Launch Teaser",
    ],
    tools: ["After Effects", "Blender", "Illustrator"],
    gradientClass: "project-backdrop-2",
    motionStyle: "product",
  },
  {
    slug: "horizon-coffee-rebrand",
    title: "Horizon Coffee Rebrand",
    tag: "Creative Direction",
    category: "brand",
    summary:
      "Full visual identity rollout — film, motion assets, flyers, and social templates.",
    description:
      "Led creative direction for Horizon's rebrand across flagship launch film, animated logo stings, launch event flyers, and reusable Premiere/After Effects social templates.",
    client: "Horizon Roasters",
    year: "2024",
    duration: "01:10",
    aspectRatio: "16:9",
    deliverables: [
      "Launch Brand Film",
      "Event Flyer Suite",
      "Social Motion Kit",
    ],
    tools: ["Premiere Pro", "After Effects", "DaVinci Resolve", "Photoshop"],
    gradientClass: "project-backdrop-3",
    motionStyle: "identity",
  },
];

export const CATEGORY_META: Record<
  "all" | ProjectCategory,
  { label: string; title: string; description: string }
> = {
  all: {
    label: "All Work",
    title: "Selected work",
    description:
      "A curated collection of video edits, live motion pieces, and brand direction.",
  },
  video: {
    label: "Video Editing",
    title: "Video Editing",
    description:
      "Rhythm-driven cuts, music videos, and retention-focused short-form storytelling.",
  },
  motion: {
    label: "Motion Design",
    title: "Motion Design",
    description:
      "Kinetic typography, 3D UI animations, and bespoke title sequences in action.",
  },
  brand: {
    label: "Brand & Direction",
    title: "Brand Films & Direction",
    description:
      "End-to-end visual campaigns, flyer systems, and brand identity rollouts.",
  },
};
