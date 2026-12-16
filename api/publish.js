// POST   /api/publish  { target: "vercel"|"wordpress", slug, html, visib, title, formato, wp? }
// DELETE /api/publish?slug=...   (tira a página do ar na Vercel)
import { authorized, send, validSlug, baseUrl, readJson } from "../lib/util.js";
import { savePage, deletePage } from "../lib/storage.js";
import { publishWordPress } from "../lib/wordpress.js";

const MAX = 3 * 1024 * 1024;

export default async function handler(req, res) {
  const a = authorized(req);
  if (!a.ok) return send(res, a.status, { error: a.error });

  try {
    if (req.method === "DELETE") {
      const slug = String((req.query && req.query.slug) || new URL(req.url, "http://x").searchParams.get("slug") || "");
      if (!validSlug(slug)) return send(res, 400, { error: "Slug inválido." });
      await deletePage("pages", slug); await deletePage("drafts", slug);
      return send(res, 200, { ok: true, slug });
    }
    if (req.method !== "POST") { res.setHeader("Allow", "POST, DELETE"); return send(res, 405, { error: "Use POST." }); }

    const b = await readJson(req);
    const slug = String(b.slug || "");
    const html = String(b.html || "");
    const visib = ["publico", "privado", "rascunho"].includes(b.visib) ? b.visib : "publico";
    if (!validSlug(slug)) return send(res, 400, { error: "Slug inválido: use letras minúsculas, números e hífen (e não use api, ferramenta, assets…)." });
    if (!html.trim()) return send(res, 400, { error: "HTML vazio." });
    if (Buffer.byteLength(html) > MAX) return send(res, 413, { error: "HTML maior que 3 MB." });

    if (b.target === "wordpress") {
      const wp = b.wp || {};
      const r = await publishWordPress({ site: wp.site, user: wp.user, password: wp.password, slug, title: b.title, html, visib, formato: b.formato });
      return send(res, 200, { ok: true, target: "wordpress", ...r });
    }

    // Vercel: rascunho fica guardado fora do ar; pública e oculta vão ao ar em /slug
    if (visib === "rascunho") {
      await savePage("drafts", slug, html);
      await deletePage("pages", slug);
      return send(res, 200, { ok: true, target: "vercel", slug, status: "rascunho", url: null });
    }
    await savePage("pages", slug, html);
    await deletePage("drafts", slug);
    return send(res, 200, { ok: true, target: "vercel", slug, status: visib, url: `${baseUrl(req)}/${slug}` });
  } catch (e) {
    return send(res, e.status && e.status < 500 ? 502 : 500, { error: String(e && e.message || e) });
  }
}
