import dotenv from "dotenv";
import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";

import { v2 as cloudinary } from "cloudinary";

dotenv.config({ path: ".env.local" });
dotenv.config();

const ROOT = process.cwd();
const VIDEO_REPORT_PATH = path.join(ROOT, "client-media", "processed", "video-optimization-report.json");
const MANIFEST_PATH = path.join(ROOT, "client-media", "processed", "cloudinary-manifest.json");
const CLOUDINARY_FREE_VIDEO_CAP_MB = 100;
const CHUNK_THRESHOLD_BYTES = 6 * 1024 * 1024;

async function sha256(filePath) {
  const hash = crypto.createHash("sha256");
  const handle = await fs.open(filePath, "r");
  try {
    const buf = Buffer.alloc(1024 * 1024);
    let read = 0;
    do {
      const res = await handle.read(buf, 0, buf.length, null);
      read = res.bytesRead;
      if (read > 0) hash.update(buf.subarray(0, read));
    } while (read > 0);
  } finally {
    await handle.close();
  }
  return hash.digest("hex");
}

function loadCredentials() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();
  if (!cloudName || !apiKey || !apiSecret) {
    return null;
  }
  return { cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret, secure: true };
}

async function readManifest() {
  try {
    return JSON.parse(await fs.readFile(MANIFEST_PATH, "utf8"));
  } catch {
    return { updatedAt: null, assets: {} };
  }
}

async function listExistingCloudVideos() {
  const existing = new Map();
  let nextCursor;
  do {
    const res = await cloudinary.api.resources({
      resource_type: "video",
      type: "upload",
      prefix: "zayne-portfolio",
      max_results: 100,
      ...(nextCursor ? { next_cursor: nextCursor } : {}),
    });
    for (const item of res.resources ?? []) {
      const slug = item.public_id.split("/").pop();
      if (slug && item.secure_url) {
        existing.set(slug, item);
      }
    }
    nextCursor = res.next_cursor;
  } while (nextCursor);
  return existing;
}

function uploadVideoAsset(absPath, options, fileBytes) {
  const opts = { timeout: 300_000, ...options };
  if (fileBytes <= CHUNK_THRESHOLD_BYTES) {
    return cloudinary.uploader.upload(absPath, opts);
  }
  return new Promise((resolve, reject) => {
    cloudinary.uploader.upload_large(
      absPath,
      { ...opts, chunk_size: 6_000_000 },
      (err, res) => {
        if (err) reject(err);
        else if (!res?.secure_url) reject(new Error(`Missing secure_url from upload_large for ${options.public_id}`));
        else resolve(res);
      }
    );
  });
}

async function main() {
  const creds = loadCredentials();
  if (!creds) {
    console.error(
      "Missing Cloudinary credentials. Please set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in .env.local (never commit .env.local or expose CLOUDINARY_API_SECRET in Vite client code)."
    );
    process.exit(1);
  }

  cloudinary.config(creds);

  const report = JSON.parse(await fs.readFile(VIDEO_REPORT_PATH, "utf8"));
  const manifest = await readManifest();

  try {
    const usage = await cloudinary.api.usage();
    console.log("Cloudinary account plan:", usage.plan, "| Credits used:", usage.credits?.usage ?? "N/A", "/", usage.credits?.limit ?? "N/A");
  } catch (err) {
    console.warn("Could not read Cloudinary usage API:", err?.message ?? err);
  }

  const remoteVideos = await listExistingCloudVideos();
  console.log(`Found ${remoteVideos.size} existing videos in Cloudinary zayne-portfolio/`);

  const skippedOverLimit = [];
  const failed = [];
  let uploadedCount = 0;
  let reusedCount = 0;

  for (let i = 0; i < report.items.length; i++) {
    const item = report.items[i];
    const absPath = path.join(ROOT, item.processedPath);
    const stat = await fs.stat(absPath);
    const sizeMB = stat.size / (1024 * 1024);

    if (sizeMB > CLOUDINARY_FREE_VIDEO_CAP_MB) {
      skippedOverLimit.push({ slug: item.slug, sizeMB: Number(sizeMB.toFixed(2)) });
      console.warn(`SKIP [${item.slug}] (${sizeMB.toFixed(1)} MB) exceeds 100 MB limit.`);
      continue;
    }

    const hash = await sha256(absPath);
    const localEntry = manifest.assets[item.slug];
    const remoteEntry = remoteVideos.get(item.slug);

    if (localEntry?.sha256 === hash && localEntry?.secureUrl) {
      reusedCount++;
      continue;
    }

    if (remoteEntry && remoteEntry.bytes === stat.size) {
      manifest.assets[item.slug] = {
        slug: item.slug,
        publicId: remoteEntry.public_id,
        secureUrl: remoteEntry.secure_url,
        folder: remoteEntry.public_id.split("/").slice(0, -1).join("/"),
        bytes: remoteEntry.bytes,
        duration: item.durationSec,
        format: remoteEntry.format ?? "mp4",
        sha256: hash,
        uploadedAt: remoteEntry.created_at ?? new Date().toISOString(),
      };
      reusedCount++;
      continue;
    }

    const folderSlug = item.subCategory.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const folder =
      item.slug === "showreel-2025"
        ? "zayne-portfolio/showreel"
        : `zayne-portfolio/${item.folderKind}/${folderSlug}`;

    console.log(`[${i + 1}/${report.items.length}] Uploading ${item.slug} (${sizeMB.toFixed(1)} MB) -> ${folder}`);
    try {
      const res = await uploadVideoAsset(
        absPath,
        {
          resource_type: "video",
          folder,
          public_id: item.slug,
          overwrite: true,
        },
        stat.size
      );

      manifest.assets[item.slug] = {
        slug: item.slug,
        publicId: res.public_id,
        secureUrl: res.secure_url,
        folder,
        bytes: res.bytes ?? stat.size,
        duration: res.duration ?? item.durationSec,
        format: res.format ?? "mp4",
        sha256: hash,
        uploadedAt: new Date().toISOString(),
      };
      manifest.updatedAt = new Date().toISOString();
      await fs.writeFile(MANIFEST_PATH, JSON.stringify(manifest, null, 2));
      uploadedCount++;
    } catch (err) {
      console.error(`FAILED [${item.slug}]:`, err?.message ?? err);
      failed.push({ slug: item.slug, sizeMB: Number(sizeMB.toFixed(2)), error: err?.message ?? String(err) });
    }
  }

  manifest.updatedAt = new Date().toISOString();
  await fs.writeFile(MANIFEST_PATH, JSON.stringify(manifest, null, 2));

  const cloudUrls = {};
  for (const [slug, entry] of Object.entries(manifest.assets ?? {})) {
    if (entry?.secureUrl) cloudUrls[slug] = entry.secureUrl;
  }
  await fs.writeFile(
    path.join(ROOT, "src", "data", "cloudinary-urls.json"),
    JSON.stringify(cloudUrls, null, 2) + "\n"
  );

  console.log("Cloudinary upload summary:", {
    uploaded: uploadedCount,
    reusedOrSynced: reusedCount,
    failedCount: failed.length,
    overLimitCount: skippedOverLimit.length,
    totalUrlsTracked: Object.keys(cloudUrls).length,
    failed,
  });

  if (failed.length > 0) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
