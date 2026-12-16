// Publica (cria ou atualiza) uma página no WordPress pela REST API, com senha de aplicativo.
export async function publishWordPress({ site, user, password, slug, title, html, visib, formato }) {
  site = String(site || process.env.WP_URL || "").trim().replace(/\/+$/, "");
  user = String(user || process.env.WP_USER || "").trim();
  password = String(password || process.env.WP_APP_PASSWORD || "").trim();
  if (!/^https:\/\//i.test(site)) throw new Error("Informe o endereço do WordPress começando com https://");
  if (!user || !password) throw new Error("Informe o usuário e a senha de aplicativo do WordPress.");

  const auth = "Basic " + Buffer.from(`${user}:${password}`).toString("base64");
  const api = (p) => `${site}/wp-json/wp/v2/${p}`;
  const call = async (url, opts = {}) => {
    const r = await fetch(url, { ...opts, headers: { Authorization: auth, "Content-Type": "application/json", ...(opts.headers || {}) } });
    const text = await r.text();
    let data; try { data = JSON.parse(text); } catch { data = { message: text.slice(0, 200) }; }
    if (!r.ok) { const e = new Error(data && data.message ? data.message : `WordPress respondeu ${r.status}`); e.status = r.status; e.code = data && data.code; throw e; }
    return data;
  };

  // visibilidade: pública -> publish, oculta -> private (só administradores veem), rascunho -> draft
  const status = { publico: "publish", privado: "private", rascunho: "draft" }[visib] || "draft";
  const body = {
    title: title || slug, slug, status,
    content: "<!-- wp:html -->\n" + html + "\n<!-- /wp:html -->"
  };
  if (formato === "elementor") body.template = "elementor_canvas";

  const found = await call(api(`pages?slug=${encodeURIComponent(slug)}&status=any&context=edit&_fields=id`));
  const id = Array.isArray(found) && found[0] ? found[0].id : null;
  const send = (b) => call(id ? api(`pages/${id}`) : api("pages"), { method: "POST", body: JSON.stringify(b) });

  let page;
  try { page = await send(body); }
  catch (e) {
    // tema sem o modelo Elementor Canvas: publica sem modelo
    if (body.template && e.status === 400) { delete body.template; page = await send(body); }
    else throw e;
  }
  return { id: page.id, url: page.link, status: page.status, updated: !!id };
}
