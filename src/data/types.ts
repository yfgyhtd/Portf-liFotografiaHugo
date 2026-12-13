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

export const series: Serie[] = (dados as { series: Serie[] }).series;
export const todasAsFotos: Foto[] = series.flatMap((s) => s.fotos);
