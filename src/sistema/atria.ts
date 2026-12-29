/**
 * Orçamento que chega do Átria pela extensão do Chrome (pasta `extensao/`): a extensão só busca o PDF e o
 * telefone da ficha e entrega aqui; ler, somar, nomear e conferir é tudo deste lado. Funções PURAS.
 */
import { itensParaLista, parseBrazilianNumber } from '../utils/quoteLogic';
import { somenteDigitos, temTelefoneValido } from '../utils/telefone';
import { buscarTituloComplementar, ehCodigoMO, ehCodigoPeca, ehLayoutComplementar, ehTotalCompl, extrairCabecalho, extrairComplementar, normalizarTextoExtraido } from './extracao';
import { aplicarRegrasDeNomes, type BlocoServico } from './regrasNomes';

export const MSG_ATRIA = 'orcamento-atria';
export const MSG_ATRIA_RECEBIDO = 'orcamento-atria-recebido';

/** O que a extensão manda (por `window.postMessage`, na própria página). */
export interface PedidoAtria {
  tipo: typeof MSG_ATRIA;
  /** Um por clique: a extensão repete até o app responder, e o app só atende uma vez. */
  id: string;
  pdfBase64: string;
  /** Telefone completo da ficha (no PDF ele vem com asteriscos). */
  telefone: string;
}

export function ehPedidoAtria(d: unknown): d is PedidoAtria {
  const p = d as PedidoAtria | null;
  return (
    typeof p === 'object' && p !== null && p.tipo === MSG_ATRIA &&
    typeof p.id === 'string' && p.id !== '' && typeof p.pdfBase64 === 'string' && typeof p.telefone === 'string'
  );
}

export function pdfDoPedido(p: PedidoAtria): File {
  const bin = atob(p.pdfBase64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new File([bytes], 'atria.pdf', { type: 'application/pdf' });
}

export interface OrcamentoAtria {
  lista: string;
  nome: string;
  telefone: string;
  placa: string;
  chassi: string;
  numero: string;
  data: string;
  /** Observações que não impedem de gerar (ex.: retífica sem pastilhas). */
  avisos: string[];
  /** Falta algo ou o cliente pode ser outro: preenche a lista, mas NÃO gera sozinho. */
  problemas: string[];
}

const centavos = (v: number): number => Math.round(v * 100);

/** Valor impresso no fim do bloco: Total do Serviço; sem ele, peças + mão de obra (só um dos dois costuma vir). */
function totalDoBloco(linhas: string): number | null {
  const pega = (re: RegExp): number | null => {
    const m = linhas.match(re);
    return m ? parseBrazilianNumber(m[1]) : null;
  };
  const servico = pega(/Total do Servi[cç]o:\s*R\$\s*([\d.,]+)/i);
  if (servico !== null) return servico;
  const pecas = pega(/Total Pe[cç]as:\s*R\$\s*([\d.,]+)/i);
  const mo = pega(/Total MO:\s*R\$\s*([\d.,]+)/i);
  if (pecas === null && mo === null) return null;
  return (centavos(pecas ?? 0) + centavos(mo ?? 0)) / 100;
}

/** Um bloco por serviço, com o total impresso no PDF (nunca a soma das linhas, que podem vir quebradas). */
export function blocosDoComplementar(texto: string): BlocoServico[] {
  const linhas = texto.split('\n');
  const blocos: BlocoServico[] = [];
  for (let i = 0; i < linhas.length; i++) {
    if (!ehCodigoPeca(linhas[i]) && !ehCodigoMO(linhas[i])) continue;
    let fim = i + 1;
    while (fim < linhas.length && !ehTotalCompl(linhas[fim])) fim++;
    if (fim >= linhas.length) break;
    while (fim + 1 < linhas.length && ehTotalCompl(linhas[fim + 1])) fim++;
    const bloco = linhas.slice(i, fim + 1).join('\n');
    const valor = totalDoBloco(bloco);
    if (valor !== null) blocos.push({ titulo: buscarTituloComplementar(linhas, i, true), valor, texto: bloco });
    i = fim;
  }
  return blocos;
}

/** Lê o texto do PDF e monta o orçamento inteiro. Null = não é o PDF de complementares. */
export function lerOrcamentoAtria(textoPdf: string, telefoneFicha: string): OrcamentoAtria | null {
  const texto = normalizarTextoExtraido(textoPdf);
  if (!ehLayoutComplementar(texto)) return null;
  const comp = extrairComplementar(texto);
  const cab = extrairCabecalho(texto);
  const todos = blocosDoComplementar(texto);
  const problemas: string[] = [];

  const semNome = todos.filter((b) => !b.titulo).length;
  if (semNome > 0) problemas.push(`${semNome === 1 ? 'Um serviço veio' : `${semNome} serviços vieram`} sem nome no PDF.`);
  const { itens, avisos } = aplicarRegrasDeNomes(
    todos.filter((b) => b.valor > 0).map((b) => ({ ...b, titulo: b.titulo || 'Serviço sem nome' })),
  );
  const zerados = todos.filter((b) => b.valor <= 0).length;
  if (zerados > 0) avisos.push(`${zerados === 1 ? 'Um serviço com valor zero ficou' : `${zerados} serviços com valor zero ficaram`} de fora.`);
  if (itens.length === 0) problemas.push('Não encontrei nenhum serviço com valor no PDF.');

  // Conferência: toda linha de total impressa entrou em algum serviço, e nenhum serviço ficou sem total. Não usar o
  // "orçamento inicial" nem o total geral do PDF: o Átria traz do NBS a revisão errada (já deu total NEGATIVO, 29/12/2026).
  const linhas = texto.split('\n');
  const lidas = todos.reduce((t, b) => t + b.texto.split('\n').filter(ehTotalCompl).length, 0);
  const depoisDoUltimoTotal = linhas.slice(linhas.map(ehTotalCompl).lastIndexOf(true) + 1);
  if (linhas.filter(ehTotalCompl).length !== lidas || depoisDoUltimoTotal.some((l) => ehCodigoPeca(l) || ehCodigoMO(l))) {
    problemas.push('Algum serviço do PDF pode ter ficado de fora: compare a lista com o PDF.');
  }

  // Telefone: vale o da ficha, desde que termine igual ao do PDF (que só mostra os 4 últimos).
  let telefone = temTelefoneValido(telefoneFicha) ? telefoneFicha.trim() : '';
  const final4 = texto.match(/\*{3,}[\s-]*(\d{4})\b/)?.[1];
  if (telefone && final4 && !somenteDigitos(telefone).endsWith(final4)) {
    telefone = '';
    problemas.push('O telefone da ficha não é o mesmo do PDF: confira se é o cliente certo.');
  } else if (!telefone) {
    avisos.push('Não achei o telefone na ficha: digite antes de enviar.');
  }

  return {
    lista: itensParaLista(itens),
    nome: (comp.cliente || cab.nome).trim().toUpperCase(),
    telefone,
    placa: (comp.placa || cab.placa).trim(),
    chassi: cab.chassi.trim().toUpperCase(),
    numero: comp.numero.trim(),
    data: comp.data.trim(),
    avisos,
    problemas,
  };
}
