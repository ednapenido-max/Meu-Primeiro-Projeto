// GET /api/pages  -> lista as páginas publicadas e rascunhos (precisa do token)
import { authorized, send, baseUrl } from "../lib/util.js";
import { listPages } from "../lib/storage.js";

export default async function handler(req, res) {
  const a = authorized(req);
  if (!a.ok) return send(res, a.status, { error: a.error });
  try {
    const base = baseUrl(req);
    const pages = (await listPages()).map((p) => ({ ...p, url: p.kind === "pages" ? `${base}/${p.slug}` : null }));
    pages.sort((x, y) => (y.updated > x.updated ? 1 : -1));
    send(res, 200, { pages });
  } catch (e) {
    send(res, 500, { error: String(e && e.message || e) });
  }
}
