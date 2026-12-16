// Armazenamento das páginas publicadas.
// Na Vercel: Vercel Blob (store privado). Localmente, sem token: pasta .data/ (só para testes).
import { promises as fs } from "node:fs";
import path from "node:path";

const ACCESS = process.env.BLOB_ACCESS === "public" ? "public" : "private";
const useBlob = () => !!(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);
const LOCAL_DIR = path.join(process.cwd(), ".data");

const key = (kind, slug) => `${kind}/${slug}.html`; // kind: pages | drafts

async function blob() { return import("@vercel/blob"); }

export async function savePage(kind, slug, html) {
  if (useBlob()) {
    const { put } = await blob();
    await put(key(kind, slug), html, {
      access: ACCESS, contentType: "text/html; charset=utf-8",
      addRandomSuffix: false, allowOverwrite: true, cacheControlMaxAge: 60
    });
    return;
  }
  const file = path.join(LOCAL_DIR, key(kind, slug));
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, html, "utf8");
}

export async function readPage(kind, slug) {
  if (useBlob()) {
    const { get } = await blob();
    const r = await get(key(kind, slug), { access: ACCESS, useCache: false }).catch(() => null);
    if (!r || !r.stream) return null;
    return await new Response(r.stream).text();
  }
  try { return await fs.readFile(path.join(LOCAL_DIR, key(kind, slug)), "utf8"); }
  catch { return null; }
}

export async function deletePage(kind, slug) {
  if (useBlob()) {
    const { del, list } = await blob();
    const { blobs } = await list({ prefix: key(kind, slug), limit: 1 });
    if (blobs.length) await del(blobs[0].url);
    return;
  }
  await fs.rm(path.join(LOCAL_DIR, key(kind, slug)), { force: true });
}

export async function listPages() {
  const out = [];
  if (useBlob()) {
    const { list } = await blob();
    for (const kind of ["pages", "drafts"]) {
      let cursor;
      do {
        const r = await list({ prefix: kind + "/", cursor, limit: 1000 });
        r.blobs.forEach((b) => out.push({ kind, slug: b.pathname.slice(kind.length + 1).replace(/\.html$/, ""), size: b.size, updated: new Date(b.uploadedAt).toISOString() }));
        cursor = r.hasMore ? r.cursor : undefined;
      } while (cursor);
    }
    return out;
  }
  for (const kind of ["pages", "drafts"]) {
    const dir = path.join(LOCAL_DIR, kind);
    const files = await fs.readdir(dir).catch(() => []);
    for (const f of files) {
      const st = await fs.stat(path.join(dir, f));
      out.push({ kind, slug: f.replace(/\.html$/, ""), size: st.size, updated: st.mtime.toISOString() });
    }
  }
  return out;
}
