/**
 * Production server: dist/ ni statik beradi + /api-1c ni 1C serverga proxy qiladi.
 *
 * Nega kerak: `npx serve -s dist` faqat statik fayl beradi, proxy qilmaydi.
 * Shu sababli brauzerdagi `/api-1c/...` so'rovlari 404 bo'lardi (repo'dagi
 * response.json — aynan shu 404 ning izi). Bu server dev-dagi vite proxy bilan
 * bir xil ishlaydi, demak `VITE_API_BASE_URL=/api-1c` ikki muhitda ham to'g'ri.
 *
 * Bonus: 1C ning IP/porti brauzerga chiqmaydi, CORS va mixed-content muammosi yo'q.
 *
 * Ishga tushirish:  node server.js
 * Tashqi paket talab qilmaydi (faqat Node built-ins).
 */

import { createServer } from "node:http";
import { request as httpRequest } from "node:http";
import { request as httpsRequest } from "node:https";
import { createReadStream, existsSync, readFileSync, statSync } from "node:fs";
import { extname, join, normalize, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = fileURLToPath(new URL(".", import.meta.url));

// ─── .env ni o'qish (dotenv paketisiz) ──────────────────────
const loadEnv = () => {
  const envPath = join(__dirname, ".env");
  if (!existsSync(envPath)) return;
  for (const rawLine of readFileSync(envPath, "utf8").split("\n")) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    let value = line.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!(key in process.env)) process.env[key] = value;
  }
};
loadEnv();

const PORT = Number(process.env.PORT || process.env.SERVE_PORT || 40080);
const API_PREFIX = process.env.API_PREFIX || "/api-1c";
const TARGET = process.env.API_TARGET_URL || process.env.VITE_API_TARGET_URL;
const DIST_DIR = resolve(__dirname, "dist");

if (!TARGET) {
  console.error(
    "[server] API_TARGET_URL (yoki VITE_API_TARGET_URL) .env da ko'rsatilmagan — API proxy ishlamaydi."
  );
  process.exit(1);
}
if (!existsSync(DIST_DIR)) {
  console.error("[server] dist/ topilmadi. Avval `npm run build` bajaring.");
  process.exit(1);
}

const targetUrl = new URL(TARGET);
const isHttps = targetUrl.protocol === "https:";
const proxyRequest = isHttps ? httpsRequest : httpRequest;

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
  ".webp": "image/webp",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".map": "application/json; charset=utf-8",
};

// ─── API proxy ──────────────────────────────────────────────
const handleProxy = (req, res) => {
  const suffix = req.url.slice(API_PREFIX.length) || "/";
  const basePath = targetUrl.pathname.replace(/\/+$/, "");
  const path = basePath + (suffix.startsWith("/") ? suffix : `/${suffix}`);

  // Hop-by-hop va host sarlavhalarini tozalab, qolganini uzatamiz.
  const headers = { ...req.headers };
  delete headers.host;
  delete headers.connection;
  delete headers["accept-encoding"];
  headers.host = targetUrl.host;

  const upstream = proxyRequest(
    {
      protocol: targetUrl.protocol,
      hostname: targetUrl.hostname,
      port: targetUrl.port || (isHttps ? 443 : 80),
      method: req.method,
      path,
      headers,
    },
    (upstreamRes) => {
      const outHeaders = { ...upstreamRes.headers };
      // Brauzerning o'z Basic-auth oynasi chiqmasligi uchun (dev proxy ham shunday qiladi)
      delete outHeaders["www-authenticate"];
      // Hop-by-hop sarlavhalar — Node o'zi boshqaradi, uzatilsa to'qnashadi
      delete outHeaders["transfer-encoding"];
      delete outHeaders["connection"];
      delete outHeaders["keep-alive"];
      res.writeHead(upstreamRes.statusCode || 502, outHeaders);
      upstreamRes.pipe(res);
    }
  );

  upstream.on("error", (err) => {
    console.error(`[server] proxy xatosi ${req.method} ${path}:`, err.message);
    if (!res.headersSent) {
      res.writeHead(502, { "Content-Type": "application/json; charset=utf-8" });
    }
    res.end(JSON.stringify({ error: "Bad Gateway", detail: err.message }));
  });

  req.pipe(upstream);
};

// ─── Statik fayllar + SPA fallback ──────────────────────────
const sendFile = (res, filePath, status = 200) => {
  const type = MIME[extname(filePath).toLowerCase()] || "application/octet-stream";
  // Vite barcha hashlangan fayllarni dist/assets/ ga chiqaradi
  // (masalan assets/index-BiPfCGyV.js) — shu sababli yo'l bo'yicha aniqlaymiz.
  const isHashed = filePath.includes(`${sep}assets${sep}`);
  res.writeHead(status, {
    "Content-Type": type,
    "Cache-Control": isHashed
      ? "public, max-age=31536000, immutable"
      : "no-cache",
    "X-Content-Type-Options": "nosniff",
  });
  createReadStream(filePath).pipe(res);
};

const handleStatic = (req, res) => {
  const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
  // Path traversal himoyasi
  const safePath = normalize(urlPath).replace(/^(\.\.[/\\])+/, "");
  const candidate = join(DIST_DIR, safePath);

  if (!candidate.startsWith(DIST_DIR)) {
    res.writeHead(403).end("Forbidden");
    return;
  }

  if (existsSync(candidate) && statSync(candidate).isFile()) {
    sendFile(res, candidate);
    return;
  }

  // SPA fallback (`serve -s` bilan bir xil xatti-harakat)
  sendFile(res, join(DIST_DIR, "index.html"));
};

createServer((req, res) => {
  if ((req.url || "").startsWith(API_PREFIX)) {
    handleProxy(req, res);
  } else if (req.method === "GET" || req.method === "HEAD") {
    handleStatic(req, res);
  } else {
    res.writeHead(405).end("Method Not Allowed");
  }
}).listen(PORT, () => {
  console.log(`[server] http://0.0.0.0:${PORT} — dist/ serve qilinmoqda`);
  console.log(`[server] ${API_PREFIX}/*  →  ${targetUrl.origin}${targetUrl.pathname}`);
});
