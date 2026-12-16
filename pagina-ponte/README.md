# Modelo 2 — Página Leve de Ponte (Rosedil)

Página curta (~80 KB com imagens) que apresenta o produto e leva o visitante ao link DTC.

Campos editáveis (objeto `CONFIG` no fim do `index.html`):
- `destination` — link de afiliado (DTC)
- `autoRedirectSeconds` — 0 = só avança no clique; >0 = contagem visível e avança sozinho
- `cookieName`, `cookieDays` — cookie próprio com UTMs/fbclid/gclid (só grava se o visitante clicar OK)
- `passParams` — parâmetros repassados ao destino

Textos, imagem do produto, selos e disclosure de afiliado também entram como campos da ferramenta.
