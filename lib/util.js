import { timingSafeEqual, createHash } from "node:crypto";

// Endereços que não podem virar página (são da própria ferramenta)
export const RESERVED = new Set(["api", "ferramenta", "pagina-robusta", "pagina-ponte", "assets", "favicon.ico", "robots.txt", "sitemap.xml"]);

export function validSlug(s) {
  return typeof s === "string" && /^[a-z0-9](?:[a-z0-9-]{0,78}[a-z0-9])?$/.test(s) && !RESERVED.has(s);
}

// Confere o token enviado pela ferramenta (cabeçalho Authorization: Bearer ...)
export function authorized(req) {
  const expected = process.env.PUBLISH_TOKEN || "";
  if (expected.length < 12) return { ok: false, status: 500, error: "Configure a variável PUBLISH_TOKEN (mínimo 12 caracteres) na Vercel." };
  const got = String(req.headers.authorization || "").replace(/^Bearer\s+/i, "");
  const h = (v) => createHash("sha256").update(v).digest();
  if (!got || !timingSafeEqual(h(got), h(expected))) return { ok: false, status: 401, error: "Token do servidor inválido." };
  return { ok: true };
}

export function send(res, status, body) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
}

export function baseUrl(req) {
  const proto = String(req.headers["x-forwarded-proto"] || "https").split(",")[0];
  const host = String(req.headers["x-forwarded-host"] || req.headers.host || "").split(",")[0];
  return `${proto}://${host}`;
}

export async function readJson(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string") return JSON.parse(req.body || "{}");
  const chunks = [];
  for await (const c of req) chunks.push(c);
  return JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}");
}
