import { SITE_MEDIA, resolveMediaAsset } from "@/data/media";
import type { ProjectItem } from "@/data/projects";

export const HERO_MEDIA = {
  backgroundUrl: SITE_MEDIA.heroBg.src,
  backgroundSrcSet: SITE_MEDIA.heroBg.srcSet,
  backgroundWidth: SITE_MEDIA.heroBg.width,
  backgroundHeight: SITE_MEDIA.heroBg.height,
  portraitUrl: SITE_MEDIA.heroPortrait.src,
  portraitSrcSet: SITE_MEDIA.heroPortrait.srcSet,
  portraitWidth: SITE_MEDIA.heroPortrait.width,
  portraitHeight: SITE_MEDIA.heroPortrait.height,
  aboutPortraitUrl: SITE_MEDIA.aboutPortrait.src,
  aboutPortraitSrcSet: SITE_MEDIA.aboutPortrait.srcSet,
  aboutPortraitWidth: SITE_MEDIA.aboutPortrait.width,
  aboutPortraitHeight: SITE_MEDIA.aboutPortrait.height,
  logoUrl: SITE_MEDIA.logoBanner.src,
  logoSrcSet: SITE_MEDIA.logoBanner.srcSet,
  logoWidth: SITE_MEDIA.logoBanner.width,
  logoHeight: SITE_MEDIA.logoBanner.height,
  portraitAlt: SITE_MEDIA.heroPortrait.alt,
} as const;

const showreelMedia = resolveMediaAsset({
  slug: "showreel-2025",
  title: "Dir.Zayne — Showreel 2025",
  category: "motion",
  subCategory: "Showreel",
  mediaType: "video",
  fallbackDuration: "00:35",
  fallbackAspect: "16:9",
});

export const SHOWREEL: ProjectItem = {
  slug: "showreel-2025",
  title: "Dir.Zayne — Showreel 2025",
  tag: "Studio Reel",
  category: "motion",
  subCategory: "Showreel",
  mediaType: "video",
  summary:
    "Selected frames from music videos, kinetic title sequences, and commercial campaigns.",
  description:
    "A curated reel capturing rhythm-driven editing, bespoke motion graphics, 3D sequences, and filmic color grades delivered for artists and brands.",
  client: "Zayne Editz & Visuals",
  year: "2025",
  duration: showreelMedia.duration,
  aspectRatio: showreelMedia.aspectRatio,
  deliverables: ["4K Master Reel", "Social Cutdowns", "Sound Design Mix"],
  tools: ["Premiere Pro", "After Effects", "DaVinci Resolve", "Blender"],
  gradientClass: "project-backdrop-reel",
  motionStyle: "cinema",
  thumbnail: showreelMedia.thumbnail,
  posterImage: showreelMedia.posterImage,
  previewVideoUrl: showreelMedia.previewVideoUrl,
  animationUrl: showreelMedia.animationUrl,
  videoUrl: showreelMedia.fullVideoUrl,
  qualityUrls: showreelMedia.qualityUrls,
  width: showreelMedia.width,
  height: showreelMedia.height,
  isCloudHosted: showreelMedia.isCloudHosted,
};
