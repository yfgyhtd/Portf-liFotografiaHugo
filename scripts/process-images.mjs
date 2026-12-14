#!/usr/bin/env node
/**
 * Pipeline de imagens
 * -------------------
 * Lê as fotos editadas em ./fotos (JPG, PNG, WEBP ou AVIF), converte para .webp
 * em várias larguras (srcset) e grava autoria e copyright nos metadados EXIF + XMP.
 *
 *   fotos/foto.jpg                  → série "Seleção"
 *   fotos/01-nome-da-serie/02-a.jpg → série "Nome da serie" (o número só define a ordem)
 *   fotos/*.zip                     → extraído no build com a mesma estrutura de pastas
 *
 * Saída: public/img/<serie>/<foto>-<largura>.webp  +  src/data/photos.json
 * Nenhuma marca d'água é aplicada nas imagens.
 */
import { readdir, mkdir, stat, writeFile, rm, mkdtemp, readFile } from 'node:fs/promises';
import { join, extname, basename } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const RAIZ = fileURLToPath(new URL('..', import.meta.url));
const ORIGEM = join(RAIZ, 'fotos');
const DESTINO = join(RAIZ, 'public', 'img');
const DADOS = join(RAIZ, 'src', 'data', 'photos.json');

const AUTOR = 'Hugo Nascimento';
const COPYRIGHT = '© 2026 Hugo Nascimento. Todos os direitos reservados.';
const LARGURAS = [640, 1280, 2048];
const QUALIDADE = 85;
const ACEITAS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif']);
const SERIE_RAIZ = { slug: 'selecao', titulo: 'Seleção' };

const semOrdem = (s) => s.replace(/^\d+[-_ .]+/, '');

const slugify = (s) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'foto';

let TITULOS = {};
const tituloDe = (nome) => {
  if (TITULOS[slugify(nome)]) return TITULOS[slugify(nome)];
  const base = nome.replace(/[-_]+/g, ' ').trim();
  // Nomes automáticos de câmera/celular não viram título
  if (/^(img|dsc|dscf|pxl|photo|foto|image|wp|screenshot)?\s?\d[\d\s]*$/i.test(base)) return '';
  return base.charAt(0).toUpperCase() + base.slice(1);
};

const xmlEsc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function xmp({ titulo }) {
  return `<?xpacket begin="﻿" id="W5M0MpCehiHzreSzNTczkc9d"?>
<x:xmpmeta xmlns:x="adobe:ns:meta/">
 <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">
  <rdf:Description rdf:about=""
    xmlns:dc="http://purl.org/dc/elements/1.1/"
    xmlns:xmpRights="http://ns.adobe.com/xap/1.0/rights/">
   <dc:creator><rdf:Seq><rdf:li>${xmlEsc(AUTOR)}</rdf:li></rdf:Seq></dc:creator>
   <dc:rights><rdf:Alt><rdf:li xml:lang="x-default">${xmlEsc(COPYRIGHT)}</rdf:li></rdf:Alt></dc:rights>
   <dc:title><rdf:Alt><rdf:li xml:lang="x-default">${xmlEsc(titulo)}</rdf:li></rdf:Alt></dc:title>
   <dc:description><rdf:Alt><rdf:li xml:lang="x-default">${xmlEsc(titulo)}</rdf:li></rdf:Alt></dc:description>
   <xmpRights:Marked>True</xmpRights:Marked>
  </rdf:Description>
 </rdf:RDF>
</x:xmpmeta>
<?xpacket end="w"?>`;
}

async function listar(dir) {
  try { return await readdir(dir, { withFileTypes: true }); } catch { return []; }
}

async function main() {
  try { TITULOS = JSON.parse(await readFile(join(ORIGEM, 'titulos.json'), 'utf8')); } catch { TITULOS = {}; }
  await rm(DESTINO, { recursive: true, force: true });
  await mkdir(DESTINO, { recursive: true });

  // Pacotes .zip enviados para fotos/ são extraídos numa pasta temporária (nunca versionada)
  const raizes = [ORIGEM];
  for (const e of await listar(ORIGEM)) {
    if (e.isFile() && extname(e.name).toLowerCase() === '.zip') {
      const tmp = await mkdtemp(join(tmpdir(), 'fotos-'));
      execFileSync('unzip', ['-q', '-o', join(ORIGEM, e.name), '-d', tmp]);
      raizes.push(tmp);
      console.log(`  ↳ pacote ${e.name} extraído`);
    }
  }

  const grupos = new Map(); // slug → { ordem, slug, titulo, arquivos: [] }
  const adicionar = (ordem, slug, titulo, arq) => {
    if (!grupos.has(slug)) grupos.set(slug, { ordem, slug, titulo, arquivos: [] });
    grupos.get(slug).arquivos.push(arq);
  };
  for (const raiz of raizes) {
    for (const e of await listar(raiz)) {
      if (e.isFile() && ACEITAS.has(extname(e.name).toLowerCase())) {
        adicionar('zzz', SERIE_RAIZ.slug, SERIE_RAIZ.titulo, join(raiz, e.name));
      } else if (e.isDirectory() && !e.name.startsWith('.') && !e.name.startsWith('__')) {
        const nomeSerie = semOrdem(e.name);
        for (const f of await listar(join(raiz, e.name))) {
          if (f.isFile() && ACEITAS.has(extname(f.name).toLowerCase())) {
            adicionar(e.name, slugify(nomeSerie), tituloDe(nomeSerie) || nomeSerie, join(raiz, e.name, f.name));
          }
        }
      }
    }
  }

  let bytesOrigem = 0, bytesSaida = 0;
  const series = [];
  const ordenados = [...grupos.values()].sort((a, b) => a.ordem.localeCompare(b.ordem, 'pt-BR', { numeric: true }));
  for (const g of ordenados) {
    g.arquivos.sort((a, b) => basename(a).localeCompare(basename(b), 'pt-BR', { numeric: true }));
    await mkdir(join(DESTINO, g.slug), { recursive: true });
    const fotos = [];
    for (const arq of g.arquivos) {
      const nome = semOrdem(basename(arq, extname(arq)));
      const id = slugify(nome);
      const titulo = tituloDe(nome);
      const tituloMeta = titulo ? `${g.titulo} — ${titulo}` : g.titulo;
      bytesOrigem += (await stat(arq)).size;

      const base = sharp(arq, { failOn: 'none' }).rotate(); // aplica a orientação EXIF
      const meta = await sharp(arq).metadata();
      const { width: W = 0, height: H = 0 } = meta.autoOrient ?? meta;
      const { dominant } = await base.clone().resize(64).stats();
      const larguras = [...new Set(LARGURAS.map((w) => Math.min(w, W)))];

      const src = {};
      for (const w of larguras) {
        const saida = join(DESTINO, g.slug, `${id}-${w}.webp`);
        await base.clone()
          .resize({ width: w, withoutEnlargement: true })
          .webp({ quality: QUALIDADE, effort: 5, smartSubsample: true })
          .withExif({ IFD0: { Artist: AUTOR, Copyright: COPYRIGHT, ImageDescription: tituloMeta } })
          .withXmp(xmp({ titulo: tituloMeta }))
          .toFile(saida);
        bytesSaida += (await stat(saida)).size;
        src[w] = `img/${g.slug}/${id}-${w}.webp`;
      }
      fotos.push({
        id, titulo,
        alt: titulo ? `${titulo} — fotografia de ${AUTOR}` : `Fotografia de ${AUTOR}, série ${g.titulo}`,
        largura: W, altura: H,
        cor: `rgb(${dominant.r},${dominant.g},${dominant.b})`,
        src,
      });
      console.log(`  ✓ ${g.slug}/${basename(arq)} → ${larguras.length} tamanhos`);
    }
    series.push({ slug: g.slug, titulo: g.titulo, fotos });
  }

  await mkdir(join(RAIZ, 'src', 'data'), { recursive: true });
  await writeFile(DADOS, JSON.stringify({ series }, null, 2));
  const total = series.reduce((n, s) => n + s.fotos.length, 0);
  console.log(`\nImagens: ${total} fotos em ${series.length} série(s).`);
  if (total) console.log(`Peso: originais ${(bytesOrigem / 1e6).toFixed(1)} MB → webp (todos os tamanhos) ${(bytesSaida / 1e6).toFixed(1)} MB`);
  else console.log('Nenhuma foto em ./fotos ainda — o site será gerado com a capa vazia.');
}

main().catch((e) => { console.error(e); process.exit(1); });
