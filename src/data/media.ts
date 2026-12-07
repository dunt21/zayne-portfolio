import cloudinaryUrlsRaw from "@/data/cloudinary-urls.json";
import mediaMetaRaw from "@/data/media-meta.json";

export type ProjectCategory = "video" | "motion" | "graphic" | "led";
export type MediaType = "video" | "image" | "pdf";
export type AspectRatio = "16:9" | "9:16" | "2.39:1" | "1:1" | "4:5";
export type VideoQualityTier = "auto" | "hd" | "best";

interface MediaMetaEntry {
  width?: number;
  height?: number;
  durationSec?: number;
  duration?: string;
  aspectRatio?: AspectRatio;
  hasAnimationWebm?: boolean;
}

export interface MediaAssetRecord {
  id: string;
  title: string;
  category: ProjectCategory;
  subCategory: string;
  thumbnail: string;
  posterImage: string;
  previewVideoUrl?: string;
  fullVideoUrl?: string;
  qualityUrls?: Record<VideoQualityTier, string>;
  animationUrl?: string;
  responsiveImage?: {
    src800: string;
    src1600: string;
    srcSet: string;
  };
  pdfUrl?: string;
  mediaType: MediaType;
  alt: string;
  width: number;
  height: number;
  duration: string;
  aspectRatio: AspectRatio;
  isCloudHosted: boolean;
}

const CLOUDINARY_URLS = cloudinaryUrlsRaw as Record<string, string>;
const MEDIA_META = mediaMetaRaw as Record<string, MediaMetaEntry>;

/** Build tier-specific Cloudinary delivery URLs (`auto`, `hd` 1080p, `best` source quality). */
export function buildCloudinaryQualityUrls(
  secureUrl: string
): Record<VideoQualityTier, string> {
  const marker = "/video/upload/";
  if (!secureUrl.includes(marker)) {
    return { auto: secureUrl, hd: secureUrl, best: secureUrl };
  }
  const cleanBase = secureUrl.replace(
    /\/video\/upload\/[^/]+\//,
    "/video/upload/"
  );
  return {
    auto: cleanBase.replace(marker, `${marker}q_auto:eco,f_auto:video/`),
    hd: cleanBase.replace(marker, `${marker}q_auto:good,w_1920,c_limit,f_auto:video/`),
    best: cleanBase,
  };
}

export function resolveMediaAsset(input: {
  slug: string;
  title: string;
  category: ProjectCategory;
  subCategory: string;
  mediaType: MediaType;
  fallbackDuration?: string;
  fallbackAspect?: AspectRatio;
}): MediaAssetRecord {
  const meta = MEDIA_META[input.slug] ?? {};
  const cloudRaw = CLOUDINARY_URLS[input.slug];
  const width = meta.width ?? 1280;
  const height = meta.height ?? 720;
  const aspectRatio = meta.aspectRatio ?? input.fallbackAspect ?? "16:9";
  const duration =
    meta.duration ??
    input.fallbackDuration ??
    (input.mediaType === "image"
      ? "Hi-Res"
      : input.mediaType === "pdf"
        ? "Vector"
        : "00:45");

  if (input.mediaType === "image") {
    const src800 = `/images/projects/${input.slug}-800.webp`;
    const src1600 = `/images/projects/${input.slug}-1600.webp`;
    return {
      id: input.slug,
      title: input.title,
      category: input.category,
      subCategory: input.subCategory,
      thumbnail: `/images/thumbnails/${input.slug}.webp`,
      posterImage: src1600,
      responsiveImage: {
        src800,
        src1600,
        srcSet: `${src800} 800w, ${src1600} 1600w`,
      },
      mediaType: "image",
      alt: `${input.title} — ${input.subCategory} by Dir.Zayne`,
      width,
      height,
      duration,
      aspectRatio,
      isCloudHosted: false,
    };
  }

  if (input.mediaType === "pdf") {
    return {
      id: input.slug,
      title: input.title,
      category: input.category,
      subCategory: input.subCategory,
      thumbnail: `/logos/${input.slug}.pdf`,
      posterImage: `/logos/${input.slug}.pdf`,
      pdfUrl: `/logos/${input.slug}.pdf`,
      mediaType: "pdf",
      alt: `${input.title} — ${input.subCategory} vector logo sheet`,
      width: 1200,
      height: 1200,
      duration,
      aspectRatio: "1:1",
      isCloudHosted: false,
    };
  }

  const previewVideoUrl = `/videos/previews/${input.slug}.mp4`;
  const animationUrl = meta.hasAnimationWebm
    ? `/animations/${input.slug}.webm`
    : undefined;

  const folderKind = input.category === "motion" ? "animations" : "videos";
  const devFullUrl = import.meta.env.DEV
    ? `/__client-processed/${folderKind}/${input.slug}.mp4`
    : previewVideoUrl;

  const qualityUrls = cloudRaw
    ? buildCloudinaryQualityUrls(cloudRaw)
    : {
        auto: previewVideoUrl,
        hd: devFullUrl,
        best: devFullUrl,
      };

  const fullVideoUrl = cloudRaw ? qualityUrls.hd : devFullUrl;

  return {
    id: input.slug,
    title: input.title,
    category: input.category,
    subCategory: input.subCategory,
    thumbnail: `/images/thumbnails/${input.slug}.webp`,
    posterImage: `/images/projects/${input.slug}-poster.webp`,
    previewVideoUrl,
    fullVideoUrl,
    qualityUrls,
    animationUrl,
    mediaType: "video",
    alt: `${input.title} — ${input.subCategory} frame`,
    width,
    height,
    duration,
    aspectRatio,
    isCloudHosted: Boolean(cloudRaw),
  };
}

export const SITE_MEDIA = {
  heroBg: {
    src: "/images/hero/hero-bg-1600.webp",
    srcSet: "/images/hero/hero-bg-800.webp 800w, /images/hero/hero-bg-1600.webp 1600w",
    width: 1024,
    height: 576,
    alt: "",
  },
  heroPortrait: {
    src: "/images/hero/portrait-800.webp",
    srcSet: "/images/hero/portrait-480.webp 480w, /images/hero/portrait-800.webp 800w",
    width: 800,
    height: 875,
    alt: "Dir.Zayne — Creative Director, Motion & Flyer Designer",
  },
  aboutPortrait: {
    src: "/images/about/about-portrait-800.webp",
    srcSet:
      "/images/about/about-portrait-480.webp 480w, /images/about/about-portrait-800.webp 800w",
    width: 800,
    height: 875,
    alt: "Dir.Zayne — Creative Director studio portrait",
  },
  logoBanner: {
    src: "/logos/banner-400.webp",
    srcSet: "/logos/banner-400.webp 400w, /logos/banner-800.webp 800w",
    fallbackPng: "/logos/banner.png",
    width: 800,
    height: 103,
    alt: "Zayne Editz & Visuals",
  },
  services: {
    "graphic-design": {
      src: "/images/projects/service-graphic.webp",
      srcSet:
        "/images/thumbnails/service-graphic.webp 480w, /images/projects/service-graphic.webp 800w",
      width: 800,
      height: 446,
    },
    "motion-graphics": {
      src: "/images/projects/service-motion.webp",
      srcSet:
        "/images/thumbnails/service-motion.webp 480w, /images/projects/service-motion.webp 800w",
      width: 800,
      height: 446,
    },
    animations: {
      src: "/images/projects/service-animations.webp",
      srcSet:
        "/images/thumbnails/service-animations.webp 480w, /images/projects/service-animations.webp 800w",
      width: 800,
      height: 446,
    },
    advertisement: {
      src: "/images/projects/service-advertisement.webp",
      srcSet:
        "/images/thumbnails/service-advertisement.webp 480w, /images/projects/service-advertisement.webp 800w",
      width: 800,
      height: 446,
    },
    videography: {
      src: "/images/projects/service-videography.webp",
      srcSet:
        "/images/thumbnails/service-videography.webp 480w, /images/projects/service-videography.webp 800w",
      width: 800,
      height: 446,
    },
    "video-editing": {
      src: "/images/projects/service-editing.webp",
      srcSet:
        "/images/thumbnails/service-editing.webp 480w, /images/projects/service-editing.webp 800w",
      width: 800,
      height: 446,
    },
  },
} as const;
