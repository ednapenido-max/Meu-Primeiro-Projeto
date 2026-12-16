// GET /api/health -> a ferramenta usa para saber se está rodando com o servidor
import { send } from "../lib/util.js";

export default function handler(req, res) {
  send(res, 200, {
    ok: true,
    server: "miau-pages",
    storage: process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID ? "vercel-blob" : "local",
    tokenConfigured: (process.env.PUBLISH_TOKEN || "").length >= 12,
    wordpressDefault: !!process.env.WP_URL
  });
}
