# Hugo Nascimento — Portfólio de fotografia

Site estático em **Astro + TypeScript**, com estética de revista editorial, publicado automaticamente no **GitHub Pages**:
https://yfgyhtd.github.io/Portf-liFotografiaHugo/

## Adicionar fotos

Envie as fotos editadas para a pasta [`fotos/`](fotos/LEIA-ME.md). Subpastas viram séries. A cada push na `main`, o workflow:

1. converte as fotos para `.webp` (qualidade 85, larguras 640/1280/2048 para `srcset`);
2. grava **autor** e **copyright** nos metadados EXIF + XMP (sem marca d'água);
3. confere os metadados, gera o site e publica.

## Editar textos e contatos

Tudo fica em [`src/site.config.ts`](src/site.config.ts).

## Estrutura

```
fotos/                    fotos originais editadas (JPG)
scripts/process-images.mjs  pipeline sharp → webp + metadados
scripts/verify-metadata.mjs confere autoria/copyright nas webp
src/site.config.ts        nome, bio, contatos, copyright
src/pages/                capa, séries, série/[slug], sobre, 404
src/components/           Foto (srcset/lazy), Editorial (grade), Lightbox
.github/workflows/deploy.yml  build + deploy no Pages
```

## Rodar no computador

```bash
npm install
npm run dev      # http://localhost:4321/Portf-liFotografiaHugo/
npm run build    # gera dist/
```

## Ativar o GitHub Pages (uma vez)

Settings → Pages → Build and deployment → Source: **GitHub Actions**.
