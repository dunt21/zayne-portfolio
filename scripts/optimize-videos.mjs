import { execFile } from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";

import ffmpegStatic from "ffmpeg-static";

const execFileAsync = promisify(execFile);
const ROOT = process.cwd();
const ORIGINALS = path.join(ROOT, "client-media", "originals");
const PORTFOLIO_ORIG = path.join(ORIGINALS, "WEBSITE ASSETS", "PORTFOLIO");
const BRAND_ORIG = path.join(ORIGINALS, "WEBSITE ASSETS", "BRAND STUFFS");
const AUDIT = JSON.parse(
  await fs.readFile(path.join(ROOT, "client-media", "media-audit.json"), "utf8")
);

const FEATURED_SLUGS = new Set([
  "showreel-2025",
  "video-brand-ads-the-night-vendor",
  "motion-events-4-wizkid-asake",
  "led-stage-visuals-spirit-fire-2",
  "motion-logo-animations-phantomgraphy",
]);

function toSlug(category, subCategory, file) {
  const stem = file.replace(/\.[^/.]+$/, "");
  return `${category}-${subCategory}-${stem}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

async function parseVideoSeeds() {
  const src = await fs.readFile(path.join(ROOT, "src", "data", "projects.ts"), "utf8");
  const blocks = src.split(/\{\s*\r?\n\s*folder:/).slice(1);
  const seeds = [
    {
      slug: "showreel-2025",
      category: "motion",
      subCategory: "Showreel",
      origPath: path.join(BRAND_ORIG, "INTERFACE BACKGROUND.mp4"),
      auditRel: "public/images/WEBSITE ASSETS/BRAND STUFFS/INTERFACE BACKGROUND.mp4",
    },
  ];

  for (const block of blocks) {
    const chunk = "folder:" + block.split(/\r?\n\s*\},/)[0];
    const folder = chunk.match(/folder:\s*"([^"]+)"/)?.[1];
    const file = chunk.match(/file:\s*"([^"]+)"/)?.[1];
    const category = chunk.match(/category:\s*"([^"]+)"/)?.[1];
    const subCategory = chunk.match(/subCategory:\s*"([^"]+)"/)?.[1];
    const mediaType = chunk.match(/mediaType:\s*"([^"]+)"/)?.[1] ?? "video";
    if (folder && file && category && subCategory && mediaType === "video") {
      seeds.push({
        slug: toSlug(category, subCategory, file),
        category,
        subCategory,
        origPath: path.join(PORTFOLIO_ORIG, folder, file),
        auditRel: `public/images/WEBSITE ASSETS/PORTFOLIO/${folder}/${file}`,
      });
    }
  }
  return seeds;
}

async function fileSize(p) {
  try {
    const s = await fs.stat(p);
    return s.size;
  } catch {
    return 0;
  }
}

async function encodeFullMp4(src, dest, hasAudio, crf = 24, maxrate = "4000k") {
  const args = [
    "-y",
    "-i",
    src,
    "-vf",
    "scale='if(gte(iw,ih),min(1920,iw),-2)':'if(gt(ih,iw),min(1920,ih),-2)'",
    "-c:v",
    "libx264",
    "-profile:v",
    "high",
    "-level:v",
    "4.1",
    "-pix_fmt",
    "yuv420p",
    "-crf",
    String(crf),
    "-preset",
    "fast",
    "-maxrate",
    maxrate,
    "-bufsize",
    `${Number.parseInt(maxrate, 10) * 2}k`,
    "-movflags",
    "+faststart",
    ...(hasAudio ? ["-c:a", "aac", "-b:a", "128k", "-ac", "2"] : ["-an"]),
    dest,
  ];
  await execFileAsync(ffmpegStatic, args, { maxBuffer: 1024 * 1024 * 16 });
}

async function encodePreviewClip(src, dest, durationSec) {
  const start = durationSec > 6 ? "0.5" : "0";
  const clipLen = Math.min(3.5, Math.max(1.5, durationSec)).toFixed(2);
  await execFileAsync(
    ffmpegStatic,
    [
      "-y",
      "-ss",
      start,
      "-t",
      clipLen,
      "-i",
      src,
      "-vf",
      "scale='if(gte(iw,ih),min(480,iw),-2)':'if(gt(ih,iw),min(480,ih),-2)'",
      "-c:v",
      "libx264",
      "-profile:v",
      "main",
      "-pix_fmt",
      "yuv420p",
      "-crf",
      "29",
      "-preset",
      "fast",
      "-an",
      "-movflags",
      "+faststart",
      dest,
    ],
    { maxBuffer: 1024 * 1024 * 16 }
  );
}

async function encodeWebmLoop(src, dest, durationSec) {
  const start = durationSec > 6 ? "0.5" : "0";
  const clipLen = Math.min(3.5, Math.max(1.5, durationSec)).toFixed(2);
  await execFileAsync(
    ffmpegStatic,
    [
      "-y",
      "-ss",
      start,
      "-t",
      clipLen,
      "-i",
      src,
      "-vf",
      "scale='if(gte(iw,ih),min(480,iw),-2)':'if(gt(ih,iw),min(480,ih),-2)'",
      "-c:v",
      "libvpx-vp9",
      "-crf",
      "34",
      "-b:v",
      "0",
      "-deadline",
      "realtime",
      "-cpu-used",
      "4",
      "-an",
      dest,
    ],
    { maxBuffer: 1024 * 1024 * 16 }
  );
}

async function main() {
  const seeds = await parseVideoSeeds();
  const auditByPath = new Map(AUDIT.items.map((item) => [item.path, item]));
  const results = new Array(seeds.length);
  let nextIndex = 0;

  async function processOne(seed, idx) {
    const meta = auditByPath.get(seed.auditRel) ?? {};
    const origSize = (await fileSize(seed.origPath)) || meta.bytes || 0;
    if (!origSize) {
      console.warn(`Missing source video: ${seed.origPath}`);
      return;
    }

    const folderKind = seed.category === "motion" ? "animations" : "videos";
    const fullDest = path.join(ROOT, "client-media", "processed", folderKind, `${seed.slug}.mp4`);
    const previewDest = path.join(ROOT, "public", "videos", "previews", `${seed.slug}.mp4`);

    let encodedFull = 0;
    let encodedPreview = 0;
    let encodedWebm = 0;

    let fSize = await fileSize(fullDest);
    const forceReencode = process.argv.includes("--hq");
    if (forceReencode || fSize < 10_000) {
      console.log(`[${idx + 1}/${seeds.length}] Encoding full MP4: ${seed.slug} (orig ${(origSize / 1048576).toFixed(1)} MB)`);
      await encodeFullMp4(seed.origPath, fullDest, Boolean(meta.hasAudio), 19, "8500k");
      fSize = await fileSize(fullDest);
      if (fSize > 95 * 1024 * 1024) {
        console.log(`  -> Re-encoding ${seed.slug} at CRF 22 to stay < 100 MB Cloudinary limit`);
        await encodeFullMp4(seed.origPath, fullDest, Boolean(meta.hasAudio), 22, "4500k");
        fSize = await fileSize(fullDest);
      }
      if (fSize > 95 * 1024 * 1024) {
        console.log(`  -> Re-encoding ${seed.slug} at CRF 25 to stay < 100 MB Cloudinary limit`);
        await encodeFullMp4(seed.origPath, fullDest, Boolean(meta.hasAudio), 25, "2800k");
        fSize = await fileSize(fullDest);
      }
      encodedFull = 1;
    }

    let pSize = await fileSize(previewDest);
    if (pSize < 2_000) {
      await encodePreviewClip(fullDest, previewDest, meta.durationSec ?? 5);
      pSize = await fileSize(previewDest);
      encodedPreview = 1;
    }

    let webmSize = 0;
    if (FEATURED_SLUGS.has(seed.slug)) {
      const webmDest = path.join(ROOT, "public", "animations", `${seed.slug}.webm`);
      webmSize = await fileSize(webmDest);
      if (webmSize < 2_000) {
        await encodeWebmLoop(fullDest, webmDest, meta.durationSec ?? 5);
        webmSize = await fileSize(webmDest);
        encodedWebm = 1;
      }
    }

    results[idx] = {
      slug: seed.slug,
      category: seed.category,
      subCategory: seed.subCategory,
      folderKind,
      processedPath: path.relative(ROOT, fullDest).replace(/\\/g, "/"),
      previewUrl: `/videos/previews/${seed.slug}.mp4`,
      animationWebmUrl: FEATURED_SLUGS.has(seed.slug) ? `/animations/${seed.slug}.webm` : undefined,
      durationSec: meta.durationSec ?? 30,
      width: meta.width ?? 1920,
      height: meta.height ?? 1080,
      fps: meta.fps ?? 30,
      hasAudio: Boolean(meta.hasAudio),
      origBytes: origSize,
      fullBytes: fSize,
      previewBytes: pSize,
      webmBytes: webmSize,
      encodedFull,
      encodedPreview,
      encodedWebm,
      origMB: Number((origSize / 1048576).toFixed(2)),
      fullMB: Number((fSize / 1048576).toFixed(2)),
      previewKB: Number((pSize / 1024).toFixed(1)),
    };
  }

  const workers = Array.from({ length: 2 }, async () => {
    while (nextIndex < seeds.length) {
      const idx = nextIndex++;
      await processOne(seeds[idx], idx);
    }
  });
  await Promise.all(workers);

  const valid = results.filter(Boolean);
  const origBytes = valid.reduce((a, r) => a + r.origBytes, 0);
  const fullBytes = valid.reduce((a, r) => a + r.fullBytes, 0);
  const previewBytes = valid.reduce((a, r) => a + r.previewBytes, 0);
  const webmBytes = valid.reduce((a, r) => a + r.webmBytes, 0);

  const report = {
    generatedAt: new Date().toISOString(),
    totalVideos: valid.length,
    encodedFullThisRun: valid.reduce((a, r) => a + r.encodedFull, 0),
    encodedPreviewThisRun: valid.reduce((a, r) => a + r.encodedPreview, 0),
    encodedWebmThisRun: valid.reduce((a, r) => a + r.encodedWebm, 0),
    originalTotalMB: Number((origBytes / 1048576).toFixed(2)),
    processedFullTotalMB: Number((fullBytes / 1048576).toFixed(2)),
    previewsTotalMB: Number((previewBytes / 1048576).toFixed(2)),
    webmTotalMB: Number((webmBytes / 1048576).toFixed(2)),
    maxSingleFullMB: Math.max(...valid.map((r) => r.fullMB)),
    items: valid,
  };

  await fs.writeFile(
    path.join(ROOT, "client-media", "processed", "video-optimization-report.json"),
    JSON.stringify(report, null, 2)
  );
  console.log("Video optimization complete:", {
    totalVideos: report.totalVideos,
    originalGB: (report.originalTotalMB / 1024).toFixed(2),
    processedFullMB: report.processedFullTotalMB,
    previewsTotalMB: report.previewsTotalMB,
    maxSingleFullMB: report.maxSingleFullMB,
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
