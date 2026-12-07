import fs from "node:fs";
import path from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

function localProcessedMediaPlugin(): Plugin {
  const processedRoot = path.resolve(__dirname, "client-media", "processed");

  return {
    name: "local-processed-media",
    configureServer(server) {
      server.middlewares.use("/__client-processed", (req, res, next) => {
        const cleanUrl = (req.url ?? "/").split("?")[0];
        const target = path.resolve(processedRoot, "." + decodeURIComponent(cleanUrl));
        if (!target.startsWith(processedRoot + path.sep) || !fs.existsSync(target)) {
          next();
          return;
        }

        const stat = fs.statSync(target);
        if (!stat.isFile()) {
          next();
          return;
        }

        const range = req.headers.range;
        res.setHeader("Content-Type", "video/mp4");
        res.setHeader("Accept-Ranges", "bytes");

        if (range) {
          const [startStr, endStr] = range.replace(/bytes=/, "").split("-");
          const start = Number.parseInt(startStr, 10) || 0;
          const end = endStr ? Number.parseInt(endStr, 10) : stat.size - 1;
          const clampedEnd = Math.min(end, stat.size - 1);
          res.statusCode = 206;
          res.setHeader("Content-Range", `bytes ${start}-${clampedEnd}/${stat.size}`);
          res.setHeader("Content-Length", String(clampedEnd - start + 1));
          fs.createReadStream(target, { start, end: clampedEnd }).pipe(res);
          return;
        }

        res.setHeader("Content-Length", String(stat.size));
        fs.createReadStream(target).pipe(res);
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), localProcessedMediaPlugin()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          "react-vendor": ["react", "react-dom", "react-router-dom"],
          icons: ["lucide-react"],
        },
      },
    },
  },
});
