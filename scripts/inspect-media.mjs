import crypto from "node:crypto";
import { execFile } from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";

import ffprobeStatic from "ffprobe-static";
import sharp from "sharp";

const execFileAsync = promisify(execFile);
const ROOT = process.cwd();
const SCAN_DIR = path.join(ROOT, "public", "images");
const OUT_FILE = path.join(ROOT, "client-media", "media-audit.json");

const IMAGE_EXTS = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif", ".svg", ".gif"]);
const VIDEO_EXTS = new Set([".mp4", ".m4v", ".mov", ".webm"]);

async function walk(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const results = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...(await walk(full)));
    } else {
      results.push(full);
    }
  }
  return results;
}

async function hashFile(filePath) {
  const hash = crypto.createHash("sha256");
  const handle = await fs.open(filePath, "r");
  try {
    const buf = Buffer.alloc(1024 * 1024);
    let bytesRead = 0;
    do {
      const res = await handle.read(buf, 0, buf.length, null);
      bytesRead = res.bytesRead;
      if (bytesRead > 0) hash.update(buf.subarray(0, bytesRead));
    } while (bytesRead > 0);
  } finally {
    await handle.close();
  }
  return hash.digest("hex");
}

function parseFraction(rate) {
  if (!rate || typeof rate !== "string") return null;
  const [n, d] = rate.split("/").map(Number);
  if (!Number.isFinite(n) || !Number.isFinite(d) || d === 0) return null;
  return Number((n / d).toFixed(2));
}

async function probeVideo(filePath) {
  const { stdout } = await execFileAsync(ffprobeStatic.path, [
    "-v",
    "quiet",
    "-print_format",
    "json",
    "-show_format",
    "-show_streams",
    filePath,
  ]);
  const data = JSON.parse(stdout);
  const vStream = data.streams?.find((s) => s.codec_type === "video");
  const aStream = data.streams?.find((s) => s.codec_type === "audio");
  const durationSec = Number.parseFloat(data.format?.duration ?? vStream?.duration ?? "0") || 0;
  const bitrate = Number.parseInt(data.format?.bit_rate ?? vStream?.bit_rate ?? "0", 10) || 0;
  return {
    width: vStream?.width ?? null,
    height: vStream?.height ?? null,
    codec: vStream?.codec_name ?? null,
    fps: parseFraction(vStream?.r_frame_rate ?? vStream?.avg_frame_rate),
    pixFmt: vStream?.pix_fmt ?? null,
    hasAlpha: Boolean(vStream?.pix_fmt && /a|yuva|rgba/i.test(vStream.pix_fmt)),
    hasAudio: Boolean(aStream),
    audioCodec: aStream?.codec_name ?? null,
    durationSec: Number(durationSec.toFixed(2)),
    bitrateKbps: Math.round(bitrate / 1000),
  };
}

async function inspectAll() {
  await fs.mkdir(path.dirname(OUT_FILE), { recursive: true });
  const files = await walk(SCAN_DIR);

  let totalBytes = 0;
  const byHash = new Map();
  const items = [];

  for (const filePath of files) {
    const stat = await fs.stat(filePath);
    totalBytes += stat.size;
    const ext = path.extname(filePath).toLowerCase();
    const rel = path.relative(ROOT, filePath).replace(/\\/g, "/");
    const sha256 = await hashFile(filePath);

    let kind = "document";
    let meta = {};

    if (IMAGE_EXTS.has(ext)) {
      kind = "image";
      try {
        const m = await sharp(filePath).metadata();
        meta = {
          width: m.width ?? null,
          height: m.height ?? null,
          format: m.format ?? ext.slice(1),
          hasAlpha: Boolean(m.hasAlpha),
        };
      } catch {
        meta = { format: ext.slice(1) };
      }
    } else if (VIDEO_EXTS.has(ext)) {
      kind = "video";
      try {
        meta = await probeVideo(filePath);
      } catch (err) {
        meta = { error: String(err) };
      }
    }

    if (!byHash.has(sha256)) byHash.set(sha256, []);
    byHash.get(sha256).push(rel);

    items.push({
      path: rel,
      name: path.basename(filePath),
      ext,
      kind,
      bytes: stat.size,
      mb: Number((stat.size / (1024 * 1024)).toFixed(2)),
      sha256,
      ...meta,
    });
  }

  const exactDuplicates = [...byHash.values()].filter((group) => group.length > 1);
  const summary = {
    scannedAt: new Date().toISOString(),
    totalFiles: items.length,
    totalBytes,
    totalGB: Number((totalBytes / 1024 ** 3).toFixed(3)),
    countsByKind: {
      image: items.filter((i) => i.kind === "image").length,
      video: items.filter((i) => i.kind === "video").length,
      document: items.filter((i) => i.kind === "document").length,
    },
    exactDuplicates,
    items,
  };

  await fs.writeFile(OUT_FILE, JSON.stringify(summary, null, 2));
  console.log(
    `Scanned ${summary.totalFiles} files (${summary.totalGB} GB). Images: ${summary.countsByKind.image}, Videos: ${summary.countsByKind.video}, Docs: ${summary.countsByKind.document}, Exact dupes: ${exactDuplicates.length}`
  );
}

inspectAll().catch((err) => {
  console.error(err);
  process.exit(1);
});
