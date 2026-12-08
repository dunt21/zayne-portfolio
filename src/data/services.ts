import type { SphereVariant } from "@/components/ParticleSphere";
import { SITE_MEDIA } from "@/data/media";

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
  shortLabel: string;
  description: string;
  sphereVariant: SphereVariant;
  imageUrl: string;
  imageSrcSet: string;
  width: number;
  height: number;
  imageAlt: string;
  workPath: string;
}

export const SERVICES: ServiceItem[] = [
  {
    id: "graphic-design",
    title: "Graphic Design",
    shortLabel: "Brand & Flyers",
    description:
      "Bold brand visuals, event flyers, release cover art, and sharp typographic systems built to stand out.",
    sphereVariant: "shell",
    imageUrl: SITE_MEDIA.services["graphic-design"].src,
    imageSrcSet: SITE_MEDIA.services["graphic-design"].srcSet,
    width: SITE_MEDIA.services["graphic-design"].width,
    height: SITE_MEDIA.services["graphic-design"].height,
    imageAlt: "Graphic design print proofs, flyers, and posters on a studio desk",
    workPath: "/work/graphic",
  },
  {
    id: "motion-graphics",
    title: "Motion Graphics",
    shortLabel: "Kinetic Systems",
    description:
      "Kinetic typography, title sequences, and dynamic graphic packages tailored for screens and campaigns.",
    sphereVariant: "vortex",
    imageUrl: SITE_MEDIA.services["motion-graphics"].src,
    imageSrcSet: SITE_MEDIA.services["motion-graphics"].srcSet,
    width: SITE_MEDIA.services["motion-graphics"].width,
    height: SITE_MEDIA.services["motion-graphics"].height,
    imageAlt: "Motion graphics workstation displaying 3D curves and kinetic frames",
    workPath: "/work/motion",
  },
  {
    id: "animations",
    title: "Animations",
    shortLabel: "2D / 3D & Logos",
    description:
      "Fluid 2D and 3D sequences, product motion, and custom transitions engineered with expressive timing.",
    sphereVariant: "ribbon",
    imageUrl: SITE_MEDIA.services.animations.src,
    imageSrcSet: SITE_MEDIA.services.animations.srcSet,
    width: SITE_MEDIA.services.animations.width,
    height: SITE_MEDIA.services.animations.height,
    imageAlt: "3D animation workstation with rig wireframe and spline timeline",
    workPath: "/work/motion?sub=Logo%20Animations",
  },
  {
    id: "advertisement",
    title: "Advertisement",
    shortLabel: "Brand Spots",
    description:
      "High-converting commercial spots, product teasers, and social ad creatives designed to hook attention fast.",
    sphereVariant: "beacon",
    imageUrl: SITE_MEDIA.services.advertisement.src,
    imageSrcSet: SITE_MEDIA.services.advertisement.srcSet,
    width: SITE_MEDIA.services.advertisement.width,
    height: SITE_MEDIA.services.advertisement.height,
    imageAlt: "Commercial advertising campaign layouts and visual proofs",
    workPath: "/work/video?sub=Brand%20Ads",
  },
  {
    id: "videography",
    title: "Videography",
    shortLabel: "Live Capture",
    description:
      "Cinematic camera direction, lighting composition, and crisp live-action capture for artists and brands.",
    sphereVariant: "lens",
    imageUrl: SITE_MEDIA.services.videography.src,
    imageSrcSet: SITE_MEDIA.services.videography.srcSet,
    width: SITE_MEDIA.services.videography.width,
    height: SITE_MEDIA.services.videography.height,
    imageAlt: "Commercial film set with cinema camera and studio lighting",
    workPath: "/work/video?sub=Events",
  },
  {
    id: "video-editing",
    title: "Video Editing",
    shortLabel: "Cuts & Color",
    description:
      "Beat-synced cuts, narrative pacing, sound design, and filmic color grading from rough cut to master.",
    sphereVariant: "cut",
    imageUrl: SITE_MEDIA.services["video-editing"].src,
    imageSrcSet: SITE_MEDIA.services["video-editing"].srcSet,
    width: SITE_MEDIA.services["video-editing"].width,
    height: SITE_MEDIA.services["video-editing"].height,
    imageAlt: "Filmmaker video editing desk with timeline and color scopes",
    workPath: "/work/video",
  },
];
