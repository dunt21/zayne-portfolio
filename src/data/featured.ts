import {
  resolveMediaAsset,
  type AspectRatio,
  type MediaType,
  type ProjectCategory,
} from "@/data/media";
import type { ProjectItem } from "@/data/projects";

interface FeaturedSeed {
  slug: string;
  title: string;
  tag: string;
  category: ProjectCategory;
  subCategory: string;
  mediaType: MediaType;
  client: string;
  description: string;
  tools: string[];
  gradientClass: string;
  motionStyle: ProjectItem["motionStyle"];
  fallbackDuration?: string;
  fallbackAspect: AspectRatio;
}

function makeFeaturedItem(seed: FeaturedSeed): ProjectItem {
  const media = resolveMediaAsset({
    slug: seed.slug,
    title: seed.title,
    category: seed.category,
    subCategory: seed.subCategory,
    mediaType: seed.mediaType,
    fallbackDuration: seed.fallbackDuration,
    fallbackAspect: seed.fallbackAspect,
  });

  return {
    slug: seed.slug,
    title: seed.title,
    tag: seed.tag,
    category: seed.category,
    subCategory: seed.subCategory,
    mediaType: seed.mediaType,
    summary: `${seed.subCategory} showcase crafted by Zayne Editz & Visuals for ${seed.client}.`,
    description: seed.description,
    client: seed.client,
    year: "2025",
    duration: media.duration,
    aspectRatio: media.aspectRatio,
    deliverables: [
      seed.subCategory,
      seed.mediaType === "video" ? "1080p Streaming Master" : "WebP Display & Print Ready",
      "Color & Branding Finish",
    ],
    tools: seed.tools,
    gradientClass: seed.gradientClass,
    motionStyle: seed.motionStyle,
    thumbnail: media.thumbnail,
    posterImage: media.posterImage,
    previewVideoUrl: media.previewVideoUrl,
    animationUrl: media.animationUrl,
    videoUrl: media.fullVideoUrl,
    qualityUrls: media.qualityUrls,
    imageUrl: media.responsiveImage?.src1600,
    imageSrcSet: media.responsiveImage?.srcSet,
    width: media.width,
    height: media.height,
    isCloudHosted: media.isCloudHosted,
  };
}

export const FEATURED_PROJECTS: ProjectItem[] = [
  makeFeaturedItem({
    slug: "video-brand-ads-the-night-vendor",
    title: "The Night Vendor",
    tag: "Brand Ad",
    category: "video",
    subCategory: "Brand Ads",
    mediaType: "video",
    client: "The Night Vendor",
    description:
      "The Night Vendor — brand ads piece produced and delivered under Video Editing. Precision pacing, color finishing, and layout execution.",
    tools: ["Premiere Pro", "DaVinci Resolve", "Sound Design"],
    gradientClass: "project-backdrop-1",
    motionStyle: "cinema",
    fallbackDuration: "01:20",
    fallbackAspect: "16:9",
  }),
  makeFeaturedItem({
    slug: "motion-events-4-wizkid-asake",
    title: "Wizkid & Asake — Kinetic Cut",
    tag: "Event Motion",
    category: "motion",
    subCategory: "Events",
    mediaType: "video",
    client: "Zayne Studio Client",
    description:
      "Wizkid & Asake — Kinetic Cut motion flyer produced under Motion Design.",
    tools: ["After Effects", "Premiere Pro", "Illustrator"],
    gradientClass: "project-backdrop-2",
    motionStyle: "kinetic",
    fallbackDuration: "00:30",
    fallbackAspect: "9:16",
  }),
  makeFeaturedItem({
    slug: "motion-logo-animations-phantomgraphy",
    title: "Phantomgraphy Logo Sting",
    tag: "Logo Motion",
    category: "motion",
    subCategory: "Logo Animations",
    mediaType: "video",
    client: "Zayne Studio Client",
    description:
      "Phantomgraphy Logo Sting — custom animated brand sting under Motion Design.",
    tools: ["After Effects", "Premiere Pro", "Illustrator"],
    gradientClass: "project-backdrop-3",
    motionStyle: "kinetic",
    fallbackDuration: "00:12",
    fallbackAspect: "16:9",
  }),
  makeFeaturedItem({
    slug: "led-stage-visuals-spirit-fire-2",
    title: "Spirit & Fire — Stage Visual",
    tag: "LED Visual",
    category: "led",
    subCategory: "Stage Visuals",
    mediaType: "video",
    client: "Zayne Studio Client",
    description:
      "Spirit & Fire — Concert LED widescreen backdrop loop under On-Screen LED Visuals.",
    tools: ["After Effects", "Cinema 4D", "Resolume Arena"],
    gradientClass: "project-backdrop-1",
    motionStyle: "waveform",
    fallbackDuration: "01:27",
    fallbackAspect: "16:9",
  }),
  makeFeaturedItem({
    slug: "graphic-cover-arts-cover-artsstraight-from-mars",
    title: "Straight From Mars — Cover Art",
    tag: "Cover Art",
    category: "graphic",
    subCategory: "Cover Arts",
    mediaType: "image",
    client: "Zayne Studio Client",
    description:
      "Straight From Mars — Music release artwork crafted under Graphic Design.",
    tools: ["Photoshop", "Illustrator", "InDesign"],
    gradientClass: "project-backdrop-2",
    motionStyle: "identity",
    fallbackAspect: "1:1",
  }),
  makeFeaturedItem({
    slug: "graphic-church-flyers-ignite-lbu-2",
    title: "Ignite LBU Program Flyer",
    tag: "Church Flyer",
    category: "graphic",
    subCategory: "Church Flyers",
    mediaType: "image",
    client: "Zayne Studio Client",
    description:
      "Ignite LBU Program Flyer — event poster and social suite crafted under Graphic Design.",
    tools: ["Photoshop", "Illustrator", "InDesign"],
    gradientClass: "project-backdrop-3",
    motionStyle: "identity",
    fallbackAspect: "4:5",
  }),
];
