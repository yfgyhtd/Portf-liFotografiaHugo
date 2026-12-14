#!/usr/bin/env node
/** Confere se autoria e copyright sobreviveram à conversão para .webp. */
import { readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const DIR = fileURLToPath(new URL('../public/img', import.meta.url));

async function primeiraWebp(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) { const r = await primeiraWebp(p); if (r) return r; }
    else if (e.name.endsWith('.webp')) return p;
  }
  return null;
}

const arq = await primeiraWebp(DIR).catch(() => null);
if (!arq) { console.log('Nenhuma .webp gerada ainda.'); process.exit(0); }

const m = await sharp(arq).metadata();
const exif = m.exif ? m.exif.toString('latin1') : '';
const xmp = m.xmp ? m.xmp.toString('utf8') : '';
const ok = (t) => exif.includes(t) || xmp.includes(t);

console.log(`Arquivo: ${arq}`);
console.log(`Formato: ${m.format} ${m.width}×${m.height}`);
console.log(`EXIF: ${m.exif ? m.exif.length + ' bytes' : 'ausente'} | XMP: ${m.xmp ? m.xmp.length + ' bytes' : 'ausente'}`);
console.log(`Artist/Creator "Hugo Nascimento": ${ok('Hugo Nascimento') ? 'OK' : 'FALTANDO'}`);
console.log(`Copyright "Todos os direitos reservados": ${ok('Todos os direitos reservados') ? 'OK' : 'FALTANDO'}`);
if (!ok('Hugo Nascimento')) process.exit(1);
