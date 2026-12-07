import {
  resolveMediaAsset,
  type AspectRatio,
  type MediaType,
  type ProjectCategory,
  type VideoQualityTier,
} from "@/data/media";

export type { MediaType, ProjectCategory, VideoQualityTier };

export interface ProjectItem {
  slug: string;
  title: string;
  tag: string;
  category: ProjectCategory;
  subCategory: string;
  mediaType: MediaType;
  summary: string;
  description: string;
  client: string;
  year: string;
  duration: string;
  aspectRatio: AspectRatio;
  deliverables: string[];
  tools: string[];
  gradientClass: string;
  motionStyle: "waveform" | "kinetic" | "cinema" | "reels" | "product" | "identity";
  thumbnail: string;
  posterImage: string;
  previewVideoUrl?: string;
  animationUrl?: string;
  videoUrl?: string;
  qualityUrls?: Record<VideoQualityTier, string>;
  imageUrl?: string;
  imageSrcSet?: string;
  pdfUrl?: string;
  width: number;
  height: number;
  isCloudHosted: boolean;
}

interface RawAssetSeed {
  folder: string;
  file: string;
  title: string;
  category: ProjectCategory;
  subCategory: string;
  tag: string;
  mediaType?: MediaType;
  duration?: string;
  aspectRatio?: AspectRatio;
  client?: string;
  tools?: string[];
}

function toSlug(category: string, subCategory: string, file: string): string {
  const stem = file.replace(/\.[^/.]+$/, "");
  return `${category}-${subCategory}-${stem}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function buildAssetProject(seed: RawAssetSeed, index: number): ProjectItem {
  const mediaType = seed.mediaType ?? "video";
  const slug = toSlug(seed.category, seed.subCategory, seed.file);
  const media = resolveMediaAsset({
    slug,
    title: seed.title,
    category: seed.category,
    subCategory: seed.subCategory,
    mediaType,
    fallbackDuration: seed.duration,
    fallbackAspect: seed.aspectRatio,
  });

  const defaultTools =
    seed.category === "video"
      ? ["Premiere Pro", "DaVinci Resolve", "Sound Design"]
      : seed.category === "motion"
        ? ["After Effects", "Premiere Pro", "Illustrator"]
        : seed.category === "led"
          ? ["After Effects", "Cinema 4D", "Resolume Arena"]
          : ["Photoshop", "Illustrator", "InDesign"];

  const backdrops = [
    "project-backdrop-1",
    "project-backdrop-2",
    "project-backdrop-3",
  ] as const;

  return {
    slug,
    title: seed.title,
    tag: seed.tag,
    category: seed.category,
    subCategory: seed.subCategory,
    mediaType,
    summary: `${seed.subCategory} showcase crafted by Zayne Editz & Visuals for ${seed.client ?? "client production"}.`,
    description: `${seed.title} — ${seed.subCategory.toLowerCase()} piece produced and delivered under ${CATEGORY_META[seed.category].label}. Precision pacing, color finishing, and layout execution tailored to platform specifications.`,
    client: seed.client ?? "Zayne Studio Client",
    year: "2025",
    duration: media.duration,
    aspectRatio: media.aspectRatio,
    deliverables: [
      seed.subCategory,
      mediaType === "video" ? "1080p Streaming Master" : mediaType === "pdf" ? "Vector Master PDF" : "WebP Display & Print Ready",
      "Color & Branding Finish",
    ],
    tools: seed.tools ?? defaultTools,
    gradientClass: backdrops[index % backdrops.length],
    motionStyle:
      seed.category === "motion"
        ? "kinetic"
        : seed.category === "led"
          ? "waveform"
          : seed.category === "graphic"
            ? "identity"
            : "cinema",
    thumbnail: media.thumbnail,
    posterImage: media.posterImage,
    previewVideoUrl: media.previewVideoUrl,
    animationUrl: media.animationUrl,
    videoUrl: media.fullVideoUrl,
    qualityUrls: media.qualityUrls,
    imageUrl: media.responsiveImage?.src1600,
    imageSrcSet: media.responsiveImage?.srcSet,
    pdfUrl: media.pdfUrl,
    width: media.width,
    height: media.height,
    isCloudHosted: media.isCloudHosted,
  };
}

const RAW_ASSETS: RawAssetSeed[] = [
  // VIDEO EDITING -> BRAND ADS
  {
    folder: "VIDEO EDITING/BRAND ADS",
    file: "THE NIGHT VENDOR.mp4",
    title: "The Night Vendor",
    category: "video",
    subCategory: "Brand Ads",
    tag: "Brand Ad",
    duration: "01:05",
    client: "The Night Vendor",
  },
  {
    folder: "VIDEO EDITING/BRAND ADS",
    file: "POWERCARE AD THE CONTROL UPDATED.mp4",
    title: "Powercare — The Control",
    category: "video",
    subCategory: "Brand Ads",
    tag: "Brand Ad",
    duration: "01:15",
    client: "Powercare",
  },

  // VIDEO EDITING -> PRODUCTS
  {
    folder: "VIDEO EDITING/PRODUCTS",
    file: "ALPHA PACKAGE.mp4",
    title: "Alpha Package Campaign",
    category: "video",
    subCategory: "Products",
    tag: "Product Edit",
    duration: "00:45",
  },
  {
    folder: "VIDEO EDITING/PRODUCTS",
    file: "ALPHA PACK 11.mp4",
    title: "Alpha Pack Cutdown",
    category: "video",
    subCategory: "Products",
    tag: "Product Edit",
    duration: "00:35",
  },
  {
    folder: "VIDEO EDITING/PRODUCTS",
    file: "MEGA CC 1.mp4",
    title: "Mega CC Showcase I",
    category: "video",
    subCategory: "Products",
    tag: "Product Edit",
    duration: "00:30",
  },
  {
    folder: "VIDEO EDITING/PRODUCTS",
    file: "MEGA CC 11.mp4",
    title: "Mega CC Showcase II",
    category: "video",
    subCategory: "Products",
    tag: "Product Edit",
    duration: "00:30",
  },

  // VIDEO EDITING -> EVENTS
  {
    folder: "VIDEO EDITING/EVENTS",
    file: "TEQUILLA & BEE.mp4",
    title: "Tequilla & Bee",
    category: "video",
    subCategory: "Events",
    tag: "Event Recap",
    duration: "01:20",
  },
  {
    folder: "VIDEO EDITING/EVENTS",
    file: "TRIVA AND GAMES 1 .mp4",
    title: "Trivia & Games Highlights",
    category: "video",
    subCategory: "Events",
    tag: "Event Recap",
    duration: "01:10",
  },

  // VIDEO EDITING -> TEASERS (folder: TEASRES)
  {
    folder: "VIDEO EDITING/TEASRES",
    file: "ANNIVERSSARY AD FINAL.mp4",
    title: "Anniversary Celebration Teaser",
    category: "video",
    subCategory: "Teasers",
    tag: "Teaser Edit",
    duration: "00:50",
  },
  {
    folder: "VIDEO EDITING/TEASRES",
    file: "ASEDA TEASER CM.mp4",
    title: "Aseda Official Teaser",
    category: "video",
    subCategory: "Teasers",
    tag: "Teaser Edit",
    duration: "00:55",
  },
  {
    folder: "VIDEO EDITING/TEASRES",
    file: "FAITH CHORALE CONCERT LOADING ....mp4",
    title: "Faith Chorale Concert Loading",
    category: "video",
    subCategory: "Teasers",
    tag: "Teaser Edit",
    duration: "00:48",
  },
  {
    folder: "VIDEO EDITING/TEASRES",
    file: "INTRO Rev. Linda Barry-Adjokatse.mp4",
    title: "Rev. Linda Barry-Adjokatse Intro",
    category: "video",
    subCategory: "Teasers",
    tag: "Teaser Edit",
    duration: "01:30",
  },

  // MOTIONS -> ADS
  {
    folder: "MOTIONS/ADS",
    file: "BLACK FRIDAY MOTION 1.mp4",
    title: "Black Friday Promo I",
    category: "motion",
    subCategory: "Ads",
    tag: "Motion Ad",
    duration: "00:25",
  },
  {
    folder: "MOTIONS/ADS",
    file: "BLACK FRIDAY MOTION 2.mp4",
    title: "Black Friday Promo II",
    category: "motion",
    subCategory: "Ads",
    tag: "Motion Ad",
    duration: "00:25",
  },
  {
    folder: "MOTIONS/ADS",
    file: "BLACK FRIDAY MOTION 3.mp4",
    title: "Black Friday Promo III",
    category: "motion",
    subCategory: "Ads",
    tag: "Motion Ad",
    duration: "00:25",
  },
  {
    folder: "MOTIONS/ADS",
    file: "BLACK FRIDAY MOTION 4.mp4",
    title: "Black Friday Promo IV",
    category: "motion",
    subCategory: "Ads",
    tag: "Motion Ad",
    duration: "00:30",
  },

  // MOTIONS -> EVENTS
  {
    folder: "MOTIONS/EVENTS",
    file: "#4 Wizkid & Asake.mp4",
    title: "Wizkid & Asake — Kinetic Cut",
    category: "motion",
    subCategory: "Events",
    tag: "Event Motion",
    aspectRatio: "9:16",
    duration: "00:35",
  },
  {
    folder: "MOTIONS/EVENTS",
    file: "#1 JOGODO.mp4",
    title: "Jogodo Motion Flyer",
    category: "motion",
    subCategory: "Events",
    tag: "Event Motion",
    aspectRatio: "9:16",
    duration: "00:30",
  },
  {
    folder: "MOTIONS/EVENTS",
    file: "#3 raindance.mp4",
    title: "Raindance Motion Reel",
    category: "motion",
    subCategory: "Events",
    tag: "Event Motion",
    aspectRatio: "9:16",
    duration: "00:30",
  },
  {
    folder: "MOTIONS/EVENTS",
    file: "#5 shake it to the max.mp4",
    title: "Shake It To The Max",
    category: "motion",
    subCategory: "Events",
    tag: "Event Motion",
    aspectRatio: "9:16",
    duration: "00:30",
  },
  {
    folder: "MOTIONS/EVENTS",
    file: "#7 feza.mp4",
    title: "Feza Live Motion",
    category: "motion",
    subCategory: "Events",
    tag: "Event Motion",
    aspectRatio: "9:16",
    duration: "00:30",
  },
  {
    folder: "MOTIONS/EVENTS",
    file: "#8  Kidd Carder & Mavo.mp4",
    title: "Kidd Carder & Mavo",
    category: "motion",
    subCategory: "Events",
    tag: "Event Motion",
    aspectRatio: "9:16",
    duration: "00:30",
  },
  {
    folder: "MOTIONS/EVENTS",
    file: "#9Love Egbugomo.mp4",
    title: "Love Egbugomo Visual",
    category: "motion",
    subCategory: "Events",
    tag: "Event Motion",
    aspectRatio: "9:16",
    duration: "00:30",
  },
  {
    folder: "MOTIONS/EVENTS",
    file: "#10 GUNNA.mp4",
    title: "Gunna Motion Visual",
    category: "motion",
    subCategory: "Events",
    tag: "Event Motion",
    aspectRatio: "9:16",
    duration: "00:30",
  },
  {
    folder: "MOTIONS/EVENTS",
    file: "#10 GUNNAUP.mp4",
    title: "Gunna Up — Alt Cut",
    category: "motion",
    subCategory: "Events",
    tag: "Event Motion",
    aspectRatio: "9:16",
    duration: "00:30",
  },
  {
    folder: "MOTIONS/EVENTS",
    file: "#OVER.mp4",
    title: "Over — Typography Loop",
    category: "motion",
    subCategory: "Events",
    tag: "Event Motion",
    aspectRatio: "9:16",
    duration: "00:30",
  },
  {
    folder: "MOTIONS/EVENTS",
    file: "#Rema calm down.mp4",
    title: "Calm Down — Motion Flyer",
    category: "motion",
    subCategory: "Events",
    tag: "Event Motion",
    aspectRatio: "9:16",
    duration: "00:30",
  },
  {
    folder: "MOTIONS/EVENTS",
    file: "Comp 3_1.mp4",
    title: "Event Stage Loop III",
    category: "motion",
    subCategory: "Events",
    tag: "Event Motion",
    duration: "00:25",
  },
  {
    folder: "MOTIONS/EVENTS",
    file: "INTRO.mp4",
    title: "Main Show Opener",
    category: "motion",
    subCategory: "Events",
    tag: "Event Motion",
    duration: "00:20",
  },
  {
    folder: "MOTIONS/EVENTS",
    file: "Kofi Preprah Slide.mp4",
    title: "Kofi Peprah Slide Reveal",
    category: "motion",
    subCategory: "Events",
    tag: "Event Motion",
    duration: "00:25",
  },
  {
    folder: "MOTIONS/EVENTS",
    file: "MMM VIDEO AD.mp4",
    title: "MMM Event Video Ad",
    category: "motion",
    subCategory: "Events",
    tag: "Event Motion",
    duration: "00:40",
  },
  {
    folder: "MOTIONS/EVENTS",
    file: "VALENTINE ANIMATIONS.mp4",
    title: "Valentine Motion Special",
    category: "motion",
    subCategory: "Events",
    tag: "Event Motion",
    duration: "00:25",
  },

  // MOTIONS -> LOGO ANIMATIONS
  {
    folder: "MOTIONS/LOGO ANIMATIONS",
    file: "PHANTOMGRAPHY.mp4",
    title: "Phantomgraphy Logo Sting",
    category: "motion",
    subCategory: "Logo Animations",
    tag: "Logo Motion",
    duration: "00:12",
  },
  {
    folder: "MOTIONS/LOGO ANIMATIONS",
    file: "Aseda logo bg.mp4",
    title: "Aseda Brand Opener",
    category: "motion",
    subCategory: "Logo Animations",
    tag: "Logo Motion",
    duration: "00:15",
  },
  {
    folder: "MOTIONS/LOGO ANIMATIONS",
    file: "II.mp4",
    title: "Studio Mark Reveal II",
    category: "motion",
    subCategory: "Logo Animations",
    tag: "Logo Motion",
    duration: "00:20",
  },
  {
    folder: "MOTIONS/LOGO ANIMATIONS",
    file: "LOGO 1 ALL STARS.mp4",
    title: "All Stars Emblem Motion",
    category: "motion",
    subCategory: "Logo Animations",
    tag: "Logo Motion",
    duration: "00:15",
  },
  {
    folder: "MOTIONS/LOGO ANIMATIONS",
    file: "MEGHOSA.mp4",
    title: "Meghosa Crest Animation",
    category: "motion",
    subCategory: "Logo Animations",
    tag: "Logo Motion",
    duration: "00:14",
  },
  {
    folder: "MOTIONS/LOGO ANIMATIONS",
    file: "WEYGEY HEY INTRO.mp4",
    title: "Weygey Hey Intro",
    category: "motion",
    subCategory: "Logo Animations",
    tag: "Logo Motion",
    duration: "00:16",
  },
  {
    folder: "MOTIONS/LOGO ANIMATIONS",
    file: "WHAT DEY GO ON INTRO.mp4",
    title: "What Dey Go On Intro",
    category: "motion",
    subCategory: "Logo Animations",
    tag: "Logo Motion",
    duration: "00:18",
  },
  {
    folder: "MOTIONS/LOGO ANIMATIONS",
    file: "YOUTH UNFILTERED INTRO.mp4",
    title: "Youth Unfiltered Intro",
    category: "motion",
    subCategory: "Logo Animations",
    tag: "Logo Motion",
    duration: "00:15",
  },

  // MOTIONS -> LOWER THIRDS
  {
    folder: "MOTIONS/LOWER THIRDS",
    file: "African teams.mp4",
    title: "African Teams Broadcast Pack",
    category: "motion",
    subCategory: "Lower Thirds",
    tag: "Lower Thirds",
    duration: "00:18",
  },
  {
    folder: "MOTIONS/LOWER THIRDS",
    file: "Lawyer Kwabena Mensah.mp4",
    title: "Kwabena Mensah Nameplate",
    category: "motion",
    subCategory: "Lower Thirds",
    tag: "Lower Thirds",
    duration: "00:15",
  },

  // MOTIONS -> MONTAGES
  {
    folder: "MOTIONS/MONTAGES",
    file: "INTRO WITH SOUND.mp4",
    title: "Studio Intro Montage",
    category: "motion",
    subCategory: "Montages",
    tag: "Montage",
    duration: "00:25",
  },
  {
    folder: "MOTIONS/MONTAGES",
    file: "shege & vibe montage.mp4",
    title: "Shege & Vibe Montage",
    category: "motion",
    subCategory: "Montages",
    tag: "Montage",
    duration: "00:45",
  },

  // MOTIONS -> PRODUCTS
  {
    folder: "MOTIONS/PRODUCTS",
    file: "Your Drinks. One Smart Platform.mp4",
    title: "Your Drinks. One Smart Platform.",
    category: "motion",
    subCategory: "Products",
    tag: "Product Motion",
    duration: "00:45",
  },
  {
    folder: "MOTIONS/PRODUCTS",
    file: "ALPHA PACKAGE cedi.mp4",
    title: "Alpha Package — Cedi Motion",
    category: "motion",
    subCategory: "Products",
    tag: "Product Motion",
    duration: "00:25",
  },
  {
    folder: "MOTIONS/PRODUCTS",
    file: "From drinks to DJs.mp4",
    title: "From Drinks to DJs",
    category: "motion",
    subCategory: "Products",
    tag: "Product Motion",
    duration: "00:30",
  },
  {
    folder: "MOTIONS/PRODUCTS",
    file: "Enjoy Amazing Offers, Order Now.mp4",
    title: "Amazing Offers — Order Now",
    category: "motion",
    subCategory: "Products",
    tag: "Product Motion",
    duration: "00:20",
  },
  {
    folder: "MOTIONS/PRODUCTS",
    file: "NANA'S SHITO AD PORTRAIT.mp4",
    title: "Nana's Shito — Product Ad",
    category: "motion",
    subCategory: "Products",
    tag: "Product Motion",
    aspectRatio: "9:16",
    duration: "00:35",
  },
  {
    folder: "MOTIONS/PRODUCTS",
    file: "GRS.mp4",
    title: "GRS Product Reveal",
    category: "motion",
    subCategory: "Products",
    tag: "Product Motion",
    duration: "00:25",
  },
  {
    folder: "MOTIONS/PRODUCTS",
    file: "MINI CURL.mp4",
    title: "Mini Curl Promo",
    category: "motion",
    subCategory: "Products",
    tag: "Product Motion",
    duration: "00:22",
  },
  {
    folder: "MOTIONS/PRODUCTS",
    file: "MINI CURL No price.mp4",
    title: "Mini Curl Clean Cut",
    category: "motion",
    subCategory: "Products",
    tag: "Product Motion",
    duration: "00:22",
  },
  {
    folder: "MOTIONS/PRODUCTS",
    file: "CONDITIONER RAW CUT .mp4",
    title: "Conditioner Product Spot",
    category: "motion",
    subCategory: "Products",
    tag: "Product Motion",
    duration: "00:30",
  },
  {
    folder: "MOTIONS/PRODUCTS",
    file: "CURL DEFINER RAW CUT .mp4",
    title: "Curl Definer Spot",
    category: "motion",
    subCategory: "Products",
    tag: "Product Motion",
    duration: "00:30",
  },
  {
    folder: "MOTIONS/PRODUCTS",
    file: "LEAVE IN RAW CUT.mp4",
    title: "Leave-In Cream Motion",
    category: "motion",
    subCategory: "Products",
    tag: "Product Motion",
    duration: "00:30",
  },
  {
    folder: "MOTIONS/PRODUCTS",
    file: "SHAMPOO RAW CUT .mp4",
    title: "Shampoo Botanical Motion",
    category: "motion",
    subCategory: "Products",
    tag: "Product Motion",
    duration: "00:28",
  },
  {
    folder: "MOTIONS/PRODUCTS",
    file: "C2.mp4",
    title: "Product Loop C2",
    category: "motion",
    subCategory: "Products",
    tag: "Product Motion",
    duration: "00:20",
  },
  {
    folder: "MOTIONS/PRODUCTS",
    file: "C3.mp4",
    title: "Product Loop C3",
    category: "motion",
    subCategory: "Products",
    tag: "Product Motion",
    duration: "00:20",
  },
  {
    folder: "MOTIONS/PRODUCTS",
    file: "C4.mp4",
    title: "Product Loop C4",
    category: "motion",
    subCategory: "Products",
    tag: "Product Motion",
    duration: "00:20",
  },
  {
    folder: "MOTIONS/PRODUCTS",
    file: "C5.mp4",
    title: "Product Loop C5",
    category: "motion",
    subCategory: "Products",
    tag: "Product Motion",
    duration: "00:20",
  },
  {
    folder: "MOTIONS/PRODUCTS",
    file: "C6.mp4",
    title: "Product Loop C6",
    category: "motion",
    subCategory: "Products",
    tag: "Product Motion",
    duration: "00:20",
  },
  {
    folder: "MOTIONS/PRODUCTS",
    file: "BLACK FRIDAY MOTION 5.mp4",
    title: "Black Friday Product V",
    category: "motion",
    subCategory: "Products",
    tag: "Product Motion",
    duration: "00:25",
  },
  {
    folder: "MOTIONS/PRODUCTS",
    file: "BLACK FRIDAY MOTION 6.mp4",
    title: "Black Friday Product VI",
    category: "motion",
    subCategory: "Products",
    tag: "Product Motion",
    duration: "00:25",
  },
  {
    folder: "MOTIONS/PRODUCTS",
    file: "BLACK FRIDAY MOTION 7.mp4",
    title: "Black Friday Product VII",
    category: "motion",
    subCategory: "Products",
    tag: "Product Motion",
    duration: "00:25",
  },
  {
    folder: "MOTIONS/PRODUCTS",
    file: "BLACK FRIDAY MOTION 8.mp4",
    title: "Black Friday Product VIII",
    category: "motion",
    subCategory: "Products",
    tag: "Product Motion",
    duration: "00:25",
  },
  {
    folder: "MOTIONS/PRODUCTS",
    file: "BLACK FRIDAY MOTION 9.mp4",
    title: "Black Friday Product IX",
    category: "motion",
    subCategory: "Products",
    tag: "Product Motion",
    duration: "00:25",
  },
  {
    folder: "MOTIONS/PRODUCTS",
    file: "BLACK FRIDAY MOTION 10.mp4",
    title: "Black Friday Product X",
    category: "motion",
    subCategory: "Products",
    tag: "Product Motion",
    duration: "00:25",
  },
  {
    folder: "MOTIONS/PRODUCTS",
    file: "BLACK FRIDAY MOTION 11.mp4",
    title: "Black Friday Product XI",
    category: "motion",
    subCategory: "Products",
    tag: "Product Motion",
    duration: "00:25",
  },

  // ON SCREEN LED VISUALS
  {
    folder: "ON SCREEN LED VISUALS",
    file: "SPIRIT & FIRE 2.mp4",
    title: "Spirit & Fire — Stage Visual",
    category: "led",
    subCategory: "Stage Visuals",
    tag: "LED Visual",
    duration: "01:40",
  },
  {
    folder: "ON SCREEN LED VISUALS",
    file: "BURN.mp4",
    title: "Burn — Concert Backdrop",
    category: "led",
    subCategory: "Stage Visuals",
    tag: "LED Visual",
    duration: "01:45",
  },
  {
    folder: "ON SCREEN LED VISUALS",
    file: "FIRST SONG VISUAL.mp4",
    title: "First Song LED Visual",
    category: "led",
    subCategory: "Stage Visuals",
    tag: "LED Visual",
    duration: "01:50",
  },
  {
    folder: "ON SCREEN LED VISUALS",
    file: "SECOND SONG VISUALS.mp4",
    title: "Second Song LED Visual",
    category: "led",
    subCategory: "Stage Visuals",
    tag: "LED Visual",
    duration: "01:50",
  },
  {
    folder: "ON SCREEN LED VISUALS",
    file: "LAST SONG VISUAL.mp4",
    title: "Finale Stage Visual",
    category: "led",
    subCategory: "Stage Visuals",
    tag: "LED Visual",
    duration: "01:50",
  },
  {
    folder: "ON SCREEN LED VISUALS",
    file: "MR ODOGWU.mp4",
    title: "Mr Odogwu — Live Screen",
    category: "led",
    subCategory: "Stage Visuals",
    tag: "LED Visual",
    duration: "01:25",
  },
  {
    folder: "ON SCREEN LED VISUALS",
    file: "YESU - Copy.mp4",
    title: "Yesu — Worship Backdrop",
    category: "led",
    subCategory: "Stage Visuals",
    tag: "LED Visual",
    duration: "00:45",
  },

  // GRAPHIC DESIGNING -> BRANDING
  {
    folder: "GRAPHIC DESIGNING/BRANDING",
    file: "COCO SPA T SHIRT BLACK.jpg",
    title: "Coco Spa Tee — Obsidian",
    category: "graphic",
    subCategory: "Branding",
    tag: "Branding",
    mediaType: "image",
    client: "Coco Spa",
    aspectRatio: "1:1",
  },
  {
    folder: "GRAPHIC DESIGNING/BRANDING",
    file: "COCO SPA T SHIRT ORANGE.jpg",
    title: "Coco Spa Tee — Amber",
    category: "graphic",
    subCategory: "Branding",
    tag: "Branding",
    mediaType: "image",
    client: "Coco Spa",
    aspectRatio: "1:1",
  },
  {
    folder: "GRAPHIC DESIGNING/BRANDING",
    file: "COCO SPA T SHIRT WHITE.jpg",
    title: "Coco Spa Tee — Ivory",
    category: "graphic",
    subCategory: "Branding",
    tag: "Branding",
    mediaType: "image",
    client: "Coco Spa",
    aspectRatio: "1:1",
  },
  {
    folder: "GRAPHIC DESIGNING/BRANDING",
    file: "TENT MK.png",
    title: "Branded Event Canopy Tent",
    category: "graphic",
    subCategory: "Branding",
    tag: "Branding",
    mediaType: "image",
    aspectRatio: "16:9",
  },
  {
    folder: "GRAPHIC DESIGNING/BRANDING",
    file: "SAMPLING TABLE  31.5 X 31.5 INCHES.jpg",
    title: "Sampling Table Display (31.5 x 31.5)",
    category: "graphic",
    subCategory: "Branding",
    tag: "Branding",
    mediaType: "image",
    aspectRatio: "1:1",
  },
  {
    folder: "GRAPHIC DESIGNING/BRANDING",
    file: "SAMPLING TABLE 31.5 X 11.5 INCHES.jpg",
    title: "Sampling Table Wrap (31.5 x 11.5)",
    category: "graphic",
    subCategory: "Branding",
    tag: "Branding",
    mediaType: "image",
    aspectRatio: "16:9",
  },
  {
    folder: "GRAPHIC DESIGNING/BRANDING",
    file: "SAMPLING TABLE 31.5 X 15.jpg",
    title: "Sampling Table Fascia (31.5 x 15)",
    category: "graphic",
    subCategory: "Branding",
    tag: "Branding",
    mediaType: "image",
    aspectRatio: "16:9",
  },

  // GRAPHIC DESIGNING -> COVER ARTS
  {
    folder: "GRAPHIC DESIGNING/COVER ARTS",
    file: "COVER ARTSSTRAIGHT FROM MARS.jpg",
    title: "Straight From Mars — Cover Art",
    category: "graphic",
    subCategory: "Cover Arts",
    tag: "Cover Art",
    mediaType: "image",
    aspectRatio: "1:1",
  },
  {
    folder: "GRAPHIC DESIGNING/COVER ARTS",
    file: "AJEII.jpg",
    title: "Ajeii — Single Artwork",
    category: "graphic",
    subCategory: "Cover Arts",
    tag: "Cover Art",
    mediaType: "image",
    aspectRatio: "1:1",
  },
  {
    folder: "GRAPHIC DESIGNING/COVER ARTS",
    file: "KISS YOUR HAND.jpg",
    title: "Kiss Your Hand — Release Art",
    category: "graphic",
    subCategory: "Cover Arts",
    tag: "Cover Art",
    mediaType: "image",
    aspectRatio: "1:1",
  },

  // GRAPHIC DESIGNING -> FLYERS/CHURCH
  {
    folder: "GRAPHIC DESIGNING/FLYERS/CHURCH",
    file: "IGNITE LBU.2.jpg",
    title: "Ignite LBU Program Flyer",
    category: "graphic",
    subCategory: "Church Flyers",
    tag: "Church Flyer",
    mediaType: "image",
    aspectRatio: "4:5",
  },
  {
    folder: "GRAPHIC DESIGNING/FLYERS/CHURCH",
    file: "8X8 BANNER.jpg",
    title: "8x8 Convention Stage Banner",
    category: "graphic",
    subCategory: "Church Flyers",
    tag: "Church Flyer",
    mediaType: "image",
    aspectRatio: "1:1",
  },
  {
    folder: "GRAPHIC DESIGNING/FLYERS/CHURCH",
    file: "AWARENESS FLYER 1.jpg",
    title: "Awareness Campaign Flyer I",
    category: "graphic",
    subCategory: "Church Flyers",
    tag: "Church Flyer",
    mediaType: "image",
    aspectRatio: "4:5",
  },
  {
    folder: "GRAPHIC DESIGNING/FLYERS/CHURCH",
    file: "AWARENESS FLYER 2.jpg",
    title: "Awareness Campaign Flyer II",
    category: "graphic",
    subCategory: "Church Flyers",
    tag: "Church Flyer",
    mediaType: "image",
    aspectRatio: "4:5",
  },
  {
    folder: "GRAPHIC DESIGNING/FLYERS/CHURCH",
    file: "AWARENESS FLYER 4.jpg",
    title: "Awareness Campaign Flyer IV",
    category: "graphic",
    subCategory: "Church Flyers",
    tag: "Church Flyer",
    mediaType: "image",
    aspectRatio: "4:5",
  },
  {
    folder: "GRAPHIC DESIGNING/FLYERS/CHURCH",
    file: "CHRISTMAS CONVENTION FLYER.jpg",
    title: "Christmas Convention Main Flyer",
    category: "graphic",
    subCategory: "Church Flyers",
    tag: "Church Flyer",
    mediaType: "image",
    aspectRatio: "4:5",
  },
  {
    folder: "GRAPHIC DESIGNING/FLYERS/CHURCH",
    file: "CHRISTMAS CONVENTION 5.jpg",
    title: "Christmas Convention Countdown",
    category: "graphic",
    subCategory: "Church Flyers",
    tag: "Church Flyer",
    mediaType: "image",
    aspectRatio: "4:5",
  },
  {
    folder: "GRAPHIC DESIGNING/FLYERS/CHURCH",
    file: "CROSS OVER.jpg",
    title: "Cross Over Service Flyer",
    category: "graphic",
    subCategory: "Church Flyers",
    tag: "Church Flyer",
    mediaType: "image",
    aspectRatio: "4:5",
  },

  // GRAPHIC DESIGNING -> FLYERS/COPORATES
  {
    folder: "GRAPHIC DESIGNING/FLYERS/COPORATES",
    file: "FLYERSArtboard 1.jpg",
    title: "Corporate Promo Flyer I",
    category: "graphic",
    subCategory: "Corporate Flyers",
    tag: "Corporate Flyer",
    mediaType: "image",
    aspectRatio: "4:5",
  },
  {
    folder: "GRAPHIC DESIGNING/FLYERS/COPORATES",
    file: "FLYERSArtboard 1 copy.jpg",
    title: "Corporate Promo Flyer II",
    category: "graphic",
    subCategory: "Corporate Flyers",
    tag: "Corporate Flyer",
    mediaType: "image",
    aspectRatio: "4:5",
  },
  {
    folder: "GRAPHIC DESIGNING/FLYERS/COPORATES",
    file: "FLYERSSOCIAL FLYER 1.jpg",
    title: "Social Brand Campaign I",
    category: "graphic",
    subCategory: "Corporate Flyers",
    tag: "Corporate Flyer",
    mediaType: "image",
    aspectRatio: "1:1",
  },
  {
    folder: "GRAPHIC DESIGNING/FLYERS/COPORATES",
    file: "FLYERSSOCIAL FLYER 1 copy.jpg",
    title: "Social Brand Campaign II",
    category: "graphic",
    subCategory: "Corporate Flyers",
    tag: "Corporate Flyer",
    mediaType: "image",
    aspectRatio: "1:1",
  },
  {
    folder: "GRAPHIC DESIGNING/FLYERS/COPORATES",
    file: "FLYERSSOCIAL FLYER 1 copy 2.jpg",
    title: "Social Brand Campaign III",
    category: "graphic",
    subCategory: "Corporate Flyers",
    tag: "Corporate Flyer",
    mediaType: "image",
    aspectRatio: "1:1",
  },
  {
    folder: "GRAPHIC DESIGNING/FLYERS/COPORATES",
    file: "FLYERSSOCIAL FLYER 1 copy 3.jpg",
    title: "Social Brand Campaign IV",
    category: "graphic",
    subCategory: "Corporate Flyers",
    tag: "Corporate Flyer",
    mediaType: "image",
    aspectRatio: "1:1",
  },

  // GRAPHIC DESIGNING -> LOGOS (PDFs)
  {
    folder: "GRAPHIC DESIGNING/LOGOS",
    file: "AFRICAN ROOT WORLDWIDE LOGO.pdf",
    title: "African Root Worldwide Logo",
    category: "graphic",
    subCategory: "Logos",
    tag: "Logo Identity",
    mediaType: "pdf",
    client: "African Root Worldwide",
    aspectRatio: "1:1",
  },
  {
    folder: "GRAPHIC DESIGNING/LOGOS",
    file: "GE AGRIVISTA LOGO.pdf",
    title: "GE Agrivista Brand Logo",
    category: "graphic",
    subCategory: "Logos",
    tag: "Logo Identity",
    mediaType: "pdf",
    client: "GE Agrivista",
    aspectRatio: "1:1",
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
      "Video edits, kinetic motion pieces, LED stage visuals, and graphic design systems from the Zayne Studio vault.",
  },
  video: {
    label: "Video Editing",
    title: "Video Editing",
    description:
      "Brand commercials, product spots, event recaps, and rhythmic teasers.",
  },
  motion: {
    label: "Motion Design",
    title: "Motion Design",
    description:
      "Animated ads, event motion flyers, logo stings, lower thirds, and product motion reels.",
  },
  graphic: {
    label: "Graphic Design",
    title: "Graphic & Brand Design",
    description:
      "Branding merchandise, cover arts, church and corporate flyers, and vector logos.",
  },
  led: {
    label: "LED Visuals",
    title: "On-Screen LED Visuals",
    description:
      "Widescreen stage backdrops and live performance visual loops engineered for concert LED walls.",
  },
};

export const CATEGORY_SUBFOLDERS: Record<ProjectCategory, string[]> = {
  video: ["Brand Ads", "Products", "Events", "Teasers"],
  motion: [
    "Ads",
    "Events",
    "Logo Animations",
    "Lower Thirds",
    "Montages",
    "Products",
  ],
  graphic: [
    "Branding",
    "Cover Arts",
    "Church Flyers",
    "Corporate Flyers",
    "Logos",
  ],
  led: [],
};

export const PROJECTS: ProjectItem[] = RAW_ASSETS.map(buildAssetProject);

const FEATURED_SLUGS = new Set([
  "video-brand-ads-the-night-vendor",
  "motion-events-4-wizkid-asake",
  "led-stage-visuals-spirit-fire-2",
  "graphic-cover-arts-cover-artsstraight-from-mars",
  "motion-logo-animations-phantomgraphy",
  "graphic-church-flyers-ignite-lbu-2",
]);

export const FEATURED_PROJECTS: ProjectItem[] = PROJECTS.filter((p) =>
  FEATURED_SLUGS.has(p.slug)
);
