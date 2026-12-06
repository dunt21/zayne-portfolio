export const ABOUT_HIGHLIGHTS = [
  "Music videos & artist content",
  "Motion graphics & title sequences",
  "Event flyers & release cover art",
  "Brand films & commercials",
] as const;

export const PROCESS_STEPS = [
  {
    number: "01",
    title: "Discovery",
    description:
      "We align on goals, audience, references, and creative direction.",
  },
  {
    number: "02",
    title: "Pre-production",
    description:
      "Storyboards, shot lists, and style frames to lock the visual language.",
  },
  {
    number: "03",
    title: "Edit & Motion",
    description:
      "Rough cuts, revisions, motion passes, and color grading until it's perfect.",
  },
  {
    number: "04",
    title: "Delivery",
    description:
      "Final exports in all required formats — ready to publish and perform.",
  },
] as const;

export interface ToolItem {
  name: string;
  badge: string;
  kind: "software" | "craft";
}

export const TOOLS_ROW_ONE: ToolItem[] = [
  { name: "After Effects", badge: "Ae", kind: "software" },
  { name: "Premiere Pro", badge: "Pr", kind: "software" },
  { name: "DaVinci Resolve", badge: "Dr", kind: "software" },
  { name: "Blender", badge: "Bl", kind: "software" },
  { name: "Photoshop", badge: "Ps", kind: "software" },
  { name: "Illustrator", badge: "Ai", kind: "software" },
];

export const TOOLS_ROW_TWO: ToolItem[] = [
  { name: "Cinema 4D", badge: "C4", kind: "software" },
  { name: "Flyer Design", badge: "FD", kind: "craft" },
  { name: "Color Grading", badge: "CG", kind: "craft" },
  { name: "Sound Design", badge: "SD", kind: "craft" },
  { name: "Storyboarding", badge: "SB", kind: "craft" },
  { name: "Creative Direction", badge: "CD", kind: "craft" },
];

export const SKILLS = [...TOOLS_ROW_ONE, ...TOOLS_ROW_TWO].map(
  (item) => item.name
);

export interface TestimonialItem {
  name: string;
  initials: string;
  role: string;
  tenure: string;
  quote: string;
  focus: string;
}

export const TESTIMONIALS: TestimonialItem[] = [
  {
    name: "Marcus T.",
    initials: "MT",
    role: "Artist & Musician",
    tenure: "Collaborating since 2023",
    quote:
      "Dir.Zayne transformed our raw footage into a cinematic masterpiece. Every cut felt intentional — our engagement tripled overnight.",
    focus: "Music Video & Color",
  },
  {
    name: "Sarah K.",
    initials: "SK",
    role: "Brand Director",
    tenure: "14 campaigns delivered",
    quote:
      "The motion graphics and color grade elevated our brand film beyond what we imagined. Fast, structured, and deeply creative.",
    focus: "Motion & Brand Film",
  },
  {
    name: "James L.",
    initials: "JL",
    role: "Content Creator",
    tenure: "40+ reels produced",
    quote:
      "Working with Zayne Editz was seamless from start to finish. He understood our pacing instantly and delivered ahead of schedule.",
    focus: "Short-Form & Pacing",
  },
  {
    name: "Nadia R.",
    initials: "NR",
    role: "Event Producer",
    tenure: "Touring partner since 2024",
    quote:
      "His flyer concepts and motion teasers sold out two back-to-back shows. Every asset hits with instant visual clarity.",
    focus: "Flyer & Promo Design",
  },
  {
    name: "Devon C.",
    initials: "DC",
    role: "Creative Producer",
    tenure: "Agency partner since 2022",
    quote:
      "Where rhythm meets precision. Every commercial spot feels intentional, sharp, and ready for flagship campaigns.",
    focus: "Commercial Direction",
  },
];
