export type Tema =
  | 'azul'
  | 'papel'
  | 'whatsapp'
  | 'grafite'
  | 'meianoite'
  | 'cobre'
  | 'latte'
  | 'dark'
  | 'duna'
  | 'colheita';

export const TEMA_KEY = 'orcamentos_tema_v1';

export const TEMAS_VALIDOS: readonly Tema[] = [
  'azul',
  'papel',
  'whatsapp',
  'grafite',
  'meianoite',
  'cobre',
  'latte',
  'dark',
  'duna',
  'colheita',
];

/**
 * Nomes antigos → novos (usuários que já tinham um tema salvo não perdem nada).
 * Temas removidos (`terracota`, `executivo` na v0.29.0; `suave` na v0.119.0;
 * `tecnico`, `grafiteterra`, `chocolate` na v0.184.0) caem no padrão `azul`
 * pela validação de `TEMAS_VALIDOS`.
 */
const LEGADO: Record<string, Tema> = {
  original: 'azul',
  claude: 'azul',
  creme: 'papel', // removido na v0.255.0
};

export const lerTemaSalvo = (): Tema => {
  try {
    const bruto = localStorage.getItem(TEMA_KEY) ?? '';
    const migrado = LEGADO[bruto] ?? bruto;
    return (TEMAS_VALIDOS as readonly string[]).includes(migrado) ? (migrado as Tema) : 'azul';
  } catch {
    return 'azul';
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
