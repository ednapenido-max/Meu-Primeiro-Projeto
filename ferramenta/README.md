# Miau Pages — ferramenta de criação de páginas

Abre como artefato no Claude: https://claude.ai/artifact/W1Rxy6v2USCsc5REK4zJLk

- `index.html` — aplicativo (formulário, pré-visualização, exportação, gatinhos 3D com Three.js)
- `templates.js` — os dois modelos (`robusta` e `cookies`) e os dados de exemplo (Rosedil)
- `assets/` — cópias das imagens usadas só na pré-visualização

Fluxo: 1. Modelo → 2. Links (afiliado e/ou produtor/TSL, IA opcional) → 3. Conteúdo →
4. Configurações (site, slug, visibilidade, formato HTML/WordPress/Elementor, SEO, Search Console,
tag do Google, scripts de rastreamento, chaves de API) → 5. Publicar (copiar/baixar + passo a passo).

O CSS gerado fica escopado em `.lpx`, para colar no WordPress/Elementor sem conflito com o tema.
Publicação direta (Vercel ou WordPress) funciona quando a ferramenta roda no servidor da Vercel: veja o README da raiz. Dentro do Claude, use Copiar/Baixar.
