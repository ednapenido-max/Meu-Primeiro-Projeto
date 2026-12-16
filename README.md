# Meu-Primeiro-Projeto — Miau Pages

Ferramenta de criação de páginas (modelos **Página Robusta** e **Página de Cookies**) com servidor na Vercel
para publicar direto.

| Pasta | O que é |
|---|---|
| `ferramenta/` | A ferramenta (abre em `/ferramenta/`) |
| `api/`, `lib/` | Servidor: publica na Vercel (Vercel Blob) ou no WordPress |
| `pagina-robusta/`, `pagina-ponte/` | Os dois modelos originais |
| `scripts/dev-server.mjs` | Servidor local para testes |

## Colocar no ar na Vercel (uma vez só)

1. Em **vercel.com → Add New → Project**, importe o repositório `Meu-Primeiro-Projeto`.
   - Framework Preset: **Other**. Root Directory: a raiz. Não precisa de comando de build.
2. Na aba **Storage** do projeto: **Create → Blob**, escolha acesso **Private** e conecte ao projeto.
   Isso cria sozinho a variável `BLOB_READ_WRITE_TOKEN`.
3. Em **Settings → Environment Variables**, crie `PUBLISH_TOKEN` com uma senha longa (mínimo 12 caracteres).
   É ela que você digita na ferramenta em *Configurações → Chaves de API → Token do servidor*.
4. Opcional, para o WordPress padrão: `WP_URL`, `WP_USER`, `WP_APP_PASSWORD`
   (senha de aplicativo: WordPress → Usuários → Perfil → Senhas de aplicativo).
5. Faça **Redeploy** para as variáveis valerem.
6. Domínio próprio: **Settings → Domains → Add**. As páginas ficam em `https://seudominio.com/slug`.

Branch: a Vercel publica em produção a branch padrão (`main`). Se o código estiver em outra branch,
junte-a na `main` ou troque a *Production Branch* em **Settings → Git**.

## Como usar

Abra `https://SEU-PROJETO.vercel.app/` (vai para `/ferramenta/`), monte a página e, em **5. Publicar → Publicar direto**:

- **Vercel**: Pública vai ao ar em `/slug`; Oculta vai ao ar com `noindex`; Rascunho fica guardado fora do ar.
- **WordPress**: usa o “Site onde vai postar”, o usuário e a senha de aplicativo. Cria ou atualiza a página pelo slug.
  Formato Elementor usa o modelo *Elementor Canvas*. Visibilidade: Pública → publicada, Oculta → privada, Rascunho → rascunho.

“Tirar do ar” remove a página da Vercel. A aba **Projetos → No ar na Vercel** lista o que está publicado.

## API

Todas as rotas de escrita pedem `Authorization: Bearer PUBLISH_TOKEN`.

| Rota | Faz |
|---|---|
| `GET /api/health` | Informa se o servidor está configurado |
| `POST /api/publish` | `{ target: "vercel"\|"wordpress", slug, html, visib, title, formato, wp? }` |
| `DELETE /api/publish?slug=...` | Tira a página do ar |
| `GET /api/pages` | Lista páginas e rascunhos |
| `GET /:slug` | Serve a página publicada |

Slugs reservados: `api`, `ferramenta`, `pagina-robusta`, `pagina-ponte`, `assets`.

## Testar no computador

```bash
npm install
PUBLISH_TOKEN=um-token-de-teste node scripts/dev-server.mjs
```

Sem `BLOB_READ_WRITE_TOKEN`, as páginas ficam na pasta `.data/`.

A Hostinger não tem API para enviar arquivos para a hospedagem: para ela, use “Baixar .html” e o Gerenciador de Arquivos.
