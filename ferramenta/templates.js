/* Modelos de página da ferramenta.
   Cada modelo recebe (d, ctx) e devolve { css, body, js }.
   d   = campos do formulário (texto puro, sempre escapado aqui)
   ctx = { dest, img(url) }  -> link dos botões e resolvedor de imagens */
(function () {
  "use strict";

  /* ---------- helpers ---------- */
  var esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  var safeUrl = function (u) {
    u = String(u || "").trim();
    return /^https?:\/\//i.test(u) ? u : (u.indexOf("#") === 0 ? u : "#");
  };
  // *palavra* -> destaque, **negrito**
  var rich = function (s) {
    return esc(s)
      .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
      .replace(/\*(.+?)\*/g, "<em>$1</em>");
  };
  var lines = function (t) {
    return String(t || "").split(/\r?\n/).map(function (l) { return l.trim(); }).filter(Boolean);
  };
  var rows = function (t) {
    return lines(t).map(function (l) { return l.split("|").map(function (c) { return c.trim(); }); });
  };
  var paras = function (t) {
    return String(t || "").split(/\n\s*\n/).map(function (p) { return p.trim(); }).filter(Boolean);
  };
  var initials = function (n) {
    return String(n || "").split(/\s+/).filter(Boolean).slice(0, 2).map(function (w) { return w[0]; }).join("").toUpperCase();
  };

  /* Escopa todo o CSS sob .lpx para funcionar dentro do WordPress/Elementor sem quebrar o tema */
  function scopeCss(css) {
    var out = "", i = 0;
    css = css.replace(/\/\*[\s\S]*?\*\//g, "");
    while (i < css.length) {
      var open = css.indexOf("{", i);
      if (open < 0) break;
      var sel = css.slice(i, open).trim();
      if (sel.indexOf("@media") === 0 || sel.indexOf("@supports") === 0) {
        var depth = 1, j = open + 1;
        while (j < css.length && depth) { if (css[j] === "{") depth++; else if (css[j] === "}") depth--; j++; }
        out += sel + "{" + scopeCss(css.slice(open + 1, j - 1)) + "}";
        i = j;
        continue;
      }
      var close = css.indexOf("}", open);
      var body = css.slice(open + 1, close);
      if (sel.indexOf("@") === 0) { out += sel + "{" + body + "}"; i = close + 1; continue; }
      var scoped = sel.split(",").map(function (s) {
        s = s.trim();
        if (s === "html" || s === "body" || s === ":root" || s === ".lpx") return ".lpx";
        if (s.indexOf("body ") === 0) return ".lpx " + s.slice(5);
        if (s === "*") return ".lpx,.lpx *";
        return ".lpx " + s;
      }).join(",");
      out += scoped + "{" + body + "}";
      i = close + 1;
    }
    return out;
  }

  /* =====================================================================
     MODELO 1 — PÁGINA ROBUSTA
     ===================================================================== */
  var ROBUSTA_CSS = [
    ":root{--p9:VAR_P9;--p8:VAR_P8;--p7:VAR_P7;--gold:VAR_GOLD;--goldd:VAR_GOLDD;--cream:#faf7f0;--ink:#1c2420;--muted:#5b6862;--line:#e2e0d6;--cta:VAR_CTA;--ctad:VAR_CTAD}",
    "*{box-sizing:border-box;margin:0;padding:0}",
    "body{font-family:'Nunito Sans',system-ui,sans-serif;color:var(--ink);background:#fff;line-height:1.6;font-size:17px;text-align:left}",
    "img{max-width:100%;display:block;height:auto}",
    "h1,h2,h3{font-family:'Playfair Display',Georgia,serif;line-height:1.2;color:var(--p9);margin:0}",
    "h2{font-size:clamp(28px,4vw,40px);text-align:center;margin-bottom:14px}",
    "h3{font-size:22px}",
    "p{margin:0}",
    ".wrap{max-width:1080px;margin:0 auto;padding:0 20px}",
    "section{padding:72px 0}",
    ".alt{background:var(--cream)}",
    ".dark{background:var(--p9);color:#fff}",
    ".dark h2,.dark h3{color:#fff}",
    ".lead{text-align:center;max-width:720px;margin:0 auto 40px;color:var(--muted);font-size:18px}",
    ".dark .lead{color:#cfdcd3}",
    ".eyebrow{display:block;text-align:center;color:var(--goldd);font-weight:800;letter-spacing:.14em;text-transform:uppercase;font-size:13px;margin-bottom:10px}",
    ".dark .eyebrow{color:var(--gold)}",
    ".btn{display:inline-block;background:var(--cta);color:#1a1a1a!important;font-weight:800;font-size:19px;text-decoration:none!important;padding:18px 38px;border-radius:10px;box-shadow:0 6px 0 var(--ctad);transition:transform .1s,box-shadow .1s;text-align:center}",
    ".btn:hover{transform:translateY(2px);box-shadow:0 4px 0 var(--ctad)}",
    ".center{text-align:center}",
    ".fine{font-size:13px;color:var(--muted);text-align:center;margin-top:14px}",
    ".dark .fine{color:#9fb3a7}",
    ".topbar{background:var(--p9);color:#e9efe9;text-align:center;font-size:14px;padding:9px 12px}",
    ".topbar b{color:var(--gold)}",
    ".hero{background:linear-gradient(135deg,var(--p9),var(--p7));color:#fff;padding:64px 0 72px}",
    ".hero .grid{display:grid;grid-template-columns:1.1fr .9fr;gap:40px;align-items:center}",
    ".hero h1{color:#fff;font-size:clamp(34px,5vw,54px);margin-bottom:18px}",
    ".hero h1 em{color:var(--gold);font-style:normal}",
    ".hero .sub{font-size:19px;color:#dbe6de;margin-bottom:26px;max-width:540px}",
    ".hero ul{list-style:none;margin:0 0 30px;padding:0}",
    ".hero li{padding-left:30px;position:relative;margin-bottom:8px;color:#eef3ee}",
    ".hero li::before{content:'\\2713';position:absolute;left:0;color:var(--gold);font-weight:800}",
    ".hero .small{font-size:14px;color:#b9cbbf;margin-top:14px}",
    ".hero img.main{border-radius:18px;box-shadow:0 20px 50px rgba(0,0,0,.35);margin:0 auto;max-height:560px;width:auto;object-fit:cover}",
    ".badges{display:flex;gap:14px;flex-wrap:wrap;margin-top:24px;align-items:center}",
    ".badges img{height:62px;width:auto}",
    ".proof{background:var(--cream);padding:26px 0;border-bottom:1px solid var(--line)}",
    ".proof .row{display:flex;justify-content:space-around;flex-wrap:wrap;gap:18px;text-align:center}",
    ".proof b{display:block;font-family:'Playfair Display',serif;font-size:26px;color:var(--p7)}",
    ".proof span{font-size:14px;color:var(--muted)}",
    ".story{max-width:760px;margin:0 auto}",
    ".story p{margin-bottom:18px;font-size:18px}",
    ".story blockquote{border-left:4px solid var(--gold);padding:6px 0 6px 20px;margin:26px 0;font-style:italic;color:var(--p8);font-size:20px}",
    ".cards{display:grid;grid-template-columns:repeat(3,1fr);gap:22px}",
    ".card{background:#fff;border:1px solid var(--line);border-radius:16px;padding:28px;box-shadow:0 4px 16px rgba(0,0,0,.05)}",
    ".card .n{width:42px;height:42px;border-radius:50%;background:var(--p8);color:var(--gold);display:flex;align-items:center;justify-content:center;font-weight:800;margin-bottom:14px}",
    ".card p{color:var(--muted);margin-top:8px;font-size:16px}",
    ".product .grid{display:grid;grid-template-columns:1fr 1fr;gap:44px;align-items:center}",
    ".product h2,.product .eyebrow{text-align:left}",
    ".product ul{list-style:none;margin:14px 0 24px;padding:0}",
    ".product li{margin-bottom:8px}",
    ".label-img{border-radius:12px;border:1px solid var(--line);box-shadow:0 8px 24px rgba(0,0,0,.08)}",
    ".ing-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:18px;margin-top:10px}",
    ".ing{background:var(--p8);border-radius:14px;overflow:hidden;border:1px solid rgba(255,255,255,.08)}",
    ".ing img{aspect-ratio:1/1;object-fit:cover;width:100%}",
    ".ing .t{padding:16px}",
    ".ing h3{font-size:19px;margin-bottom:2px}",
    ".ing .dose{color:var(--gold);font-weight:800;font-size:14px;margin-bottom:8px;display:block}",
    ".ing p{font-size:14.5px;color:#cfdcd3;line-height:1.5}",
    "table.facts{width:100%;max-width:640px;margin:36px auto 0;border-collapse:collapse;background:#fff;color:var(--ink);border-radius:12px;overflow:hidden;font-size:15px}",
    "table.facts th{background:var(--gold);color:#1a1a1a;text-align:left;padding:12px 16px}",
    "table.facts td{padding:10px 16px;border-top:1px solid var(--line)}",
    "table.facts td:last-child,table.facts th:last-child{text-align:right}",
    ".steps{display:grid;grid-template-columns:repeat(3,1fr);gap:22px}",
    ".step{text-align:center;padding:26px;background:#fff;border-radius:16px;border:1px solid var(--line)}",
    ".step .big{font-family:'Playfair Display',serif;font-size:42px;color:var(--goldd)}",
    ".step p{color:var(--muted)}",
    ".timeline{max-width:760px;margin:44px auto 0;border-left:3px solid var(--gold);padding-left:24px}",
    ".timeline div{margin-bottom:22px;position:relative}",
    ".timeline div::before{content:'';position:absolute;left:-33px;top:6px;width:14px;height:14px;border-radius:50%;background:var(--gold);border:3px solid var(--cream)}",
    ".timeline b{color:var(--p8)}",
    ".tgrid{display:grid;grid-template-columns:repeat(2,1fr);gap:24px}",
    ".tcard{background:#fff;border:1px solid var(--line);border-radius:16px;padding:28px}",
    ".stars{color:var(--gold);letter-spacing:2px;font-size:18px}",
    ".ver{font-size:12.5px;color:var(--muted);margin-left:8px}",
    ".tcard p{margin:12px 0 18px}",
    ".who{display:flex;align-items:center;gap:12px}",
    ".avatar{width:46px;height:46px;border-radius:50%;background:var(--p7);color:#fff;font-weight:800;display:flex;align-items:center;justify-content:center}",
    ".who b{display:block}",
    ".who span{font-size:14px;color:var(--muted)}",
    ".cmp-wrap{overflow-x:auto}",
    "table.cmp{width:100%;border-collapse:collapse;background:#fff;border-radius:14px;overflow:hidden;box-shadow:0 4px 16px rgba(0,0,0,.06)}",
    "table.cmp th,table.cmp td{padding:14px 16px;text-align:center;border-bottom:1px solid var(--line);font-size:15.5px}",
    "table.cmp th{background:var(--p8);color:#fff}",
    "table.cmp th:first-child,table.cmp td:first-child{text-align:left;font-weight:700}",
    "table.cmp td.us{background:#f6efd9;font-weight:800;color:var(--p8)}",
    ".offer-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:22px;align-items:stretch;margin-top:20px}",
    ".pkg{background:#fff;color:var(--ink);border-radius:20px;padding:28px 22px;text-align:center;border:2px solid var(--line);position:relative;display:flex;flex-direction:column}",
    ".pkg.best{border-color:var(--gold);transform:scale(1.04);box-shadow:0 18px 44px rgba(0,0,0,.35)}",
    ".tag{position:absolute;top:-14px;left:50%;transform:translateX(-50%);background:var(--gold);color:#1a1a1a;font-weight:800;font-size:12.5px;padding:5px 16px;border-radius:99px;white-space:nowrap;letter-spacing:.06em}",
    ".pkg h3{color:var(--p9)}",
    ".supply{color:var(--muted);font-size:15px;margin-bottom:8px}",
    ".pkg img{margin:6px auto 10px;max-height:230px;width:auto}",
    ".price{font-family:'Playfair Display',serif;font-size:60px;font-weight:800;color:var(--p9);line-height:1}",
    ".price small{font-size:16px;font-family:'Nunito Sans',sans-serif;color:var(--muted);font-weight:600}",
    ".save{color:#2f7d4f;font-weight:800;margin:6px 0 4px}",
    ".total{color:var(--muted);margin-bottom:6px}",
    ".ship{font-weight:700;margin-bottom:16px}",
    ".pkg ul{list-style:none;text-align:left;font-size:15px;margin:0 0 18px;padding:0 6px}",
    ".pkg li{padding-left:24px;position:relative;margin-bottom:6px}",
    ".pkg li::before{content:'\\2713';position:absolute;left:0;color:#2f7d4f;font-weight:800}",
    ".pkg .btn{margin-top:auto;font-size:17px;padding:16px 20px}",
    ".bonus-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:26px;max-width:860px;margin:0 auto}",
    ".bonus{display:flex;gap:20px;align-items:center;background:#fff;border:1px solid var(--line);border-radius:16px;padding:20px}",
    ".bonus img{width:110px;border-radius:6px;flex:0 0 auto;box-shadow:0 6px 14px rgba(0,0,0,.2)}",
    ".bonus b{color:var(--goldd);font-size:13px;letter-spacing:.1em;text-transform:uppercase}",
    ".bonus h3{font-size:19px;margin:2px 0 6px}",
    ".bonus p{font-size:14.5px;color:var(--muted);line-height:1.5}",
    ".guarantee .grid{display:grid;grid-template-columns:200px 1fr;gap:36px;align-items:center;max-width:860px;margin:0 auto}",
    ".guarantee h2{text-align:left}",
    ".seal{width:190px;height:190px;border-radius:50%;background:radial-gradient(circle at 30% 30%,#e8cd85,var(--goldd));display:flex;flex-direction:column;align-items:center;justify-content:center;color:#1a1a1a;box-shadow:0 10px 30px rgba(0,0,0,.35)}",
    ".seal b{font-family:'Playfair Display',serif;font-size:50px;line-height:1}",
    ".seal span{font-weight:800;font-size:13px;letter-spacing:.12em;text-align:center}",
    ".faq{max-width:780px;margin:0 auto}",
    "details{background:#fff;border:1px solid var(--line);border-radius:12px;margin-bottom:12px;padding:0 22px}",
    "summary{cursor:pointer;font-weight:800;padding:18px 28px 18px 0;list-style:none;position:relative;color:var(--p9)}",
    "summary::-webkit-details-marker{display:none}",
    "summary::after{content:'+';position:absolute;right:0;top:14px;font-size:26px;color:var(--goldd)}",
    "details[open] summary::after{content:'\\2013'}",
    "details p{padding:0 0 18px;color:var(--muted)}",
    ".foot{background:#0a1a13;color:#98aaa0;padding:46px 0;font-size:13px;line-height:1.7}",
    ".foot p{max-width:900px;margin:0 auto 12px;text-align:center}",
    ".sticky{display:none}",
    "@media(max-width:900px){.hero .grid,.product .grid{grid-template-columns:1fr}.hero img.main{max-width:300px;max-height:380px;order:-1}.cards,.steps,.offer-grid{grid-template-columns:1fr}.ing-grid{grid-template-columns:repeat(2,1fr)}.tgrid,.bonus-grid{grid-template-columns:1fr}.pkg.best{transform:none;order:-1}.guarantee .grid{grid-template-columns:1fr;text-align:center}.guarantee h2{text-align:center}.seal{margin:0 auto}section{padding:54px 0}.sticky{display:block;position:fixed;bottom:0;left:0;right:0;background:var(--p9);padding:10px 14px;z-index:20;text-align:center}.sticky .btn{width:100%;padding:14px;font-size:17px}body{padding-bottom:74px}}",
    "@media(max-width:520px){.ing-grid{grid-template-columns:1fr}.proof .row>div{flex:1 1 40%}}"
  ].join("\n");

  function shade(hex, amt) {
    var m = /^#?([0-9a-f]{6})$/i.exec(String(hex || "").trim());
    if (!m) return hex;
    var n = parseInt(m[1], 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    var f = function (c) { return Math.max(0, Math.min(255, Math.round(amt < 0 ? c * (1 + amt) : c + (255 - c) * amt))); };
    return "#" + ((1 << 24) + (f(r) << 16) + (f(g) << 8) + f(b)).toString(16).slice(1);
  }
  function colorVars(css, d) {
    var p = d.corPrincipal || "#0f2a20", g = d.corDestaque || "#c9a24b", c = d.corBotao || "#f2b705";
    var same = String(p).toLowerCase() === "#0f2a20";
    return css.replace("VAR_P9", p).replace("VAR_P8", same ? "#17382b" : shade(p, 0.08)).replace("VAR_P7", same ? "#24513f" : shade(p, 0.18))
      .replace("VAR_GOLD", g).replace("VAR_GOLDD", shade(g, -0.18))
      .replace("VAR_CTA", c).replace("VAR_CTAD", shade(c, -0.12));
  }

  function robusta(d, ctx) {
    var img = ctx.img, dest = esc(safeUrl(ctx.dest)), cta = esc(d.textoBotao || "Choose My Kit");
    var h = [];
    var seals = rows(d.selos).map(function (r) { return '<img src="' + esc(img(r[0])) + '" alt="' + esc(r[1] || "") + '">'; }).join("");

    if (d.barraTopo) h.push('<div class="topbar">' + rich(d.barraTopo) + "</div>");

    h.push('<header class="hero"><div class="wrap grid"><div>' +
      "<h1>" + rich(d.headline) + "</h1>" +
      '<p class="sub">' + rich(d.subheadline) + "</p>" +
      "<ul>" + lines(d.bulletsTopo).map(function (l) { return "<li>" + rich(l) + "</li>"; }).join("") + "</ul>" +
      '<a class="btn" href="#offer">' + cta + " &rarr;</a>" +
      (d.notaTopo ? '<p class="small">' + rich(d.notaTopo) + "</p>" : "") +
      (seals ? '<div class="badges">' + seals + "</div>" : "") +
      "</div>" + (d.imagemHero ? '<img class="main" src="' + esc(img(d.imagemHero)) + '" alt="' + esc(d.produto) + '">' : "") +
      "</div></header>");

    var proof = rows(d.provas);
    if (proof.length) h.push('<div class="proof"><div class="wrap row">' + proof.map(function (r) {
      return "<div><b>" + esc(r[0]) + "</b><span>" + esc(r[1] || "") + "</span></div>"; }).join("") + "</div></div>");

    if (d.historiaTitulo) {
      h.push('<section><div class="wrap"><span class="eyebrow">' + esc(d.historiaChamada || "") + "</span><h2>" + rich(d.historiaTitulo) + '</h2><div class="story">' +
        paras(d.historiaTexto).map(function (p) { return p.charAt(0) === ">" ? "<blockquote>" + rich(p.slice(1).trim()) + "</blockquote>" : "<p>" + rich(p) + "</p>"; }).join("") +
        "</div></div></section>");
    }

    var mech = rows(d.mecanismo);
    if (mech.length) h.push('<section class="alt"><div class="wrap"><span class="eyebrow">How it works</span><h2>' + rich(d.mecanismoTitulo) + '</h2><p class="lead">' + rich(d.mecanismoLead) + '</p><div class="cards">' +
      mech.map(function (r, i) { return '<div class="card"><div class="n">' + (i + 1) + "</div><h3>" + esc(r[0]) + "</h3><p>" + rich(r[1] || "") + "</p></div>"; }).join("") + "</div></div></section>");

    if (d.produtoTitulo) h.push('<section class="product"><div class="wrap grid"><div>' +
      (d.imagemRotulo ? '<img class="label-img" src="' + esc(img(d.imagemRotulo)) + '" alt="' + esc(d.produto) + ' label">' : "") +
      '</div><div><span class="eyebrow">Meet ' + esc(d.produto) + "</span><h2>" + rich(d.produtoTitulo) + "</h2><p>" + rich(d.produtoTexto) + "</p><ul>" +
      lines(d.produtoBullets).map(function (l) { return "<li>&#10003; " + rich(l) + "</li>"; }).join("") +
      '</ul><a class="btn" href="#offer">See Kits &amp; Pricing &rarr;</a></div></div></section>');

    var ing = rows(d.ingredientes);
    if (ing.length) {
      h.push('<section class="dark"><div class="wrap"><span class="eyebrow">What\'s inside</span><h2>' + rich(d.ingredientesTitulo) + '</h2><p class="lead">' + rich(d.ingredientesLead) + '</p><div class="ing-grid">' +
        ing.map(function (r) {
          return '<div class="ing">' + (r[4] ? '<img src="' + esc(img(r[4])) + '" alt="' + esc(r[0]) + '" loading="lazy">' : "") +
            '<div class="t"><h3>' + esc(r[0]) + '</h3><span class="dose">' + esc(r[1] || "") + (r[2] ? " &middot; " + esc(r[2]) + " DV" : "") + "</span><p>" + rich(r[3] || "") + "</p></div></div>";
        }).join("") + "</div>" +
        '<table class="facts"><tr><th>Supplement Facts</th><th>Amount</th><th>%DV</th></tr>' +
        ing.map(function (r) { return "<tr><td>" + esc(r[0]) + "</td><td>" + esc(r[1] || "") + "</td><td>" + (r[2] ? esc(r[2]) : "&dagger;") + "</td></tr>"; }).join("") +
        "</table>" + (d.outrosIngredientes ? '<p class="fine">' + rich(d.outrosIngredientes) + "</p>" : "") + "</div></section>");
    }

    var steps = rows(d.comoUsar), tl = rows(d.linhaTempo);
    if (steps.length) h.push('<section class="alt"><div class="wrap"><span class="eyebrow">Simple routine</span><h2>' + rich(d.comoUsarTitulo) + '</h2><p class="lead">' + rich(d.comoUsarLead) + '</p><div class="steps">' +
      steps.map(function (r, i) { return '<div class="step"><div class="big">' + (i + 1) + "</div><h3>" + esc(r[0]) + "</h3><p>" + rich(r[1] || "") + "</p></div>"; }).join("") + "</div>" +
      (tl.length ? '<div class="timeline">' + tl.map(function (r) { return "<div><b>" + esc(r[0]) + ":</b> " + rich(r[1] || "") + "</div>"; }).join("") + "</div>" : "") +
      '<p class="fine">Individual results vary and are not guaranteed.</p></div></section>');

    var dep = rows(d.depoimentos);
    if (dep.length) h.push('<section><div class="wrap"><span class="eyebrow">Customer stories</span><h2>' + rich(d.depoimentosTitulo) + '</h2><p class="lead">Feedback shared by customers. Results vary.</p><div class="tgrid">' +
      dep.map(function (r) {
        return '<div class="tcard"><span class="stars">&#9733;&#9733;&#9733;&#9733;&#9733;</span><span class="ver">Verified Purchase</span><p>&ldquo;' + rich(r[2] || "") + '&rdquo;</p><div class="who"><div class="avatar">' + esc(initials(r[0])) + "</div><div><b>" + esc(r[0]) + "</b><span>" + esc(r[1] || "") + "</span></div></div></div>";
      }).join("") + '</div><p class="fine">Testimonials are individual experiences. Some names have been changed to protect privacy. Results are not typical and are not guaranteed.</p></div></section>');

    var cmpH = String(d.comparativoColunas || "").split("|").map(function (s) { return s.trim(); });
    var cmp = rows(d.comparativo);
    if (cmp.length) h.push('<section class="alt"><div class="wrap"><span class="eyebrow">Why ' + esc(d.produto) + "</span><h2>How " + esc(d.produto) + ' compares</h2><p class="lead">A simple way to see where it fits into your routine.</p><div class="cmp-wrap"><table class="cmp"><tr><th></th>' +
      cmpH.map(function (c) { return "<th>" + esc(c) + "</th>"; }).join("") + "</tr>" +
      cmp.map(function (r) { return "<tr><td>" + esc(r[0]) + '</td><td class="us">' + esc(r[1] || "") + "</td>" + r.slice(2).map(function (c) { return "<td>" + esc(c) + "</td>"; }).join("") + "</tr>"; }).join("") +
      "</table></div></div></section>");

    var kits = rows(d.kits);
    h.push('<section class="dark" id="offer"><div class="wrap"><span class="eyebrow">Choose your kit</span><h2>' + rich(d.ofertaTitulo) + '</h2><p class="lead">' + rich(d.ofertaLead) + '</p><div class="offer-grid">' +
      kits.map(function (r) {
        // nome | suprimento | preço/frasco | total | total antigo | economia | frete | vantagens (;) | imagem | destaque
        var best = /^(sim|yes|x|1|true)$/i.test(r[9] || "");
        return '<div class="pkg' + (best ? " best" : "") + '">' + (best ? '<span class="tag">' + esc(d.seloDestaque || "BEST VALUE") + "</span>" : "") +
          "<h3>" + esc(r[0]) + '</h3><div class="supply">' + esc(r[1] || "") + "</div>" +
          (r[8] ? '<img src="' + esc(img(r[8])) + '" alt="' + esc(r[0]) + '" loading="lazy">' : "") +
          '<div class="price">' + esc(r[2] || "") + "<small> /bottle</small></div>" +
          (r[5] ? '<div class="save">' + esc(r[5]) + "</div>" : "") +
          '<div class="total">Total: ' + (r[4] ? "<s>" + esc(r[4]) + "</s> " : "") + "<b>" + esc(r[3] || "") + "</b></div>" +
          '<div class="ship">' + esc(r[6] || "") + "</div>" +
          "<ul>" + String(r[7] || "").split(";").map(function (s) { return s.trim(); }).filter(Boolean).map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ul>" +
          '<a class="btn" href="' + dest + '" rel="noopener">Add to Cart</a></div>';
      }).join("") + '</div><p class="center" style="margin-top:28px;color:#cfdcd3">&#128274; Secure checkout &middot; One-time payment &middot; No subscription</p></div></section>');

    var bon = rows(d.bonus);
    if (bon.length) h.push('<section class="alt"><div class="wrap"><span class="eyebrow">Free bonuses</span><h2>' + rich(d.bonusTitulo) + '</h2><p class="lead">Instant digital downloads.</p><div class="bonus-grid">' +
      bon.map(function (r, i) {
        return '<div class="bonus">' + (r[3] ? '<img src="' + esc(img(r[3])) + '" alt="' + esc(r[1]) + '" loading="lazy">' : "") + "<div><b>Bonus #" + (i + 1) + (r[0] ? " &middot; " + esc(r[0]) : "") + "</b><h3>" + esc(r[1] || "") + "</h3><p>" + rich(r[2] || "") + "</p></div></div>";
      }).join("") + "</div></div></section>");

    var days = esc(d.garantiaDias || "60");
    h.push('<section class="guarantee"><div class="wrap"><div class="grid"><div class="seal"><b>' + days + "</b><span>DAY<br>MONEY-BACK<br>GUARANTEE</span></div><div><h2>Try " + esc(d.produto) + " risk-free for " + days + " days.</h2><p style=\"margin-bottom:12px\">" + rich(d.garantiaTexto) + '</p><p style="color:var(--muted);font-size:15px">' + rich(d.suporte) + "</p></div></div></div></section>");

    var faq = rows(d.faq);
    if (faq.length) h.push('<section class="alt"><div class="wrap"><span class="eyebrow">Questions</span><h2>Frequently asked questions</h2><div class="faq">' +
      faq.map(function (r) { return "<details><summary>" + esc(r[0]) + "</summary><p>" + rich(r.slice(1).join(" | ")) + "</p></details>"; }).join("") + "</div></div></section>");

    h.push('<section class="dark"><div class="wrap center"><h2>' + rich(d.finalTitulo) + '</h2><p class="lead">' + rich(d.finalLead) + '</p><a class="btn" href="#offer">' + cta + " &rarr;</a></div></section>");
    h.push('<footer class="foot"><div class="wrap">' + paras(d.rodape).map(function (p) { return "<p>" + rich(p) + "</p>"; }).join("") + "</div></footer>");
    h.push('<div class="sticky"><a class="btn" href="#offer">' + cta + "</a></div>");

    return {
      fonts: "https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700;800&family=Nunito+Sans:wght@400;600;700;800&display=swap",
      css: scopeCss(colorVars(ROBUSTA_CSS, d)),
      body: h.join("\n"),
      js: ""
    };
  }

  /* =====================================================================
     MODELO 2 — PÁGINA DE COOKIES (ponte leve)
     ===================================================================== */
  var COOKIES_CSS = [
    ":root{--p9:VAR_P9;--p7:VAR_P7;--gold:VAR_GOLD;--cta:VAR_CTA;--ctad:VAR_CTAD;--ink:#1c2420;--muted:#5b6862}",
    "*{box-sizing:border-box;margin:0;padding:0}",
    "body{font-family:system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif;color:var(--ink);background:linear-gradient(160deg,var(--p9),var(--p7));min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:20px;line-height:1.55;text-align:center}",
    ".card{background:#fff;border-radius:20px;max-width:460px;width:100%;padding:28px 24px 24px;box-shadow:0 20px 50px rgba(0,0,0,.35)}",
    ".brand{font-family:Georgia,serif;letter-spacing:.2em;font-weight:700;color:var(--p9);font-size:15px;margin-bottom:6px;text-transform:uppercase}",
    "h1{font-family:Georgia,serif;font-size:27px;line-height:1.2;color:var(--p9);margin:0 0 10px}",
    "h1 em{color:var(--gold);font-style:normal}",
    ".sub{color:var(--muted);font-size:16px;margin-bottom:14px}",
    "img.prod{width:260px;max-width:70%;height:auto;margin:0 auto 6px;display:block}",
    "ul{list-style:none;text-align:left;margin:10px auto 20px;max-width:340px;padding:0}",
    "li{padding-left:26px;position:relative;margin-bottom:7px;font-size:16px}",
    "li::before{content:'\\2713';position:absolute;left:0;color:#2f7d4f;font-weight:800}",
    ".btn{display:block;background:var(--cta);color:#1a1a1a!important;font-weight:800;font-size:19px;text-decoration:none!important;padding:17px 20px;border-radius:12px;box-shadow:0 5px 0 var(--ctad)}",
    ".note{font-size:13px;color:var(--muted);margin-top:12px}",
    ".count{font-size:14px;color:var(--muted);margin-top:10px;min-height:20px}",
    ".badges{display:flex;justify-content:center;gap:10px;margin-top:18px}",
    ".badges img{width:46px;height:46px}",
    ".fine{max-width:460px;color:#c9d6cd;font-size:12px;margin:18px auto 0;line-height:1.5}",
    ".ck{position:fixed;left:12px;right:12px;bottom:12px;max-width:460px;margin:0 auto;background:#fff;border-radius:12px;padding:12px 14px;font-size:13px;color:var(--ink);box-shadow:0 8px 30px rgba(0,0,0,.4);display:none;gap:12px;align-items:center;z-index:10;text-align:left}",
    ".ck button{background:var(--p9);color:#fff;border:0;border-radius:8px;padding:9px 16px;font-weight:700;cursor:pointer;flex:0 0 auto}",
    ".ck button.ghost{background:#e6ebe7;color:var(--ink)}"
  ].join("\n");

  function cookies(d, ctx) {
    var img = ctx.img;
    var seals = rows(d.selos).map(function (r) { return '<img src="' + esc(img(r[0])) + '" alt="' + esc(r[1] || "") + '" width="46" height="46">'; }).join("");
    var body =
      '<main class="card"><div class="brand">' + esc(d.produto) + "</div>" +
      "<h1>" + rich(d.cHeadline) + "</h1>" +
      '<p class="sub">' + rich(d.cSub) + "</p>" +
      (d.cImagem ? '<img class="prod" src="' + esc(img(d.cImagem)) + '" alt="' + esc(d.produto) + '">' : "") +
      "<ul>" + lines(d.cBullets).map(function (l) { return "<li>" + rich(l) + "</li>"; }).join("") + "</ul>" +
      '<a class="btn lpx-go" href="' + esc(safeUrl(ctx.dest)) + '" rel="noopener">' + esc(d.cBotao || "Continue") + " &rarr;</a>" +
      '<p class="count lpx-count" aria-live="polite"></p>' +
      '<p class="note">' + rich(d.cNota) + "</p>" +
      (seals ? '<div class="badges">' + seals + "</div>" : "") +
      "</main>" +
      '<p class="fine">' + paras(d.cRodape).map(rich).join("<br>") + "</p>" +
      '<div class="ck lpx-ck" role="dialog" aria-label="Cookie notice"><span>' + esc(d.cCookieTexto) + '</span><button type="button" class="lpx-ok">OK</button><button type="button" class="ghost lpx-no">No</button></div>';

    var cfg = {
      destination: safeUrl(ctx.dest),
      autoRedirectSeconds: Math.max(0, parseInt(d.cAutoSegundos, 10) || 0),
      cookieName: "lpx_src",
      cookieDays: 30,
      passParams: ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid", "gclid", "sub1", "sub2", "sub3"]
    };
    var js = "(function(){var C=" + JSON.stringify(cfg).replace(/</g, "\\u003c") + ";" +
      "var root=document.currentScript&&document.currentScript.closest?document.currentScript.closest('.lpx'):null;root=root||document;" +
      "var q=function(s){return root.querySelector(s)};" +
      "var qs=new URLSearchParams(location.search),keep={};C.passParams.forEach(function(k){if(qs.get(k))keep[k]=qs.get(k)});" +
      "function gc(n){try{var m=document.cookie.match('(?:^|; )'+n+'=([^;]*)');return m?decodeURIComponent(m[1]):null}catch(e){return null}}" +
      "function sc(n,v,d){try{document.cookie=n+'='+encodeURIComponent(v)+';max-age='+(d*86400)+';path=/;SameSite=Lax;Secure'}catch(e){}}" +
      "if(!Object.keys(keep).length){try{var o=JSON.parse(gc(C.cookieName)||'null');if(o)keep=o}catch(e){}}" +
      "function dest(){try{var u=new URL(C.destination);for(var k in keep)if(!u.searchParams.has(k))u.searchParams.set(k,keep[k]);return u.toString()}catch(e){return C.destination}}" +
      "var go=q('.lpx-go');if(go)go.href=dest();" +
      "var ck=q('.lpx-ck'),ch=null;try{ch=localStorage.getItem('lpx_ck')}catch(e){}" +
      "function save(){if(Object.keys(keep).length)sc(C.cookieName,JSON.stringify(keep),C.cookieDays)}" +
      "if(ch==='yes')save();else if(!ch&&ck)ck.style.display='flex';" +
      "if(ck){q('.lpx-ok').onclick=function(){try{localStorage.setItem('lpx_ck','yes')}catch(e){}save();ck.style.display='none'};" +
      "q('.lpx-no').onclick=function(){try{localStorage.setItem('lpx_ck','no')}catch(e){}ck.style.display='none'}}" +
      "var s=C.autoRedirectSeconds,c=q('.lpx-count');if(s>0&&c){(function t(){if(s<=0){location.href=dest();return}c.textContent='Continuing to the official website in '+s+'s\\u2026';s--;setTimeout(t,1000)})()}" +
      "})();";

    return { fonts: "", css: scopeCss(colorVars(COOKIES_CSS, d)), body: body, js: js };
  }

  /* =====================================================================
     DADOS PADRÃO (Rosedil) — servem de exemplo e de base para os próximos produtos
     ===================================================================== */
  var IMG = "https://myrosedil.com/wp-content/uploads/2026/09/";
  var DEFAULTS = {
    produto: "Rosedil",
    corPrincipal: "#0f2a20",
    corDestaque: "#c9a24b",
    corBotao: "#f2b705",
    textoBotao: "Choose My Rosedil Kit",
    barraTopo: "Free shipping on 3- and 6-bottle kits · **60-day money-back guarantee** · Made in the USA",
    headline: "Give your hair the *nutrients* it has been missing.",
    subheadline: "Rosedil is a daily hair-support supplement with Biotin, Vitamins C, B3, B5, B6, Zinc and Horsetail — formulated to nourish your hair from the inside out and support a fuller, healthier-looking head of hair.*",
    bulletsTopo: "Supports healthy hair growth*\nNourishes the hair and scalp from within*\n2 capsules a day — no creams, no mess\nMade in the USA · 60-day money-back guarantee",
    notaTopo: "Free shipping on 3- and 6-bottle kits. One-time payment, no subscription.",
    imagemHero: IMG + "Hero-TSL-1147x1536.png",
    selos: IMG + "gmp-1-1.png | Good Manufacturing Practice\n" + IMG + "fda-1-1.png | Made in an FDA-registered facility\n" + IMG + "usa-1.png | Made in the USA\n" + IMG + "gmo-1-1.png | Non-GMO",
    provas: "8 | targeted nutrients per serving\n4,620 mcg | of Biotin per serving\n5–12 wks | typical timeframes shared by customers\n60 days | money-back guarantee",
    historiaChamada: "Sound familiar?",
    historiaTitulo: "It starts with a few more strands in the drain.",
    historiaTexto: "Then it's the ponytail that feels thinner. The part that looks wider. The photos where you angle your head just so — and the mirror you'd rather avoid under bright overhead lighting.\n\nHair thinning rarely has one cause. Stress, hormonal shifts after pregnancy, aging, restrictive eating, or simply a diet that doesn't deliver enough of the nutrients hair depends on can all play a role.\n\n> “I hadn't worn my hair down in over two years.” — a story we hear again and again from people looking for a simple daily routine.\n\nMany people reach for expensive salon treatments, harsh products or something that irritates the scalp. But hair is built from the inside. Your follicles need a steady supply of specific vitamins and minerals to do their job.\n\n**That's the idea behind Rosedil:** a focused, once-a-day formula that supplies those nutrients in a form your body can use.*",
    mecanismoTitulo: "Three ways Rosedil nourishes your hair from within*",
    mecanismoLead: "Rosedil doesn't sit on the surface of your hair. Its nutrients support the cells where hair is made.",
    mecanismo: "Feeds the follicle | Biotin and the B-vitamins are building blocks the body uses for keratin — the protein that makes up hair — and for healthy follicle cell energy.*\nSupports scalp circulation | Niacin (Vitamin B3) supports healthy circulation, helping deliver oxygen and nutrients to the area around each follicle.*\nProtects & strengthens | Vitamin C is an antioxidant that supports collagen, while Zinc and Horsetail support the structure and strength of each strand.*",
    produtoTitulo: "A complete daily formula in two capsules.",
    produtoTexto: "Each bottle contains 60 capsules (30 servings). Rosedil is manufactured in the USA, in an FDA-registered facility, following Good Manufacturing Practices.",
    produtoBullets: "Targeted combination of vitamins, zinc and plant extract\nEasy capsule format — take with a meal and a glass of water\nNon-GMO, made with globally sourced ingredients\nBacked by a 60-day money-back guarantee",
    imagemRotulo: IMG + "Captura-de-Tela-2026-09-14-as-10.33.13-1024x410.png",
    ingredientesTitulo: "Eight ingredients. Each with a job to do.",
    ingredientesLead: "No proprietary blends — every dose is listed on the label.",
    ingredientes: "Biotin | 4,620 mcg | 15,400% | A B-vitamin the body uses to produce keratin, the main protein of hair, skin and nails.* | " + IMG + "Biotin-768x768.jpeg\n" +
      "Vitamin C | 157 mg | 174% | An antioxidant that helps protect cells from oxidative stress and supports collagen formation.* | " + IMG + "C-768x768.jpeg\n" +
      "Vitamin B3 (Niacin) | 30 mg | 188% | Supports healthy circulation and cellular energy metabolism.* | " + IMG + "B3-768x768.jpeg\n" +
      "Vitamin B5 | 14 mg | 280% | Pantothenic acid supports energy production in cells, including those of the scalp and hair.* | " + IMG + "B5-768x768.jpeg\n" +
      "Zinc | 12 mg | 109% | An essential mineral involved in tissue repair and normal protein synthesis.* | " + IMG + "Zinc-768x768.jpeg\n" +
      "Vitamin B6 | 1.6 mg | 94% | Supports protein metabolism, the process the body uses to build tissues such as hair.*\n" +
      "Horsetail Extract | 25 mg |  | A traditional botanical (Equisetum arvense) and natural source of silica.*\n" +
      "Calcium | 11 mg | 1% | Included as dicalcium phosphate alongside the B-vitamins in the formula.*",
    outrosIngredientes: "† Daily Value not established. Other ingredients: microcrystalline cellulose, gelatin (capsule), silicon dioxide, magnesium stearate, titanium dioxide.",
    comoUsarTitulo: "Two capsules. Once a day. That's it.",
    comoUsarLead: "Consistency matters more than anything. Hair grows slowly, so give your routine time.",
    comoUsar: "Take 2 capsules | With an 8 oz glass of water.\nWith a main meal | Helps your body absorb the nutrients.\nStay consistent | Make it a daily habit for at least 30 days.",
    linhaTempo: "Weeks 1–4 | Your body starts receiving a steady daily supply of hair-supporting nutrients.\nWeeks 5–8 | Many customers say this is when they start noticing changes in how their hair feels.\nWeeks 9–12+ | Customers report fuller-looking hair. A full 3–6 months is recommended.",
    depoimentosTitulo: "What customers are saying",
    depoimentos: "Jessica Martinez | Austin, TX | I was so embarrassed by my thinning hair that I hadn't worn it down in over 2 years. Within 6 weeks I could see baby hairs along my hairline. By week 10, I wore my hair down for my daughter's graduation photos and felt beautiful.\n" +
      "James Miller | Chicago, IL | Rosedil was easy — just 2 capsules daily with breakfast. After about 8 weeks, I noticed less hair in the shower drain and new growth coming in thicker. It's a huge confidence boost.\n" +
      "Samantha Lee | Miami, FL | After my second pregnancy, my hair was paper-thin and shedding constantly. After 5 weeks, the shedding slowed down. After 12 weeks, my hair was noticeably thicker and stronger.\n" +
      "Robert Williams | Boston, MA | I'm in my late 50s and wasn't expecting miracles. Around week 7, my hair felt thicker. By month 3, even my barber commented that it looked fuller.",
    comparativoColunas: "Rosedil | Salon treatments | Doing nothing",
    comparativo: "Nourishes from within | Yes | No | No\nDaily routine in seconds | 2 capsules | Appointments | —\nFully disclosed doses | Yes | Varies | —\nMoney-back guarantee | 60 days | Rarely | —",
    ofertaTitulo: "Save more with a longer supply",
    ofertaLead: "Hair grows in cycles. Most customers choose the 6-bottle kit to support a full 6-month routine and get the lowest price per bottle.",
    seloDestaque: "BEST VALUE · MOST POPULAR",
    kits: "2 Bottles | 60-day supply | $79 | $158 | $358 | You save $200 | + $9.99 shipping | 60-day money-back guarantee | " + IMG + "2-frascos-5-1024x1024.png | não\n" +
      "6 Bottles | 180-day supply | $49 | $294 | $1,074 | You save $780 | + FREE US shipping | 2 free bonus guides; Full 6-month routine; 60-day money-back guarantee | " + IMG + "6-frascos-MOST-POPULAR-7-1024x1024.png | sim\n" +
      "3 Bottles | 90-day supply | $69 | $207 | $537 | You save $330 | + FREE US shipping | 2 free bonus guides; 60-day money-back guarantee | " + IMG + "3-frascos-FREE-SHIPING-7-1024x1024.png | não",
    bonusTitulo: "Two free bonus guides with 3- and 6-bottle kits",
    bonus: "$49 value | 30-Day Healthy Hair Challenge | A 30-day plan of 5-minute daily micro-habits: morning supplement routine, evening scalp massage, hydration tips and ways to reduce breakage. | " + IMG + "Mokup_capa_de_livro_-_eBook_30-Day_Healthy_Healthy_Hair-768x858.png\n" +
      "$39 value | Personalized Usage Guide | The best time to take your capsules, nutrients that pair well, and habits that complement your routine. | " + IMG + "mokup_de_livro-2-768x858.png",
    garantiaDias: "60",
    garantiaTexto: "If you're not satisfied for any reason after at least 30 days of continuous use, contact our team within 60 days of purchase and we'll help you with a refund.",
    suporte: "Customer support: contact@customercs.com · SMS (507) 448-8190",
    faq: "How does Rosedil work? | Rosedil combines Biotin, Vitamins C, B3, B5 and B6, Zinc and Horsetail extract, nutrients that play roles in keratin production, circulation and antioxidant protection.*\n" +
      "How do I take it? | Take 2 capsules once a day with an 8 oz glass of water, ideally with a main meal.\n" +
      "How long until I notice a difference? | Hair grows slowly. Many customers share changes between weeks 5 and 12. Results are not guaranteed.\n" +
      "Is Rosedil safe? | Pregnant or nursing women, anyone under 18 and anyone with a medical condition or taking medication should consult a physician before use.\n" +
      "Does Biotin affect lab tests? | Yes. High-dose Biotin can interfere with certain lab tests (for example thyroid and cardiac tests). Tell your healthcare provider you take it before blood work.\n" +
      "Is there a subscription? | No. It's a one-time payment — no auto-ship and no recurring charges.\n" +
      "What if it doesn't work for me? | You're covered by our 60-day money-back guarantee.",
    finalTitulo: "Your hair is built from what you feed it.",
    finalLead: "Start your daily routine today, backed by a full 60-day guarantee.",
    rodape: "*These statements have not been evaluated by the Food and Drug Administration. This product is not intended to diagnose, treat, cure or prevent any disease.\n\nThe information on this page is not intended to replace consultation with a qualified healthcare professional. Testimonials are individual experiences and do not guarantee that anyone will achieve the same results.\n\nThis page may contain affiliate links; we may earn a commission at no extra cost to you.\n\n© 2026 Rosedil. All rights reserved.",

    // Página de Cookies
    cHeadline: "Nourish your hair from the inside out.*",
    cSub: "A daily hair-support supplement with Biotin, Vitamins C, B3, B5, B6, Zinc and Horsetail.",
    cImagem: IMG + "6-frascos-MOST-POPULAR-7-300x300.png",
    cBullets: "2 capsules a day, with a meal\nMade in the USA, FDA-registered facility\n60-day money-back guarantee",
    cBotao: "See Rosedil Offers",
    cNota: "You'll continue to the official Rosedil website.",
    cRodape: "*These statements have not been evaluated by the Food and Drug Administration. This product is not intended to diagnose, treat, cure or prevent any disease. Individual results vary.\n\n**Disclosure:** this page may link to the product website through an affiliate link; we may earn a commission if you buy, at no extra cost to you.",
    cCookieTexto: "We use a cookie to remember which link brought you here, so the right page and offer open next. Nothing else is stored.",
    cAutoSegundos: "0"
  };

  window.LPX = { models: { robusta: robusta, cookies: cookies }, DEFAULTS: DEFAULTS, IMG_BASE: IMG, esc: esc, safeUrl: safeUrl };
})();
