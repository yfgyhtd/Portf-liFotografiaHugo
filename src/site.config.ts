import titulos from '../fotos/titulos.json';

/**
 * Dados do site — edite aqui para trocar textos e contatos.
 */
export const SITE = {
  nome: 'Hugo Nascimento',
  titulo: 'Hugo Nascimento — Fotografia',
  bio: 'Fotógrafo em início de carreira, buscando novas histórias e experiências para contar através da luz.',
  bioLonga: [
    'Sou Hugo Nascimento, fotógrafo iniciante. Cada ensaio é uma oportunidade de aprender a ver: a luz que muda ao longo do dia, um gesto que dura um segundo, um lugar que parece outro quando olhado com calma.',
    'Estou construindo meu portfólio e aberto a ensaios, parcerias e projetos que me desafiem a crescer.',
  ],
  copyright: '© 2026 Hugo Nascimento. Todos os direitos reservados.',
  /** Foto de abertura da capa (nome do arquivo, sem número e sem extensão). */
  destaque: 'plataforma-ao-entardecer',
  /** Texto de abertura de cada série (chave = nome da pasta, sem número). */
  series: {
    retratos: 'Pessoas no seu próprio ritmo: luz natural, enquadramentos próximos e o momento em que a pose se desfaz.',
    'sala-de-jazz': 'Um díptico em vermelho: dois retratos no mesmo cenário, sobre música, pausa e escuta.',
    cidade: 'O cotidiano em trânsito. Plataformas, terminais e placas iluminados pela luz baixa do fim de tarde.',
    estruturas: 'Linhas, malhas e torres. A geometria que sustenta a cidade, vista de baixo para cima.',
    ceus: 'O que acontece acima dos prédios: nuvens, cor e o instante em que a luz muda.',
  } as Record<string, string>,
  /** Títulos com acento: edite fotos/titulos.json (nomes de arquivo não levam acento). */
  titulos: titulos as Record<string, string>,
  contato: {
    /** WhatsApp profissional: preencha (ex.: '5511999999999' e '(11) 99999-9999') para voltar a aparecer. */
    whatsapp: '',
    whatsappExibicao: '',
    instagram: 'hugobarbozaaa',
    email: 'hugo@valleor.com',
  },
} as const;

/** Monta um caminho respeitando o "base" do GitHub Pages. */
export function url(caminho = ''): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const limpo = caminho.replace(/^\//, '');
  return `${base}/${limpo}`;
}
