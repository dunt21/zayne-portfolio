export type ServiceId =
  | "graphic-design"
  | "motion-graphics"
  | "animations"
  | "advertisement"
  | "videography"
  | "video-editing";

export interface ServiceItem {
  id: ServiceId;
  title: string;
  description: string;
  imageUrl: string;
  imageAlt: string;
  workPath: string;
}

export const SERVICES: ServiceItem[] = [
  {
    id: "graphic-design",
    title: "Graphic Design",
    description:
      "Bold brand visuals, event flyers, release cover art, and sharp typographic systems built to stand out.",
    imageUrl: "/images/service-graphic.jpg",
    imageAlt: "Graphic design print proofs, flyers, and posters on a studio desk",
    workPath: "/work/brand",
  },
  {
    id: "motion-graphics",
    title: "Motion Graphics",
    description:
      "Kinetic typography, title sequences, and dynamic graphic packages tailored for screens and campaigns.",
    imageUrl: "/images/service-motion.jpg",
    imageAlt: "Motion graphics workstation displaying 3D curves and kinetic frames",
    workPath: "/work/motion",
  },
  {
    id: "animations",
    title: "Animations",
    description:
      "Fluid 2D and 3D sequences, product motion, and custom transitions engineered with expressive timing.",
    imageUrl: "/images/service-animations.jpg",
    imageAlt: "3D animation workstation with rig wireframe and spline timeline",
    workPath: "/work/motion",
  },
  {
    id: "advertisement",
    title: "Advertisement",
    description:
      "High-converting commercial spots, product teasers, and social ad creatives designed to hook attention fast.",
    imageUrl: "/images/service-advertisement.jpg",
    imageAlt: "Commercial advertising campaign layouts and visual proofs",
    workPath: "/work/brand",
  },
  {
    id: "videography",
    title: "Videography",
    description:
      "Cinematic camera direction, lighting composition, and crisp live-action capture for artists and brands.",
    imageUrl: "/images/service-videography.jpg",
    imageAlt: "Commercial film set with cinema camera and studio lighting",
    workPath: "/work/video",
  },
  {
    id: "video-editing",
    title: "Video Editing",
    description:
      "Beat-synced cuts, narrative pacing, sound design, and filmic color grading from rough cut to master.",
    imageUrl: "/images/service-editing.jpg",
    imageAlt: "Filmmaker video editing desk with timeline and color scopes",
    workPath: "/work/video",
  },
];
