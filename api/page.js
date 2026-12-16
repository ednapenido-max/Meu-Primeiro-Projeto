// GET /:slug  ->  serve a página publicada (via rewrite do vercel.json)
import { validSlug } from "../lib/util.js";
import { readPage } from "../lib/storage.js";

export default async function handler(req, res) {
  const slug = String((req.query && req.query.slug) || new URL(req.url, "http://x").searchParams.get("slug") || "");
  const html = validSlug(slug) ? await readPage("pages", slug).catch(() => null) : null;
  if (!html) {
    res.statusCode = 404;
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    return res.end('<!DOCTYPE html><meta charset="utf-8"><title>Página não encontrada</title><body style="font-family:system-ui;text-align:center;padding:80px 20px"><h1>🐾 404</h1><p>Esta página não existe ou foi tirada do ar.</p></body>');
  }
  res.statusCode = 200;
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=60, stale-while-revalidate=300");
  if (/<meta\s+name=["']robots["'][^>]*noindex/i.test(html)) res.setHeader("X-Robots-Tag", "noindex, nofollow");
  res.end(html);
}
