/**
 * Nomes e somas do orçamento complementar pelas regras que o usuário usava no projeto "Orçamentos" do
 * Claude (29/12/2026): um item por serviço, valor = Total do Serviço, retífica somada às pastilhas do
 * mesmo eixo e nomes padronizados. Função PURA. Regra nova dele = linha nova em `REGRAS`.
 */

/** Um serviço do PDF: título, total impresso e o texto do bloco (peças e mão de obra, para achar o eixo). */
export interface BlocoServico {
  titulo: string;
  valor: number;
  texto: string;
}

export interface ItemNomeado {
  descricao: string;
  valor: number;
}

type Eixo = 'dianteiro' | 'traseiro';

/** Sem acento, minúsculo, espaços simples: a forma em que as regras comparam. */
const chave = (t: string): string =>
  t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[[\]]/g, ' ').replace(/\s+/g, ' ').trim();

const semParenteses = (t: string): string => t.replace(/\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim();

/** Comparadas com o título inteiro (sem parênteses), na ordem. */
const REGRAS: [RegExp, string][] = [
  [/^(oxi|higienizacao (do |de )?ar condicionado)( ?(\+|e) ?granada)?$/, 'Higienização do ar condicionado'],
  [/^filtro (de |do )?ar( (do )?motor)?$/, 'Filtro de ar do motor'],
  [/^limpeza (de |das )?valvulas?$/, 'Limpeza de Válvulas'],
  [/^limpeza (de |do |dos )?bicos? (do |de )?dpf$/, 'Limpeza bico do DPF'],
  [/^limpeza (de |do |dos )?bicos?$/, 'Limpeza dos bicos'],
  [/^borr?ach(as?|inhas?) (do |dos |de )?limpador(es)?( (do |de )?para-? ?brisas?)?$/, 'Borrachas limpador para-brisas'],
  [/^tensao (da |de )?bateria$/, 'Bateria'],
  [/^oleo (da |de |do )?(caixa|cambio) automatic[ao]$/, 'Óleo da caixa automática'],
];

const PASTILHA = /\bpastilhas?\b/;
const RETIFICA = /\bret(ificas?)?\b/;
const DISCO = /\bdiscos?\b/;

/** Eixo citado no texto; null quando não cita ou cita os dois (aí não se adivinha). */
export function eixoDoTexto(texto: string): Eixo | null {
  const t = chave(texto);
  const diant = /\bdiant|\bd\.? ?d\b|\bretdiscd/.test(t);
  const tras = /\btras|\bt\.? ?d\b|\bretdisct/.test(t);
  if (diant === tras) return null;
  return diant ? 'dianteiro' : 'traseiro';
}

/** Palavras que o sistema escreve sem acento ou com erro de digitação. */
const PALAVRAS: Record<string, string> = {
  agua: 'água', automatica: 'automática', automatico: 'automático', borachinha: 'borrachinha', cambio: 'câmbio',
  combustivel: 'combustível', correcao: 'correção', direcao: 'direção', eletrica: 'elétrica', eletrico: 'elétrico',
  estabilizacao: 'estabilização', fluido: 'fluido', higienizacao: 'higienização', hidraulica: 'hidráulica',
  hidraulico: 'hidráulico', injecao: 'injeção', inspecao: 'inspeção', lampada: 'lâmpada', lampadas: 'lâmpadas',
  liquido: 'líquido', manutencao: 'manutenção', oleo: 'óleo', peneu: 'pneu', peneus: 'pneus', protecao: 'proteção',
  retifica: 'retífica', revisao: 'revisão', substituicao: 'substituição', suspensao: 'suspensão', tensao: 'tensão',
  transmissao: 'transmissão', valvula: 'válvula', valvulas: 'válvulas',
  bridgestone: 'Bridgestone', continental: 'Continental', dunlop: 'Dunlop', firestone: 'Firestone', goodyear: 'Goodyear',
  michelin: 'Michelin', moura: 'Moura', pirelli: 'Pirelli', toyota: 'Toyota', yokohama: 'Yokohama',
};
const SIGLAS = new Set(['ac', 'dpf', 'abs', 'cvt', 'led', 'egr', 'gnv', 'dot', 'tpms', 'atf', 'cv']);

const maiuscula = (t: string): string => t.replace(/^[^\p{L}\d]*\p{L}/u, (m) => m.toUpperCase());

/** Nome sem regra própria: tira parênteses, acentua, corrige a digitação e deixa só a 1ª letra maiúscula. */
export function arrumarNome(titulo: string): string {
  const base = semParenteses(titulo) || titulo.trim();
  const gritado = base === base.toUpperCase();
  const palavras = base.split(' ').map((p) => {
    const limpa = chave(p).replace(/[^a-z0-9]/g, '');
    if (SIGLAS.has(limpa)) return p.toUpperCase();
    // Código e medida (7L, 205/55R16) ficam como vieram.
    if (/\d/.test(p)) return p;
    const troca = PALAVRAS[limpa];
    if (troca) return p.replace(/[\p{L}]+/u, troca);
    return gritado || (p.length >= 4 && p === p.toUpperCase()) ? p.toLowerCase() : p;
  });
  return maiuscula(palavras.join(' '));
}

/** Nome final de um serviço (sem a parte da retífica, que depende dos outros itens). */
export function nomeDoServico(titulo: string, texto = ''): string {
  if (/^filtro (de |do )?combustivel \(2[ºo°]? ?filtro\)$/.test(chave(titulo))) return 'Filtro pressurizado';
  const k = chave(semParenteses(titulo));
  if (PASTILHA.test(k)) {
    const eixo = eixoDoTexto(titulo) ?? eixoDoTexto(texto);
    const puro = k
      .replace(/\b(pastilhas?|discos?|ret(?:ificas?)?|freios?|dianteir[ao]s?|traseir[ao]s?|diant|tras|original|nao|dos?|das?|de|com|sem|e|d\.? ?d|t\.? ?d)\b/g, '')
      .replace(/[^a-z0-9]/g, '');
    // Só troca quando o título é de pastilhas e nada mais ("Pastilhas + amortecedor" fica como veio).
    if (eixo && puro === '') {
      const nome = eixo === 'dianteiro' ? 'Pastilhas dianteiras' : 'Pastilhas traseiras';
      return DISCO.test(k) || RETIFICA.test(k) ? `${nome} + retífica dos discos` : nome;
    }
  }
  for (const [re, nome] of REGRAS) if (re.test(k)) return nome;
  return arrumarNome(titulo);
}

const centavos = (v: number): number => Math.round(v * 100);

/** Aplica nomes e soma a retífica ao eixo certo. A soma total nunca muda. */
export function aplicarRegrasDeNomes(blocos: BlocoServico[]): { itens: ItemNomeado[]; avisos: string[] } {
  const avisos: string[] = [];
  const linhas = blocos.map((b) => {
    const k = chave(semParenteses(b.titulo));
    const nome = nomeDoServico(b.titulo, b.texto);
    return {
      descricao: nome,
      valor: b.valor,
      eixo: eixoDoTexto(b.titulo) ?? eixoDoTexto(b.texto),
      pastilha: /^Pastilhas (dianteiras|traseiras)/.test(nome),
      retifica: RETIFICA.test(k) && !PASTILHA.test(k),
      fora: false,
    };
  });
  for (const r of linhas.filter((l) => l.retifica)) {
    if (!r.eixo) {
      avisos.push('Há uma retífica sem dizer se é dianteira ou traseira: ficou como item separado.');
      continue;
    }
    const par = r.eixo === 'dianteiro' ? 'dianteiras' : 'traseiras';
    const alvos = linhas.filter((l) => l.pastilha && l.descricao.startsWith(`Pastilhas ${par}`));
    if (alvos.length === 1) {
      const alvo = alvos[0];
      alvo.valor = (centavos(alvo.valor) + centavos(r.valor)) / 100;
      alvo.descricao = `Pastilhas ${par} + retífica dos discos`;
      r.fora = true;
    } else {
      r.descricao = `Retífica dos discos ${r.eixo}s`;
      avisos.push(
        alvos.length === 0
          ? `Há retífica dos discos ${r.eixo}s, mas nenhum item de pastilhas ${par}: ficou como item separado.`
          : `Há mais de um item de pastilhas ${par}: a retífica ficou como item separado.`,
      );
    }
  }
  return { itens: linhas.filter((l) => !l.fora).map(({ descricao, valor }) => ({ descricao, valor })), avisos };
}
