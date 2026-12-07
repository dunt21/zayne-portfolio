import { execFile } from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";

import ffmpegStatic from "ffmpeg-static";
import sharp from "sharp";

const execFileAsync = promisify(execFile);
const ROOT = process.cwd();
const ORIGINALS = path.join(ROOT, "client-media", "originals");
const PORTFOLIO_ORIG = path.join(ORIGINALS, "WEBSITE ASSETS", "PORTFOLIO");
const BRAND_ORIG = path.join(ORIGINALS, "WEBSITE ASSETS", "BRAND STUFFS");
const LEGACY_ORIG = path.join(ORIGINALS, "legacy-root");

const AUDIT = JSON.parse(
  await fs.readFile(path.join(ROOT, "client-media", "media-audit.json"), "utf8")
);

function getDuration(relOrigPath) {
  const normalized = `public/images/${relOrigPath}`.replace(/\\/g, "/");
  const entry = AUDIT.items.find((i) => i.path === normalized);
  return entry?.durationSec ?? 5;
}

function toSlug(category, subCategory, file) {
  const stem = file.replace(/\.[^/.]+$/, "");
  return `${category}-${subCategory}-${stem}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

// Extract exact folder/file seeds from src/data/projects.ts so every slug matches 1:1
async function parseProjectSeeds() {
  const src = await fs.readFile(path.join(ROOT, "src", "data", "projects.ts"), "utf8");
  const blocks = src.split(/\{\s*\r?\n\s*folder:/).slice(1);
  const seeds = [];
  for (const block of blocks) {
    const chunk = "folder:" + block.split(/\r?\n\s*\},/)[0];
    const folder = chunk.match(/folder:\s*"([^"]+)"/)?.[1];
    const file = chunk.match(/file:\s*"([^"]+)"/)?.[1];
    const category = chunk.match(/category:\s*"([^"]+)"/)?.[1];
    const subCategory = chunk.match(/subCategory:\s*"([^"]+)"/)?.[1];
    const mediaType = chunk.match(/mediaType:\s*"([^"]+)"/)?.[1] ?? "video";
    if (folder && file && category && subCategory) {
      seeds.push({
        folder,
        file,
        category,
        subCategory,
        mediaType,
        slug: toSlug(category, subCategory, file),
      });
    }
  }
  return seeds;
}

async function exists(p) {
  try {
    await fs.access(p);
    return true;
  } catch {
    return false;
  }
}

async function optimizeBrandAndLegacy() {
  let count = 0;

  // 1. Hero background
  const heroBgSrc = path.join(LEGACY_ORIG, "hero-bg.jpg");
  for (const width of [800, 1600]) {
    const out = path.join(ROOT, "public", "images", "hero", `hero-bg-${width}.webp`);
    await sharp(heroBgSrc)
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: 82 })
      .toFile(out);
    count++;
  }

  // 2. Hero transparent cutout portrait
  const heroPortraitSrc = path.join(BRAND_ORIG, "Profile Picture - no bg.png");
  for (const width of [480, 800]) {
    const out = path.join(ROOT, "public", "images", "hero", `portrait-${width}.webp`);
    await sharp(heroPortraitSrc)
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: 85, alphaQuality: 95 })
      .toFile(out);
    count++;
  }

  // 3. About portrait
  const aboutPortraitSrc = path.join(BRAND_ORIG, "Profile Picture.png");
  for (const width of [480, 800]) {
    const out = path.join(ROOT, "public", "images", "about", `about-portrait-${width}.webp`);
    await sharp(aboutPortraitSrc)
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: 84 })
      .toFile(out);
    count++;
  }

  // 4. Logo banner (transparent PNG + WebP)
  const logoSrc = path.join(BRAND_ORIG, "banner.png");
  for (const width of [400, 800]) {
    const out = path.join(ROOT, "public", "logos", `banner-${width}.webp`);
    await sharp(logoSrc)
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: 90, alphaQuality: 100 })
      .toFile(out);
    count++;
  }
  await sharp(logoSrc)
    .resize({ width: 800, withoutEnlargement: true })
    .png({ compressionLevel: 9, palette: true })
    .toFile(path.join(ROOT, "public", "logos", "banner.png"));
  count++;

  // 5. Service card images
  const legacyFiles = await fs.readdir(LEGACY_ORIG);
  for (const name of legacyFiles) {
    if (!name.startsWith("service-") || !name.endsWith(".jpg")) continue;
    const stem = name.replace(/\.jpg$/, "");
    const src = path.join(LEGACY_ORIG, name);
    await sharp(src)
      .resize({ width: 800, withoutEnlargement: true })
      .webp({ quality: 82 })
      .toFile(path.join(ROOT, "public", "images", "projects", `${stem}.webp`));
    await sharp(src)
      .resize({ width: 480, withoutEnlargement: true })
      .webp({ quality: 78 })
      .toFile(path.join(ROOT, "public", "images", "thumbnails", `${stem}.webp`));
    count += 2;
  }

  // Clean unoptimized copies from root public/images/
  for (const oldName of ["hero-bg.jpg", ...legacyFiles.filter((f) => f.startsWith("service-"))]) {
    const p = path.join(ROOT, "public", "images", oldName);
    if (await exists(p)) await fs.unlink(p);
  }

  return count;
}

async function extractVideoPosterFrame(videoPath, outPng, durationSec) {
  const seekSec = Math.min(2.0, Math.max(0.4, durationSec * 0.2)).toFixed(2);
  await execFileAsync(ffmpegStatic, [
    "-y",
    "-ss",
    seekSec,
    "-i",
    videoPath,
    "-frames:v",
    "1",
    "-q:v",
    "2",
    outPng,
  ]);
}

async function main() {
  let optimizedCount = await optimizeBrandAndLegacy();
  let postersGenerated = 0;

  const seeds = await parseProjectSeeds();
  const tmpPoster = path.join(ROOT, "client-media", "processed", "_tmp_frame.png");

  // Showreel poster & thumbnail
  const showreelVideo = path.join(BRAND_ORIG, "INTERFACE BACKGROUND.mp4");
  const showreelDur = getDuration("WEBSITE ASSETS/BRAND STUFFS/INTERFACE BACKGROUND.mp4");
  await extractVideoPosterFrame(showreelVideo, tmpPoster, showreelDur);
  await sharp(tmpPoster)
    .resize({ width: 1280, withoutEnlargement: true })
    .webp({ quality: 82 })
    .toFile(path.join(ROOT, "public", "images", "projects", "showreel-2025-poster.webp"));
  await sharp(tmpPoster)
    .resize({ width: 640, withoutEnlargement: true })
    .webp({ quality: 78 })
    .toFile(path.join(ROOT, "public", "images", "thumbnails", "showreel-2025.webp"));
  postersGenerated += 2;

  for (const seed of seeds) {
    const origPath = path.join(PORTFOLIO_ORIG, seed.folder, seed.file);
    if (!(await exists(origPath))) {
      console.warn("Missing original:", origPath);
      continue;
    }

    if (seed.mediaType === "image") {
      const thumbOut = path.join(ROOT, "public", "images", "thumbnails", `${seed.slug}.webp`);
      const medOut = path.join(ROOT, "public", "images", "projects", `${seed.slug}-800.webp`);
      const fullOut = path.join(ROOT, "public", "images", "projects", `${seed.slug}-1600.webp`);

      await sharp(origPath)
        .rotate()
        .resize({ width: 640, height: 640, fit: "inside", withoutEnlargement: true })
        .webp({ quality: 78, alphaQuality: 90 })
        .toFile(thumbOut);

      await sharp(origPath)
        .rotate()
        .resize({ width: 800, height: 800, fit: "inside", withoutEnlargement: true })
        .webp({ quality: 82, alphaQuality: 92 })
        .toFile(medOut);

      await sharp(origPath)
        .rotate()
        .resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true })
        .webp({ quality: 84, alphaQuality: 95 })
        .toFile(fullOut);

      optimizedCount += 3;
    } else if (seed.mediaType === "pdf") {
      const pdfDest = path.join(ROOT, "public", "logos", `${seed.slug}.pdf`);
      await fs.copyFile(origPath, pdfDest);
      optimizedCount += 1;
    } else if (seed.mediaType === "video") {
      const thumbOut = path.join(ROOT, "public", "images", "thumbnails", `${seed.slug}.webp`);
      const posterOut = path.join(ROOT, "public", "images", "projects", `${seed.slug}-poster.webp`);

      if (!(await exists(thumbOut)) || !(await exists(posterOut))) {
        const dur = getDuration(`WEBSITE ASSETS/PORTFOLIO/${seed.folder}/${seed.file}`);
        try {
          await extractVideoPosterFrame(origPath, tmpPoster, dur);
          await sharp(tmpPoster)
            .resize({ width: 1280, height: 1280, fit: "inside", withoutEnlargement: true })
            .webp({ quality: 82 })
            .toFile(posterOut);
          await sharp(tmpPoster)
            .resize({ width: 640, height: 640, fit: "inside", withoutEnlargement: true })
            .webp({ quality: 78 })
            .toFile(thumbOut);
          postersGenerated += 2;
        } catch (err) {
          console.warn("Poster failed for", seed.slug, String(err));
        }
      }
    }
  }

  if (await exists(tmpPoster)) await fs.unlink(tmpPoster);
  console.log(`Image optimization complete. Images written: ${optimizedCount}, Video posters/thumbs written: ${postersGenerated}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
