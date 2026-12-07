import fs from "node:fs/promises";
import path from "node:path";

const ROOT = process.cwd();
const VIDEO_REPORT = path.join(ROOT, "client-media", "processed", "video-optimization-report.json");
const AUDIT_FILE = path.join(ROOT, "client-media", "media-audit.json");
const CLOUDINARY_MANIFEST = path.join(ROOT, "client-media", "processed", "cloudinary-manifest.json");
const OUT_CLOUD_URLS = path.join(ROOT, "src", "data", "cloudinary-urls.json");
const OUT_VIDEO_META = path.join(ROOT, "src", "data", "media-meta.json");

function formatDuration(sec) {
  const s = Math.max(1, Math.round(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
}

function detectAspect(w, h) {
  if (!w || !h) return "16:9";
  const ratio = w / h;
  if (ratio < 0.72) return "9:16";
  if (ratio < 0.92) return "4:5";
  if (ratio <= 1.15) return "1:1";
  if (ratio > 2.1) return "2.39:1";
  return "16:9";
}

function toSlug(category, subCategory, file) {
  const stem = file.replace(/\.[^/.]+$/, "");
  return `${category}-${subCategory}-${stem}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

async function main() {
  const videoReport = JSON.parse(await fs.readFile(VIDEO_REPORT, "utf8"));
  const audit = JSON.parse(await fs.readFile(AUDIT_FILE, "utf8"));
  const auditByPath = new Map(audit.items.map((item) => [item.path, item]));

  let manifest = { assets: {} };
  try {
    manifest = JSON.parse(await fs.readFile(CLOUDINARY_MANIFEST, "utf8"));
  } catch {
    // Manifest not created yet before Cloudinary upload
  }

  const cloudUrls = {};
  for (const [slug, entry] of Object.entries(manifest.assets ?? {})) {
    if (entry?.secureUrl) {
      cloudUrls[slug] = entry.secureUrl;
    }
  }
  await fs.writeFile(OUT_CLOUD_URLS, JSON.stringify(cloudUrls, null, 2) + "\n");

  const metaMap = {};

  for (const v of videoReport.items) {
    metaMap[v.slug] = {
      width: v.width,
      height: v.height,
      durationSec: v.durationSec,
      duration: formatDuration(v.durationSec),
      aspectRatio: detectAspect(v.width, v.height),
      hasAnimationWebm: Boolean(v.animationWebmUrl),
    };
  }

  // Parse non-video items from src/data/projects.ts so images/PDFs also get exact audit dimensions
  const src = await fs.readFile(path.join(ROOT, "src", "data", "projects.ts"), "utf8");
  const blocks = src.split(/\{\s*\r?\n\s*folder:/).slice(1);
  for (const block of blocks) {
    const chunk = "folder:" + block.split(/\r?\n\s*\},/)[0];
    const folder = chunk.match(/folder:\s*"([^"]+)"/)?.[1];
    const file = chunk.match(/file:\s*"([^"]+)"/)?.[1];
    const category = chunk.match(/category:\s*"([^"]+)"/)?.[1];
    const subCategory = chunk.match(/subCategory:\s*"([^"]+)"/)?.[1];
    const mediaType = chunk.match(/mediaType:\s*"([^"]+)"/)?.[1] ?? "video";
    if (!folder || !file || !category || !subCategory || mediaType === "video") continue;

    const slug = toSlug(category, subCategory, file);
    const auditEntry = auditByPath.get(`public/images/WEBSITE ASSETS/PORTFOLIO/${folder}/${file}`);
    const w = auditEntry?.width ?? 1200;
    const h = auditEntry?.height ?? 1200;
    metaMap[slug] = {
      width: w,
      height: h,
      aspectRatio: detectAspect(w, h),
    };
  }

  await fs.writeFile(OUT_VIDEO_META, JSON.stringify(metaMap, null, 2) + "\n");
  console.log(`Synced media-meta.json (${Object.keys(metaMap).length} items) and cloudinary-urls.json (${Object.keys(cloudUrls).length} URLs).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
