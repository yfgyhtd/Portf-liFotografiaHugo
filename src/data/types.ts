export interface Foto {
  id: string;
  titulo: string;
  alt: string;
  largura: number;
  altura: number;
  cor: string;
  src: Record<string, string>;
}

export interface Serie {
  slug: string;
  titulo: string;
  fotos: Foto[];
}

import dados from './photos.json';
import { SITE } from '../site.config';

const T = SITE.titulos;
export const series: Serie[] = (dados as { series: Serie[] }).series.map((s) => ({
  ...s,
  titulo: T[s.slug] ?? s.titulo,
  fotos: s.fotos.map((f) => {
    const titulo = T[f.id] ?? f.titulo;
    return { ...f, titulo, alt: titulo ? `${titulo} — fotografia de ${SITE.nome}` : f.alt };
  }),
}));
export const todasAsFotos: Foto[] = series.flatMap((s) => s.fotos);
