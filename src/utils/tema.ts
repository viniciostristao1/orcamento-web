/** Só dois temas desde 23/12/2026 (pedido do usuário): Duna (claro) e Noite (escuro). */
export type Tema = 'duna' | 'noite';

export const TEMA_KEY = 'orcamentos_tema_v1';

export const TEMAS_VALIDOS: readonly Tema[] = ['duna', 'noite'];

/**
 * Quem tinha um tema que saiu cai no parecido: escuro → Noite. Os claros que saíram
 * (colheita, creme, papel, latte, whatsapp, suave…) e qualquer valor desconhecido
 * caem no padrão, Duna.
 */
const ESCUROS_ANTIGOS: readonly string[] = [
  'azul', 'meianoite', 'cobre', 'dark',
  // removidos em versões mais antigas
  'original', 'claude', 'grafite', 'grafiteterra', 'terracota', 'chocolate', 'executivo', 'tecnico',
];

export const lerTemaSalvo = (): Tema => {
  try {
    const bruto = localStorage.getItem(TEMA_KEY) ?? '';
    if ((TEMAS_VALIDOS as readonly string[]).includes(bruto)) return bruto as Tema;
    return ESCUROS_ANTIGOS.includes(bruto) ? 'noite' : 'duna';
  } catch {
    return 'duna';
  }
};

/**
 * O tema vira um atributo no <html> (`data-tema`) e o CSS troca a paleta da
 * interface. Os documentos de saída (PNG do orçamento e do flyer) NÃO mudam —
 * ver o reset das variáveis em index.css.
 */
export const aplicarTema = (tema: Tema): void => {
  document.documentElement.dataset.tema = tema;
};
