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
  contato: {
    whatsapp: '5511966403456',
    whatsappExibicao: '(11) 96640-3456',
    instagram: 'hugobarbozaaa',
    email: 'hugobarboza834@gmail.com',
  },
} as const;

/** Monta um caminho respeitando o "base" do GitHub Pages. */
export function url(caminho = ''): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const limpo = caminho.replace(/^\//, '');
  return `${base}/${limpo}`;
}
