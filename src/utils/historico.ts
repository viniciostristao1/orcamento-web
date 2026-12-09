import type { QuoteSummary } from '../types';
import { parseBrazilianNumber, processQuote, type PreviaOrcamento } from './quoteLogic';
import { somenteDigitos } from './telefone';
import { normalizarBusca } from './busca';
import { avisarLembretesMudaram } from './lembretes';
import { corDaBusca, type CorCliente } from './corCliente';
import { registrarBackup } from './backup';
import { gravarComLimite } from './limiteHistorico';

/** Um orçamento salvo no histórico local do navegador. */
export interface OrcamentoSalvo {
  id: string;
  criadoEm: string;
  descReparo: string;
  orcamentoRaw: string;
  ajustesManuais: string;
  revAprovadaInput: string;
  revPecasInput: string;
  desconto: number;
  parcelas: number;
  // Placa do veículo (opcional; aparece só na lista do histórico).
  placa?: string;
  // Telefone do cliente (DDD + número; só no histórico, para o botão WhatsApp).
  telefone?: string;
  // Cor do cliente: verde = quer fazer em breve; vermelho = só pesquisou.
  // Marcada no histórico, depois de gerar (não entra no PNG nem no anti-duplicado).
  cor?: CorCliente;
  // Já chamei (segundo contato): caixinha do histórico que acinzenta o cartão.
  // Marcação posterior: não entra no anti-duplicado e o reprocessar preserva.
  chamado?: boolean;
  // Nº do orçamento + data do documento (card 3: extraídos do PDF/print).
  // Opcionais; entram na busca e no anti-duplicado, como placa/telefone.
  numeroOrcamento?: string;
  dataDoc?: string;
  // Nome do cliente (campo próprio no card do sistema).
  // Entra na busca e no anti-duplicado, como os demais contatos.
  nome?: string;
  // Chassi do veículo (17 caracteres; extraído do PDF/print no card do sistema).
  // Entra na busca e no anti-duplicado, como placa/telefone.
  chassi?: string;
  // Lembrete com data/hora (botão relógio do cartão; ISO "YYYY-MM-DDTHH:mm").
  // Marcação posterior: não entra no anti-duplicado e o reprocessar preserva.
  lembreteEm?: string | null;
  // Observação do lembrete (mesma linha da data; entra na busca).
  observacao?: string;
  // Aprovação do cliente (botões V/P/X do documento; vai para o relatório Excel).
  // Marcação posterior: não entra no anti-duplicado e o reprocessar preserva.
  // V = aprovado, P = parcial, X = não aprovado (gancho de cobrança).
  aprovacao?: 'aprovado' | 'parcial' | 'naoAprovado';
  // Quantidade de itens do orçamento (para a lista do histórico).
  // Opcional: registros antigos (antes da v0.2.2) não têm — cai no fallback.
  numItens?: number;
  // IDs dos itens desmarcados no momento em que foi salvo (botão próprio).
  // Opcional: registros comuns não têm — só entram na aba "Não Realizados".
  naoRealizados?: number[];
  // Orçamento MANUAL (botão "+" do documento): começa limpo (só o item 1,
  // vazio) em vez de vir do PDF/print. Entra na busca ("manual").
  manual?: boolean;
  // Listas coladas (CLAUDE): adicional e revisão, no formato
  // `nº ⇥ descrição ⇥ valor`. Geram `descReparo`/`orcamentoRaw` convertidos;
  // registros sem elas (antigos) recalculam pelo caminho de sempre.
  listaAdicional?: string;
  listaRevisao?: string;
  // OXI literal (sem expandir para a higienização): só os registros gerados
  // já sem a regra (v0.223.0+). Ausente = expande, como sempre.
  oxiLiteral?: boolean;
  // v0.251: quando o CONTEÚDO foi regerado (Gerar de novo sobrescreve): data/hora da nova versão.
  // É a data que o documento mostra (validade de 10 dias conta dela); `criadoEm` fica como a 1ª.
  atualizadoEm?: string;
  // Prévia interativa do documento (edições diretas no PNG: textos, valores,
  // linhas excluídas/adicionadas, revisão). Opcional: registros antigos não têm.
  previa?: PreviaOrcamento;
  // Retrato do resultado no momento (só para a lista; ao abrir, é recalculado).
  totalPecasGeral: number;
  totalServicosGeral: number;
  valorDescontoTotal: number;
  valorLiquidoFinal: number;
  totalGeral: number;
}

const CHAVE = 'orcamentos_historico_v1';
// v0.251: 100 → 500 (≈1,8 mi de caracteres). Acima disso saem os mais antigos SEM lembrete pendente,
// aprovação nem cor; esses só saem acima de 800. A tela avisa quando corta (evento historico-cortado).
export const MAX_HISTORICO = 500;
export const TETO_HISTORICO = 800;
const protegido = (r: OrcamentoSalvo): boolean => Boolean(r.lembreteEm) || Boolean(r.aprovacao) || Boolean(r.cor);

export function listarHistorico(): OrcamentoSalvo[] {
  try {
    const raw = localStorage.getItem(CHAVE);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? (arr as OrcamentoSalvo[]) : [];
  } catch {
    return [];
  }
}

function gravar(lista: OrcamentoSalvo[]): void {
  gravarComLimite(CHAVE, lista, { qual: 'orçamentos', max: MAX_HISTORICO, teto: TETO_HISTORICO, protegido });
}

const mesmosDados = (a: OrcamentoSalvo, b: Omit<OrcamentoSalvo, 'id' | 'criadoEm'>): boolean =>
  a.descReparo === b.descReparo &&
  a.orcamentoRaw === b.orcamentoRaw &&
  a.ajustesManuais === b.ajustesManuais &&
  a.revAprovadaInput === b.revAprovadaInput &&
  a.revPecasInput === b.revPecasInput &&
  a.desconto === b.desconto &&
  a.parcelas === b.parcelas &&
  (a.placa ?? '') === (b.placa ?? '') && // placa identifica o veículo: placa diferente = outro orçamento
  somenteDigitos(a.telefone) === somenteDigitos(b.telefone) && // telefone diferente = outro orçamento
  (a.numeroOrcamento ?? '') === (b.numeroOrcamento ?? '') &&
  (a.dataDoc ?? '') === (b.dataDoc ?? '') &&
  (a.nome ?? '').toUpperCase() === (b.nome ?? '').toUpperCase() &&
  (a.chassi ?? '').toUpperCase() === (b.chassi ?? '').toUpperCase();

/**
 * v0.249: regerar o orçamento ABERTO sempre atualiza o registro no lugar, seja qual
 * for o ajuste (lista, valores, nome, telefone, placa, chassi...). A única exceção é
 * o Nº já usado por OUTRO registro: aí vale a regra do Nº (junta nele), para não
 * ficarem dois registros com o mesmo Nº. Orçamento novo = botão "+" ou PDF novo
 * (esses não passam por aqui: `proximoEhNovoRef`).
 */
export function mesmoOrcamentoAberto(
  existente: OrcamentoSalvo,
  novo: Omit<OrcamentoSalvo, 'id' | 'criadoEm'>,
  todos: OrcamentoSalvo[],
): boolean {
  const nNovo = (novo.numeroOrcamento ?? '').trim();
  return !(nNovo && todos.some((r) => r.id !== existente.id && (r.numeroOrcamento ?? '').trim() === nNovo));
}

/**
 * Junta o conteúdo novo ao registro existente, preservando id, data de
 * criação e as marcações posteriores (cor, chamado, lembrete, aprovação).
 */
const fundirRegistro = (
  existente: OrcamentoSalvo,
  novo: Omit<OrcamentoSalvo, 'id' | 'criadoEm'>,
): OrcamentoSalvo => ({
  ...existente,
  ...novo,
  cor: novo.cor ?? existente.cor,
  chamado: novo.chamado ?? existente.chamado,
  lembreteEm: novo.lembreteEm ?? existente.lembreteEm,
  aprovacao: novo.aprovacao ?? existente.aprovacao,
  id: existente.id,
  criadoEm: existente.criadoEm,
});

/** Id novo = a hora em ms; v0.252: se já existir (2 registros no mesmo ms, ex.: "Salvar como novo"), soma 1. */
const idNovo = (lista: OrcamentoSalvo[]): string => {
  let n = Date.now();
  while (lista.some((r) => r.id === String(n))) n += 1;
  return String(n);
};

/**
 * Salva um orçamento. Com Nº preenchido, ele é a chave única: editar um item
 * manual ou regerar substitui o registro de mesmo Nº (vai para o topo, sem
 * mudar id/data) em vez de criar outro. Sem Nº, vale o anti-duplicado antigo
 * (o mais recente com os MESMOS dados é substituído) — a não ser com
 * `forcarNovo` (o "+" manual sempre cria um registro novo, mesmo vazio).
 */
/**
 * Substitui o conteúdo de um registro (edições, listas, totais), preservando
 * `id`, `criadoEm` e as marcações posteriores (cor, chamado, lembrete,
 * aprovação) — usado ao preencher o manual vazio sem duplicar.
 */
export function atualizarConteudoHistorico(
  id: string,
  novo: Omit<OrcamentoSalvo, 'id' | 'criadoEm'>,
  opcoes: { paraOTopo?: boolean } = {},
): OrcamentoSalvo[] {
  const lista = listarHistorico();
  let out = lista.map((r) => (r.id === id ? fundirRegistro(r, novo) : r));
  // v0.251: versão nova do conteúdo (Gerar de novo) sobe para o topo, como um orçamento novo.
  if (opcoes.paraOTopo) {
    const alvo = out.find((r) => r.id === id);
    if (alvo) out = [alvo, ...out.filter((r) => r.id !== id)];
  }
  gravar(out);
  return out;
}

export function adicionarAoHistorico(
  novo: Omit<OrcamentoSalvo, 'id' | 'criadoEm'>,
  forcarNovo = false,
  /**
   * v0.251: data/hora que o DOCUMENTO gerado mostra (o Gerar passa a do PNG). Registro novo nasce com ela;
   * juntar num que já existe (mesmo Nº ou mesmos dados do topo) grava-a em `atualizadoEm` — assim reabrir
   * mostra a mesma data do último PNG (antes voltava a data antiga).
   */
  dataDocumento?: string,
): OrcamentoSalvo[] {
  const lista = listarHistorico();
  const criadoEm = dataDocumento ?? new Date().toLocaleString('pt-BR');
  const versaoNova = dataDocumento ? { ...novo, atualizadoEm: dataDocumento } : novo;
  if (forcarNovo) {
    const rec: OrcamentoSalvo = {
      ...novo,
      id: idNovo(lista),
      criadoEm,
    };
    const out = [rec, ...lista];
    gravar(out);
    return out;
  }
  const chave = (novo.numeroOrcamento ?? '').trim();
  if (chave) {
    // Cor, lembrete, aprovação e chamado são marcações posteriores (não entram no
    // anti-duplicado): reprocessar o mesmo orçamento não pode apagá-las.
    const idx = lista.findIndex((r) => (r.numeroOrcamento ?? '').trim() === chave);
    if (idx >= 0) {
      const fundido = fundirRegistro(lista[idx], versaoNova);
      const out = [fundido, ...lista.slice(0, idx), ...lista.slice(idx + 1)];
      gravar(out);
      return out;
    }
  } else if (lista.length > 0 && mesmosDados(lista[0], novo)) {
    lista[0] = fundirRegistro(lista[0], versaoNova);
    gravar(lista);
    return lista;
  }
  const rec: OrcamentoSalvo = {
    ...novo,
    id: idNovo(lista),
    criadoEm,
  };
  const out = [rec, ...lista];
  gravar(out);
  return out;
}

/**
 * v0.252: "Desfazer" da sobrescrita — devolve o registro como estava (conteúdo, data, marcações) e na
 * posição em que estava na lista.
 */
export function restaurarRegistroHistorico(reg: OrcamentoSalvo, indice: number): OrcamentoSalvo[] {
  const lista = listarHistorico().filter((r) => r.id !== reg.id);
  const pos = Math.max(0, Math.min(indice, lista.length));
  const out = [...lista.slice(0, pos), reg, ...lista.slice(pos)];
  gravar(out);
  return out;
}

/**
 * v0.252: "Salvar como novo" — o conteúdo de um registro (listas, valores, contato, prévia, totais) SEM as
 * marcações dele (cor, chamado, lembrete, observação, aprovação, itens não realizados, data da versão).
 */
export function conteudoSemMarcacoes(r: OrcamentoSalvo): Omit<OrcamentoSalvo, 'id' | 'criadoEm'> {
  const c: Partial<OrcamentoSalvo> = { ...r };
  for (const k of ['id', 'criadoEm', 'cor', 'chamado', 'lembreteEm', 'observacao', 'aprovacao', 'naoRealizados', 'atualizadoEm'] as const) {
    delete c[k];
  }
  return c as Omit<OrcamentoSalvo, 'id' | 'criadoEm'>;
}

export function removerDoHistorico(id: string): OrcamentoSalvo[] {
  const out = listarHistorico().filter((r) => r.id !== id);
  gravar(out);
  return out;
}

/**
 * Marca/desmarca a cor do cliente num registro (verde = quer fazer em breve,
 * vermelho = só pesquisou; `undefined` limpa). Salva na hora.
 */
export function atualizarCorHistorico(id: string, cor: CorCliente | undefined): OrcamentoSalvo[] {
  const out = listarHistorico().map((r) => (r.id === id ? { ...r, cor } : r));
  gravar(out);
  return out;
}

/**
 * Marca/desmarca "já chamei" (segundo contato) num registro. Salva na hora;
 * o cartão fica acinzentado no histórico.
 */
export function atualizarChamadoHistorico(id: string, chamado: boolean): OrcamentoSalvo[] {
  const out = listarHistorico().map((r) => (r.id === id ? { ...r, chamado } : r));
  gravar(out);
  return out;
}

/**
 * Marca/desmarca a aprovação do cliente (botões V/X do documento).
 * Salva na hora.
 */
export function atualizarAprovacaoHistorico(
  id: string,
  aprovacao: 'aprovado' | 'parcial' | 'naoAprovado' | undefined,
): OrcamentoSalvo[] {
  const out = listarHistorico().map((r) => (r.id === id ? { ...r, aprovacao } : r));
  gravar(out);
  return out;
}

/**
 * Grava o chassi do registro (edição inline no histórico ou regeração).
 * Só troca o `chassi` — `id`, `criadoEm` e o resto ficam intactos.
 */
export function atualizarChassiHistorico(id: string, chassi: string): OrcamentoSalvo[] {
  const valor = (chassi ?? '').trim().toUpperCase().slice(0, 25);
  const out = listarHistorico().map((r) =>
    r.id === id ? { ...r, chassi: valor ? valor : undefined } : r,
  );
  gravar(out);
  return out;
};

/**
 * Grava (adiciona ou corrige) o nome do cliente do registro, direto no histórico.
 * Só troca `nome` — `id`, `criadoEm` e o resto ficam intactos (não muda a data).
 */
export function atualizarNomeHistorico(id: string, nome: string): OrcamentoSalvo[] {
  const valor = (nome ?? '').trim().replace(/\s+/g, ' ').toUpperCase().slice(0, 60);
  const out = listarHistorico().map((r) =>
    r.id === id ? { ...r, nome: valor ? valor : undefined } : r,
  );
  gravar(out);
  return out;
}

/**
 * Marca/desmarca os itens não aprovados (parcial) direto no histórico.
 * Só troca `naoRealizados` (+ totais, quando informados) — `id`, `criadoEm` e
 * `dataDoc` ficam intactos (não muda a data do orçamento).
 */
export function atualizarNaoRealizadosHistorico(
  id: string,
  naoRealizados: number[],
  totais?: Pick<
    OrcamentoSalvo,
    'totalPecasGeral' | 'totalServicosGeral' | 'valorDescontoTotal' | 'valorLiquidoFinal' | 'totalGeral' | 'numItens'
  >,
): OrcamentoSalvo[] {
  const out = listarHistorico().map((r) =>
    r.id === id ? { ...r, naoRealizados, ...(totais ?? {}) } : r,
  );
  gravar(out);
  return out;
}

/**
 * Peças na Revisão editadas no RESUMO LÍQUIDO depois de gerar (v0.232): grava
 * o valor + os totais internos no registro da tela. `id`, `criadoEm`, TOTAL e
 * PNG ficam intactos.
 */
export function atualizarPecasRevisaoHistorico(
  id: string,
  revPecasInput: string,
  totais: Pick<OrcamentoSalvo, 'totalPecasGeral' | 'totalServicosGeral' | 'valorDescontoTotal' | 'valorLiquidoFinal'>,
): OrcamentoSalvo[] {
  const out = listarHistorico().map((r) => (r.id === id ? { ...r, revPecasInput, ...totais } : r));
  gravar(out);
  return out;
}

/**
 * Percentual de desconto aplicado pelo play do RESUMO LÍQUIDO (v0.240): grava o
 * novo percentual no registro e os totais recalculados com ele (mesma fórmula do
 * gerar). Itens, revisão, datas e voto não mudam.
 */
export function atualizarDescontoHistorico(
  id: string,
  desconto: number,
  totais: Pick<OrcamentoSalvo, 'totalPecasGeral' | 'totalServicosGeral' | 'valorDescontoTotal' | 'valorLiquidoFinal'>,
): OrcamentoSalvo[] {
  const out = listarHistorico().map((r) => (r.id === id ? { ...r, desconto, ...totais } : r));
  gravar(out);
  return out;
}

/**
 * Voto V/P/X gravado NO registro que está na tela (v0.231): conteúdo
 * congelado da geração (lista, valores, desconto) — nada é recalculado a
 * partir dos campos atuais, então mexer num campo depois de gerar não cria
 * cópia. Contato (telefone/nome/placa/chassi) só PREENCHE o que estava vazio,
 * nunca sobrescreve. Retorna null se o registro não existe mais.
 */
export function votarNoRegistro(
  id: string,
  aprovacao: 'aprovado' | 'parcial' | 'naoAprovado' | undefined,
  naoRealizados: number[],
  totais: Pick<
    OrcamentoSalvo,
    'totalPecasGeral' | 'totalServicosGeral' | 'valorDescontoTotal' | 'valorLiquidoFinal' | 'totalGeral' | 'numItens'
  >,
  previa: PreviaOrcamento | null,
  contato: { telefone: string; nome: string; placa: string; chassi: string },
): OrcamentoSalvo[] | null {
  const lista = listarHistorico();
  const idx = lista.findIndex((r) => r.id === id);
  if (idx < 0) return null;
  const r = lista[idx];
  const preenche = (atual: string | undefined, novo: string) =>
    (atual ?? '').trim() ? atual : novo.trim() ? novo.trim() : atual;
  lista[idx] = {
    ...r,
    aprovacao,
    naoRealizados,
    ...totais,
    ...(previa ? { previa } : {}),
    telefone: preenche(r.telefone, contato.telefone),
    nome: preenche(r.nome, contato.nome),
    placa: preenche(r.placa, contato.placa),
    chassi: preenche(r.chassi, contato.chassi.toUpperCase()),
  };
  gravar(lista);
  return lista;
}

/**
 * Salva a prévia interativa do registro (edições diretas no documento) + o
 * retrato recalculado. Só o registro desse orçamento muda (`id`/`criadoEm`
 * intactos).
 */
export function atualizarPreviaHistorico(
  id: string,
  previa: PreviaOrcamento,
  totais: Pick<
    OrcamentoSalvo,
    'totalPecasGeral' | 'totalServicosGeral' | 'valorDescontoTotal' | 'valorLiquidoFinal' | 'totalGeral' | 'numItens'
  >,
): OrcamentoSalvo[] {
  const out = listarHistorico().map((r) => (r.id === id ? { ...r, previa, ...totais } : r));
  gravar(out);
  return out;
}

/**
 * Agenda o lembrete do registro (ISO "YYYY-MM-DDTHH:mm" + observação).
 * `lembreteEm null` conclui (só a data sai — a observação fica visível).
 * Sem `observacao`, mantém a atual. Salva na hora e avisa o popup global.
 */
export function atualizarLembreteHistorico(
  id: string,
  lembreteEm: string | null,
  observacao?: string,
): OrcamentoSalvo[] {
  const out = listarHistorico().map((r) =>
    r.id === id
      ? {
          ...r,
          lembreteEm,
          observacao: observacao === undefined ? r.observacao : observacao.trim().slice(0, 120),
        }
      : r,
  );
  gravar(out);
  avisarLembretesMudaram();
  return out;
}

export function limparHistorico(): void {
  try {
    localStorage.removeItem(CHAVE);
  } catch {
    /* ignora */
  }
}

/** Baixa um JSON com todo o histórico (backup). */
export function baixarBackup(): void {
  const lista = listarHistorico();
  const blob = new Blob([JSON.stringify(lista, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const data = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `orcamentos_backup_${data}.json`;
  a.click();
  URL.revokeObjectURL(url);
  registrarBackup();
}

/** Restaura um backup JSON, mesclando pelos ids (não duplica). Retorna o total. */
export async function importarBackup(arquivo: File): Promise<number> {
  const texto = await arquivo.text();
  const dados = JSON.parse(texto);
  if (!Array.isArray(dados)) throw new Error('Arquivo de backup inválido.');
  const atuais = listarHistorico();
  const vistos = new Set(atuais.map((r) => r.id));
  const importados = (dados as OrcamentoSalvo[]).filter(
    (r) => r && typeof r.id === 'string' && !vistos.has(r.id),
  );
  const out = [...importados, ...atuais];
  gravar(out);
  return importados.length;
}

/** Conta os itens da descrição (linhas que começam com um número). */
export function contarItensDaDescricao(descricao: string): number {
  return descricao.split('\n').filter((l) => /^\s*\d/.test(l)).length;
}

/**
 * Divide um texto em [antes, termo, depois] para grifar a parte encontrada
 * (comparação sem acentos e sem diferenciar maiúsculas). Null se não achar.
 * Os índices são do texto ORIGINAL: cada unidade da base sem acento carrega o
 * índice de origem (NFD/acento muda o comprimento, então o índice direto erra
 * quando há acento antes do termo).
 */
export function destacarTermo(texto: string, termo: string): [string, string, string] | null {
  const semAcento = (s: string): string =>
    s
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  const t = semAcento((termo ?? '').trim().toLowerCase());
  if (!t) return null;
  const orig = texto ?? '';
  let base = '';
  const mapa: number[] = [];
  let oi = 0;
  for (const ch of orig) {
    const s = semAcento(ch.toLowerCase());
    base += s;
    for (let k = 0; k < s.length; k++) mapa.push(oi);
    oi += ch.length;
  }
  const idx = base.indexOf(t);
  if (idx < 0) return null;
  const ini = mapa[idx];
  const fimNfd = idx + t.length;
  const fim = fimNfd < mapa.length ? mapa[fimNfd] : orig.length;
  return [orig.slice(0, ini), orig.slice(ini, fim), orig.slice(fim)];
}

export type AbaHistorico = 'todos' | 'aprovados' | 'parcial' | 'naoAprovados';

/** Registro com algum item desmarcado (não aprovado). */
export const temNaoRealizados = (r: OrcamentoSalvo): boolean => (r.naoRealizados?.length ?? 0) > 0;

/**
 * Parcial de verdade: algum item aprovado E algum desmarcado
 * (`0 < desmarcados < total`). X com tudo riscado (ou V puro) NÃO é parcial.
 * Sem total confiável (`numItens` ausente e descrição sem itens), mantém o
 * comportamento antigo (qualquer desmarcado = parcial) para não esconder os
 * registros antigos.
 */
export const temParcial = (r: OrcamentoSalvo): boolean => {
  const len = r.naoRealizados?.length ?? 0;
  if (len === 0) return false;
  const total = r.numItens ?? contarItensDaDescricao(r.descReparo ?? '');
  if (!total || total <= 0) return true;
  return len < total;
};

/**
 * Filtra pela aba do histórico (abas mutuamente exclusivas): Todos | Aprovados
 * (V puro) | Parcial (marca P, ou V com desmarque = registros antigos) |
 * Não Aprovados (X, ou com item desmarcado ainda sem marca).
 */
export function filtrarPorAba(lista: OrcamentoSalvo[], aba: AbaHistorico): OrcamentoSalvo[] {
  switch (aba) {
    case 'aprovados':
      return lista.filter((r) => r.aprovacao === 'aprovado' && !temNaoRealizados(r));
    case 'parcial':
      return lista.filter(
        (r) => r.aprovacao === 'parcial' || (r.aprovacao === 'aprovado' && temNaoRealizados(r)),
      );
    case 'naoAprovados':
      return lista.filter((r) => r.aprovacao === 'naoAprovado' || (!r.aprovacao && temNaoRealizados(r)));
    default:
      return lista;
  }
}

/**
 * Filtra o histórico por **data, placa, chassi, nome, telefone, nº, cor ou item** —
 * busca "contém", sem acentos e ignorando separadores (ex.: buscar "freio" acha os
 * orçamentos com pastilhas de freio; útil na aba "Não Realizados"). Buscar "verde"
 * ou "vermelho" lista os registros marcados com essa cor. Termo vazio = tudo.
 *
 * Faixa de valor (pelo bruto): `>2000`, `>=2000`, `<500`, `<=500` ou `1000-3000`
 * (milhar com ponto, centavos com vírgula). Número sozinho continua buscando texto
 * (ex.: `4471` acha o Nº do orçamento, não o valor).
 */
/** "1.500,00" → 1500 (milhar com ponto, centavos com vírgula). Null se não é número. */
function numeroBusca(s: string): number | null {
  const t = (s ?? '').trim();
  if (!/^(\d{1,3}(\.\d{3})*|\d+)(,\d{1,2})?$/.test(t)) return null;
  const n = parseFloat(t.replace(/\./g, '').replace(',', '.'));
  return Number.isFinite(n) ? n : null;
}

/**
 * Termo de faixa de valor (pelo bruto): `>2000`, `>=2000`, `<500`, `<=500` ou
 * `1000-3000` (ordem invertida vale: `3000-1000` = `1000-3000`). Null quando o
 * termo é busca textual (inclusive número sozinho, que continua achando o Nº —
 * e placa com hífen, ex.: `ABC-1D23`, que não é número dos dois lados).
 */
export function faixaDeValor(termo: string): { min: number; max: number } | null {
  const t = (termo ?? '').trim().replace(/\s+/g, '');
  if (!t) return null;
  let m = t.match(/^>=?(.+)$/);
  if (m) {
    const n = numeroBusca(m[1]);
    return n === null ? null : { min: n, max: Number.POSITIVE_INFINITY };
  }
  m = t.match(/^<=?(.+)$/);
  if (m) {
    const n = numeroBusca(m[1]);
    return n === null ? null : { min: Number.NEGATIVE_INFINITY, max: n };
  }
  m = t.match(/^(.+)-(.+)$/);
  if (m) {
    const a = numeroBusca(m[1]);
    const b = numeroBusca(m[2]);
    if (a === null || b === null) return null;
    return a <= b ? { min: a, max: b } : { min: b, max: a };
  }
  return null;
}

export function filtrarHistorico(lista: OrcamentoSalvo[], termo: string): OrcamentoSalvo[] {
  const cru = (termo ?? '').trim().replace(/\s+/g, '');
  const porValor = (faixa: { min: number; max: number }): OrcamentoSalvo[] =>
    lista.filter((r) => (r.totalGeral ?? 0) >= faixa.min && (r.totalGeral ?? 0) <= faixa.max);
  // `>`/`<` não existem em telefone/placa/data: são sempre faixa de valor.
  if (/^[<>]/.test(cru)) {
    const faixa = faixaDeValor(termo);
    if (faixa) return porValor(faixa);
  }
  const t = normalizarBusca(termo);
  if (!t) return lista;
  const corBuscada = corDaBusca(t);
  const texto = lista.filter(
    (r) =>
      normalizarBusca(r.placa ?? '').includes(t) ||
      normalizarBusca(r.chassi ?? '').includes(t) ||
      normalizarBusca(r.nome ?? '').includes(t) ||
      normalizarBusca(r.observacao ?? '').includes(t) ||
      normalizarBusca(r.telefone ?? '').includes(t) ||
      normalizarBusca(r.numeroOrcamento ?? '').includes(t) ||
      normalizarBusca(r.dataDoc ?? '').includes(t) ||
      normalizarBusca(r.criadoEm).includes(t) ||
      normalizarBusca(r.descReparo).includes(t) ||
      (r.manual === true && 'MANUAL'.includes(t)) ||
      (corBuscada !== null && r.cor === corBuscada),
  );
  // `1000-3000` é ambíguo com telefone/placa (ex.: `99999-9999`): o texto tem
  // prioridade; a faixa de valor só vale quando o texto não acha ninguém.
  if (texto.length > 0) return texto;
  const faixa = faixaDeValor(termo);
  if (faixa) return porValor(faixa);
  return texto;
}

/**
 * Recalcula um registro a partir dos textos salvos (Ver itens, V/X inline,
 * relatório): registros da lista nova mantêm os verbos (`manterVerbos`);
 * os antigos usam o caminho de sempre — byte a byte iguais.
 */
export function processQuoteDoRegistro(r: OrcamentoSalvo): QuoteSummary {
  return processQuote(
    r.descReparo ?? '',
    r.orcamentoRaw ?? '',
    parseBrazilianNumber(r.revAprovadaInput ?? ''),
    parseBrazilianNumber(r.revPecasInput ?? ''),
    r.desconto ?? 0,
    r.parcelas ?? 1,
    r.ajustesManuais ?? '',
    { manterVerbos: r.listaAdicional !== undefined, oxiLiteral: r.oxiLiteral === true },
  );
}

/** Resumo do resultado para a lista do histórico (sem recalcular). */
export function retratoDoResumo(s: QuoteSummary): Pick<
  OrcamentoSalvo,
  'totalPecasGeral' | 'totalServicosGeral' | 'valorDescontoTotal' | 'valorLiquidoFinal' | 'totalGeral' | 'numItens'
> {
  return {
    totalPecasGeral: s.totalPecasGeral,
    totalServicosGeral: s.totalServicosGeral,
    valorDescontoTotal: s.valorDescontoTotal,
    valorLiquidoFinal: s.valorLiquidoFinal,
    totalGeral: s.totalGeral,
    numItens: s.items.length,
  };
}
