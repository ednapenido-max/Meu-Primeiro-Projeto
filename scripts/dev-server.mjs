// Servidor local que imita a Vercel (estáticos + vercel.json + /api). Uso: PUBLISH_TOKEN=... node scripts/dev-server.mjs
import http from "node:http";
import { promises as fs } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = process.cwd();
const PORT = Number(process.env.PORT || 3000);
const cfg = JSON.parse(await fs.readFile(path.join(ROOT, "vercel.json"), "utf8"));
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".png": "image/png", ".jpeg": "image/jpeg", ".jpg": "image/jpeg", ".webp": "image/webp", ".md": "text/plain" };
const toRe = (src) => new RegExp("^" + src.replace(/:slug\(([^)]+)\)/, "(?<slug>$1)") + "$");

async function staticFile(p) {
  let f = path.join(ROOT, decodeURIComponent(p));
  if (!f.startsWith(ROOT) || /node_modules|\.git|\.data|lib|api|scripts/.test(path.relative(ROOT, f).split(path.sep)[0] || "")) return null;
  try { const st = await fs.stat(f); if (st.isDirectory()) { if (!p.endsWith("/")) return null; f = path.join(f, "index.html"); } return { f, body: await fs.readFile(f) }; } catch { return null; }
}

http.createServer(async (req, res) => {
  const u = new URL(req.url, `http://${req.headers.host}`);
  for (const r of cfg.redirects) if (u.pathname === r.source) { res.writeHead(307, { Location: r.destination }); return res.end(); }
  let p = u.pathname;
  if (!p.startsWith("/api/")) {
    const s = await staticFile(p);
    if (s) { res.writeHead(200, { "Content-Type": TYPES[path.extname(s.f)] || "application/octet-stream" }); return res.end(s.body); }
    for (const r of cfg.rewrites) { const m = toRe(r.source).exec(p); if (m) { const d = r.destination.replace(":slug", m.groups.slug); const du = new URL(d, u); p = du.pathname; du.searchParams.forEach((v, k) => u.searchParams.set(k, v)); break; } }
  }
  if (p.startsWith("/api/")) {
    try {
      const mod = await import(pathToFileURL(path.join(ROOT, p + ".js")).href);
      req.query = Object.fromEntries(u.searchParams);
      return await mod.default(req, res);
    } catch (e) { res.writeHead(500); return res.end(String(e.stack || e)); }
  }
  res.writeHead(404); res.end("not found");
}).listen(PORT, () => console.log("Miau Pages local em http://localhost:" + PORT));
