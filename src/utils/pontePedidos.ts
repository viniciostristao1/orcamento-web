/**
 * Ponte com o chat, parte dos dados: a foto que o chat lê (`montarFoto`) e o que cada pedido faz aqui (`aplicarComando`).
 * Cada pedido usa a MESMA função que o botão da tela usa, relê o que ficou gravado e só então responde "feito".
 */
import { DADOS_KEY, adicionarLinha, alternarMarcada, atualizarCelula, atualizarTextoNota, lerDados, salvarDados, type DadosTabelas, type TabelaDados } from '../dados/utils/tabelas';
import { atualizarChamadoFlyer, atualizarCorFlyer, atualizarLembreteFlyer, listarFlyerHistorico } from '../tire/utils/historicoFlyer';
import {
  REVISOES_HISTORICO_KEY,
  REVISOES_ULTIMA_BUSCA_KEY,
  adicionarAhistoricoRevisoes,
  atualizarChamadoRevisao,
  atualizarContatoRevisao,
  atualizarDataPrevista,
  atualizarLembreteRevisao,
  atualizarNotaRevisao,
  dataPtBrParaISOManha,
  lerUltimaBusca,
  listarHistoricoRevisoes,
  salvarUltimaBusca,
} from '../revisoes/utils/historicoRevisoes';
import { parseDataPtBr } from '../revisoes/utils/parseRevisoes';
import {
  atualizarAprovacaoHistorico,
  atualizarChamadoHistorico,
  atualizarChassiHistorico,
  atualizarCorHistorico,
  atualizarLembreteHistorico,
  atualizarNaoRealizadosHistorico,
  atualizarNomeHistorico,
  listarHistorico,
  processQuoteDoRegistro,
  retratoDoResumo,
  type OrcamentoSalvo,
} from './historico';
import { avisarLembretesMudaram, formatarLembrete } from './lembretes';
import { RAPIDOS_KEY, atualizarRapido, atualizarTextoRapido, criarRapido, listarRapidos, removerRapido } from './lembretesRapidos';
import { NOTAS_GERAIS_KEY, criarNotaGeral, listarNotasGerais, salvarNotaGeral } from './notasGerais';
import { aplicarPrevia, recalcularComSelecao } from './quoteLogic';
import { temTelefoneValido } from './telefone';
import { VERSAO } from './versao';

export interface Resultado { ok: boolean; msg: string }
export interface Comando { id: string; op: string; alvo?: string; [campo: string]: unknown }

/** Disparado depois dos pedidos: telas que guardam cópia dos dados na memória precisam reler (senão gravariam por cima). */
export const MUDOU_POR_FORA_EVENTO = 'ponte:mudou';
export const avisarTelas = (): void => {
  avisarLembretesMudaram(); // lista de previsões, sino e faixa do alto
  window.dispatchEvent(new Event(MUDOU_POR_FORA_EVENTO)); // históricos abertos, Notas e Dados
};

const HISTORICO_KEY = 'orcamentos_historico_v1';
const FLYER_KEY = 'flyer_historico_v1';
/** Cópia do que o chat excluiu (os últimos 20, só neste navegador): é o que o "desfazer" devolve. */
export const PONTE_LIXEIRA_KEY = 'ponte_lixeira_v1';
export const CHAVES_DA_FOTO = [HISTORICO_KEY, FLYER_KEY, REVISOES_HISTORICO_KEY, RAPIDOS_KEY, NOTAS_GERAIS_KEY, DADOS_KEY, REVISOES_ULTIMA_BUSCA_KEY, PONTE_LIXEIRA_KEY];

/* ---------- Foto dos dados ---------- */

/** p = previsão, o = orçamento, f = flyer, r = lembrete rápido, n = nota geral, t = tabela de Dados, d = nota de Dados. */
type Tipo = 'p' | 'o' | 'f' | 'r' | 'n' | 't' | 'd';

/** Referência curta e estável de um registro, com o tipo na frente. */
export function refDe(tipo: Tipo, id: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 0x01000193) >>> 0;
  return `${tipo}-${h.toString(36).padStart(7, '0')}`;
}

/** Senha anotada em Notas ou Dados não sai do navegador: vai só este aviso no lugar. */
export const OCULTO = '[oculto: fala de senha]';
const falaDeSenha = (s: string): boolean => /senha|password/i.test(s);
const semSenha = (s: string): string => (falaDeSenha(s) ? OCULTO : s);
const linhaSemSenha = (t: TabelaDados, linha: string[]): string[] =>
  linha.map((c, i) => (linha.some(falaDeSenha) || falaDeSenha(t.titulos[i] ?? '') ? OCULTO : c));

/** O resumo do registro como a tela o mostra: a conta dos textos com as edições do documento por cima. */
function resumoDoRegistro(r: OrcamentoSalvo) {
  const resumo = r.previa ? aplicarPrevia(processQuoteDoRegistro(r), r.previa) : processQuoteDoRegistro(r);
  const apagados = new Set((r.previa?.itens ?? []).filter((i) => i.excluido).map((i) => i.id));
  return { resumo, itens: resumo.items.filter((i) => !apagados.has(i.id)) };
}

/** Um registro com defeito não pode impedir a foto dos outros. */
function semQuebrar<T, R>(lista: T[], fn: (r: T) => R): R[] {
  return lista.flatMap((r) => {
    try {
      return [fn(r)];
    } catch {
      return [];
    }
  });
}

export function montarFoto() {
  return {
    versao: VERSAO,
    ultimaPesquisa: lerUltimaBusca(),
    previsoes: semQuebrar(listarHistoricoRevisoes(), (r) => ({
      ref: refDe('p', r.id), nome: r.nome, telefone: r.telefone, veiculo: r.veiculo, chassi: r.chassi,
      prevista: r.dataPrevista, km: r.kmAlvo, contatado: !!r.chamado, contatadoEm: r.chamadoEm, mensagemEm: r.mensagemEm,
      lembrete: r.lembreteEm ?? null, obs: r.observacao, nota: r.nota,
    })),
    orcamentos: semQuebrar(listarHistorico(), (r) => {
      const fora = new Set(r.naoRealizados ?? []);
      return {
        ref: refDe('o', r.id), numero: r.numeroOrcamento, data: r.atualizadoEm ?? r.criadoEm, nome: r.nome, telefone: r.telefone,
        placa: r.placa, chassi: r.chassi, total: r.totalGeral, comDesconto: r.valorLiquidoFinal, desconto: r.desconto,
        revisao: r.previa?.revisaoAprovada ?? r.revAprovadaInput,
        itens: resumoDoRegistro(r).itens.map((i) => ({ id: i.id, d: i.description, v: i.value, ...(fora.has(i.id) ? { fora: true as const } : {}) })),
        aprovacao: r.aprovacao, cor: r.cor, contatado: !!r.chamado, lembrete: r.lembreteEm ?? null, obs: r.observacao,
      };
    }),
    flyers: semQuebrar(listarFlyerHistorico(), (r) => ({
      ref: refDe('f', r.id), data: r.criadoEm, nome: r.contato, telefone: r.telefone, medida: r.medida,
      tabela: (r.inputText ?? '').slice(0, 1500), cor: r.cor, contatado: !!r.chamado, lembrete: r.lembreteEm ?? null, obs: r.observacao,
    })),
    rapidos: semQuebrar(listarRapidos(), (r) => ({ ref: refDe('r', r.id), nome: r.texto, lembrete: r.quando })),
    notas: semQuebrar(listarNotasGerais(), (n) => ({ ref: refDe('n', n.id), texto: semSenha(n.texto), data: n.atualizadoEm })),
    dados: lerDados().abas.filter((a) => !falaDeSenha(a.rotulo)).map((a) => ({
      aba: a.rotulo,
      tabelas: a.tabelas.map((t) => ({
        ref: refDe('t', t.id), titulos: t.titulos, linhas: t.linhas.map((l) => linhaSemSenha(t, l)), marcadas: t.comCaixas ? t.marcados : undefined,
      })),
      notas: a.notas.map((n) => ({ ref: refDe('d', n.id), texto: semSenha(n.texto) })),
    })),
    lixeira: lerLixeira().map((x) => ({ pedido: x.pedido, tipo: x.tipo, nome: x.nome, quando: x.quando })),
  };
}

/* ---------- Pedidos do chat ---------- */

const DATA_HORA = /^(\d{4})-(\d{2})-(\d{2})T([01]\d|2[0-3]):[0-5]\d$/;
const dataHoraValida = (s: unknown): s is string => {
  const m = typeof s === 'string' ? DATA_HORA.exec(s) : null;
  return !!m && parseDataPtBr(`${m[3]}/${m[2]}/${m[1]}`) !== null;
};
const dataValida = (s: unknown): s is string => typeof s === 'string' && parseDataPtBr(s) !== null;
const texto = (s: unknown): string => (typeof s === 'string' ? s.trim() : '');
export const falha = (msg: string): Resultado => ({ ok: false, msg });
/** Relê do navegador: ele pode recusar a gravação (memória cheia), e aí não se pode dizer "feito". */
const conferir = (certo: boolean, msg: string): Resultado =>
  certo ? { ok: true, msg } : falha('o navegador não gravou (memória cheia?)');
const LINHA_AGENDADO = /^Agendado(?: para [\d/]+)?(?:\n|$)/;
const MAX_NOTA_GERAL = 2000;

interface Alvo { tipo: Tipo; id: string; nome: string }

/** Os registros de cada tipo que fica em lista própria: onde moram e como chamá-los na resposta. */
const LISTAS: Record<'p' | 'o' | 'f' | 'r' | 'n', { chave: string; ler: () => { id: string; nome: string }[] }> = {
  p: { chave: REVISOES_HISTORICO_KEY, ler: () => listarHistoricoRevisoes().filter(Boolean).map((r) => ({ id: r.id, nome: r.nome || r.chassi })) },
  o: { chave: HISTORICO_KEY, ler: () => listarHistorico().filter(Boolean).map((r) => ({ id: r.id, nome: r.nome || r.placa || r.numeroOrcamento || '' })) },
  f: { chave: FLYER_KEY, ler: () => listarFlyerHistorico().map((r) => ({ id: r.id, nome: r.contato || r.medida })) },
  r: { chave: RAPIDOS_KEY, ler: () => listarRapidos().filter(Boolean).map((r) => ({ id: r.id, nome: r.texto })) },
  n: { chave: NOTAS_GERAIS_KEY, ler: () => listarNotasGerais().filter(Boolean).map((n) => ({ id: n.id, nome: semSenha(n.texto).slice(0, 40) })) },
};

function acharAlvo(ref: unknown): Alvo | null {
  const tipo = String(ref ?? '')[0] as Tipo;
  const candidatos =
    tipo === 't' ? lerDados().abas.flatMap((a) => a.tabelas.map((t) => ({ id: t.id, nome: a.rotulo })))
    : tipo === 'd' ? lerDados().abas.flatMap((a) => a.notas.map((n) => ({ id: n.id, nome: semSenha(n.texto).slice(0, 40) })))
    : LISTAS[tipo as keyof typeof LISTAS]?.ler() ?? [];
  const achados = candidatos.filter((c) => refDe(tipo, c.id) === ref);
  return achados.length === 1 ? { tipo, id: achados[0].id, nome: achados[0].nome || '(sem nome)' } : null;
}

function marcarContatado({ tipo, id, nome }: Alvo, valor: unknown): Resultado {
  if (typeof valor !== 'boolean') return falha('falta dizer se é para marcar ou tirar');
  if (tipo === 'p') atualizarChamadoRevisao(id, valor);
  else if (tipo === 'o') atualizarChamadoHistorico(id, valor);
  else atualizarChamadoFlyer(id, valor);
  const lista: { id: string; chamado?: boolean }[] =
    tipo === 'p' ? listarHistoricoRevisoes() : tipo === 'o' ? listarHistorico() : listarFlyerHistorico();
  return conferir(!!lista.find((r) => r.id === id)?.chamado === valor, `${nome}: ${valor ? 'marcado como contatado' : 'saiu de contatados'}`);
}

function mudarLembrete({ tipo, id, nome }: Alvo, quando: unknown, obsBruta: unknown): Resultado {
  if (quando !== null && !dataHoraValida(quando)) return falha('data ou hora inválida');
  const obs = typeof obsBruta === 'string' ? obsBruta : undefined;
  if (tipo === 'r') {
    if (quando === null) {
      removerRapido(id);
      return conferir(!listarRapidos().some((r) => r.id === id), `lembrete apagado: ${nome}`);
    }
    atualizarRapido(id, quando);
    if (obs) atualizarTextoRapido(id, obs);
    return conferir(listarRapidos().find((r) => r.id === id)?.quando === quando, `${nome}: lembrete em ${formatarLembrete(quando)}`);
  }
  if (tipo === 'p') atualizarLembreteRevisao(id, quando, obs);
  else if (tipo === 'o') atualizarLembreteHistorico(id, quando, obs);
  else atualizarLembreteFlyer(id, quando, obs);
  const lista: { id: string; lembreteEm?: string | null }[] =
    tipo === 'p' ? listarHistoricoRevisoes() : tipo === 'o' ? listarHistorico() : listarFlyerHistorico();
  return conferir(
    (lista.find((r) => r.id === id)?.lembreteEm ?? null) === quando,
    quando === null ? `${nome}: lembrete tirado` : `${nome}: lembrete em ${formatarLembrete(quando)}`,
  );
}

function mudarContato({ tipo, id }: Alvo, cmd: Comando): Resultado {
  const nome = texto(cmd.nome).replace(/\s+/g, ' ').toUpperCase().slice(0, 60);
  if (tipo === 'o') {
    const chassi = texto(cmd.chassi).toUpperCase().slice(0, 25);
    if (!nome && !chassi) return falha('no orçamento dá para mudar nome e chassi');
    if (nome) atualizarNomeHistorico(id, nome);
    if (chassi) atualizarChassiHistorico(id, chassi);
    const r = listarHistorico().find((x) => x.id === id);
    return conferir((!nome || r?.nome === nome) && (!chassi || r?.chassi === chassi), `orçamento salvo: ${[nome, chassi].filter(Boolean).join(', ')}`);
  }
  const ler = () => listarHistoricoRevisoes().find((r) => r.id === id);
  const novoNome = nome || (ler()?.nome ?? '');
  const telefone = texto(cmd.telefone) || (ler()?.telefone ?? '');
  if (!nome && !texto(cmd.telefone)) return falha('falta o nome ou o telefone');
  if (texto(cmd.telefone) && !temTelefoneValido(telefone)) return falha('telefone inválido: precisa do DDD');
  atualizarContatoRevisao(id, novoNome, telefone);
  return conferir(ler()?.nome === novoNome && ler()?.telefone === telefone, `contato salvo: ${novoNome} ${telefone}`);
}

/** Nota do cliente e "agendado" (1ª linha da nota), só na Lista de Previsões. */
function mudarNotaPrevisao({ id, nome }: Alvo, cmd: Comando): Resultado {
  const ler = () => listarHistoricoRevisoes().find((r) => r.id === id);
  let nota: string;
  if (cmd.op === 'nota') {
    if (typeof cmd.texto !== 'string') return falha('falta o texto da nota');
    nota = cmd.texto;
  } else {
    if (cmd.data !== null && cmd.data !== '' && !dataValida(cmd.data)) return falha('data inválida');
    const resto = (ler()?.nota ?? '').replace(LINHA_AGENDADO, '');
    nota = cmd.data === null ? resto : `Agendado${cmd.data ? ` para ${cmd.data}` : ''}${resto ? `\n${resto}` : ''}`;
  }
  nota = nota.slice(0, 500);
  atualizarNotaRevisao(id, nota);
  return conferir((ler()?.nota ?? '') === nota, `${nome}: ${cmd.op === 'nota' ? 'nota salva' : cmd.data === null ? 'não está mais como agendado' : nota.split('\n')[0].toLowerCase()}`);
}

function mudarPrevista({ id, nome }: Alvo, data: unknown): Resultado {
  if (!dataValida(data)) return falha('data inválida');
  atualizarDataPrevista(id, data);
  const r = listarHistoricoRevisoes().find((x) => x.id === id);
  return conferir(r?.dataPrevista === data, `${nome}: revisão prevista para ${data}, lembrete em ${formatarLembrete(r?.lembreteEm)}`);
}

function novaPrevisao(cmd: Comando): Resultado {
  const nome = texto(cmd.nome).toUpperCase();
  const telefone = texto(cmd.telefone);
  const chassi = texto(cmd.chassi).toUpperCase();
  const data = cmd.data;
  if (!nome) return falha('falta o nome do cliente');
  if (!dataValida(data)) return falha('data prevista inválida');
  if (telefone && !temTelefoneValido(telefone)) return falha('telefone inválido: precisa do DDD');
  const ja = chassi && listarHistoricoRevisoes().find((r) => (r.chassi ?? '').trim().toUpperCase() === chassi);
  if (ja) return falha(`esse chassi já está na lista: ${ja.nome || chassi}`);
  const km = typeof cmd.km === 'number' && cmd.km > 0 ? Math.round(cmd.km) : 0;
  const novo = adicionarAhistoricoRevisoes({
    chassi, nome, telefone, veiculo: texto(cmd.veiculo).toUpperCase(), ultimaAbertura: '', ultimoKm: 0, kmAlvo: km, revisaoProxima: null,
    dataPrevista: data, lembreteEm: dataPtBrParaISOManha(data), observacao: '',
  })[0];
  return conferir(listarHistoricoRevisoes().some((r) => r.id === novo.id), `${nome} entrou na Lista de Previsões: revisão em ${data}, com lembrete nesse dia`);
}

/** Aprovou / Em parte / Não quis, com a mesma conta do botão do documento (as edições do documento valem). */
function mudarAprovacao({ id, nome }: Alvo, cmd: Comando): Resultado {
  const r = listarHistorico().find((x) => x.id === id);
  const voto = cmd.valor;
  if (!r || !(voto === null || voto === 'aprovado' || voto === 'parcial' || voto === 'naoAprovado')) return falha('falta dizer se aprovou, em parte ou não');
  const { resumo, itens } = resumoDoRegistro(r);
  const todos = itens.map((i) => i.id);
  let fora: number[] = voto === 'naoAprovado' ? todos : [];
  if (voto === 'parcial') {
    fora = Array.isArray(cmd.fora) ? cmd.fora.map(Number) : [];
    if (fora.length === 0 || fora.some((i) => !todos.includes(i)) || new Set(fora).size >= todos.length) {
      return falha('em parte: diga quais itens ficaram de fora (nem todos, nem nenhum)');
    }
  }
  // Registro cuja conta refeita não bate com o valor guardado (texto antigo): muda só a marca, nunca o dinheiro.
  const bate = Math.abs(resumo.totalGeral - r.totalGeral) < 0.01;
  const totais = bate ? retratoDoResumo(recalcularComSelecao(resumo, new Set(todos.filter((i) => !fora.includes(i))))) : undefined;
  atualizarAprovacaoHistorico(id, voto ?? undefined);
  atualizarNaoRealizadosHistorico(id, fora, totais);
  const depois = listarHistorico().find((x) => x.id === id);
  const frase = { aprovado: 'aprovou tudo', parcial: `aprovou em parte (${fora.length} de ${todos.length} de fora)`, naoAprovado: 'não quis' };
  return conferir(
    (depois?.aprovacao ?? null) === voto && (depois?.naoRealizados ?? []).join() === fora.join(),
    `${nome}: ${voto === null ? 'sem marcação' : frase[voto]}`,
  );
}

function mudarCor({ tipo, id, nome }: Alvo, cor: unknown): Resultado {
  if (cor !== null && cor !== 'verde' && cor !== 'vermelho') return falha('a cor é verde, vermelho ou nenhuma');
  const lista = tipo === 'o' ? atualizarCorHistorico(id, cor ?? undefined) && listarHistorico() : atualizarCorFlyer(id, cor ?? undefined) && listarFlyerHistorico();
  return conferir((lista.find((r) => r.id === id)?.cor ?? null) === cor, `${nome}: ${cor ?? 'sem cor'}`);
}

/** Nota geral (n) ou nota de Dados (d). Trocar o texto inteiro só se ele ainda for o que o chat leu. */
function mudarNota({ tipo, id }: Alvo, cmd: Comando): Resultado {
  if (typeof cmd.texto !== 'string') return falha('falta o texto');
  const acharNaAba = (d: DadosTabelas) => d.abas.find((a) => a.notas.some((n) => n.id === id));
  const ler = (): string =>
    (tipo === 'n' ? listarNotasGerais().find((n) => n.id === id)?.texto : acharNaAba(lerDados())?.notas.find((n) => n.id === id)?.texto) ?? '';
  const atual = ler();
  if (!cmd.acrescentar && (semSenha(atual) !== atual || cmd.antes !== atual)) return falha('a nota mudou desde a última leitura (ou tem senha): leia de novo');
  const novo = cmd.acrescentar ? [atual.trimEnd(), cmd.texto].filter(Boolean).join('\n') : cmd.texto;
  if (tipo === 'n') {
    if (novo.length > MAX_NOTA_GERAL) return falha(`a nota passaria de ${MAX_NOTA_GERAL} letras`);
    salvarNotaGeral(id, novo);
  } else {
    const d = lerDados();
    salvarDados(atualizarTextoNota(d, acharNaAba(d)?.id ?? '', id, novo));
  }
  return conferir(ler() === novo, 'nota salva');
}

function novaNota(cmd: Comando): Resultado {
  const t = texto(cmd.texto);
  if (!t) return falha('a nota está vazia');
  if (t.length > MAX_NOTA_GERAL) return falha(`a nota passa de ${MAX_NOTA_GERAL} letras`);
  const id = criarNotaGeral()[0]?.id;
  salvarNotaGeral(id, t);
  return conferir(listarNotasGerais().find((n) => n.id === id)?.texto === t, 'nota criada');
}

/** Tabela de Dados: linha nova, ou células e caixinha de uma linha que ainda está como o chat leu. */
function mudarTabela({ id, nome }: Alvo, cmd: Comando): Resultado {
  let d = lerDados();
  const abaId = d.abas.find((a) => a.tabelas.some((t) => t.id === id))?.id ?? '';
  const tabela = (x: DadosTabelas) => x.abas.find((a) => a.id === abaId)?.tabelas.find((t) => t.id === id) as TabelaDados;
  const t = tabela(d);
  const valores = Object.entries((cmd.valores ?? {}) as Record<string, unknown>).map(([c, v]) => [Number(c), String(v ?? '')] as const);
  if (valores.some(([c]) => !Number.isInteger(c) || c < 0 || c >= t.colunas)) return falha('essa coluna não existe');
  let linha: number;
  if (cmd.op === 'linha_nova') {
    if (!valores.some(([, v]) => v.trim())) return falha('a linha está vazia');
    d = adicionarLinha(d, abaId, id);
    linha = t.linhas.length;
  } else {
    const antes = JSON.stringify(cmd.antes);
    const iguais = t.linhas.flatMap((l, i) => (JSON.stringify(linhaSemSenha(t, l)) === antes ? [i] : []));
    linha = iguais.includes(Number(cmd.linha)) ? Number(cmd.linha) : iguais.length === 1 ? iguais[0] : -1;
    if (linha < 0) return falha('a linha mudou desde a última leitura: leia de novo');
    if (valores.length === 0 && typeof cmd.marcada !== 'boolean') return falha('falta dizer o que mudar na linha');
    if (typeof cmd.marcada === 'boolean' && !t.comCaixas) return falha('essa tabela não tem caixinhas');
  }
  for (const [c, v] of valores) d = atualizarCelula(d, abaId, id, linha, c, v);
  if (typeof cmd.marcada === 'boolean' && t.marcados[linha] !== cmd.marcada) d = alternarMarcada(d, abaId, id, linha);
  salvarDados(d);
  return conferir(JSON.stringify(tabela(lerDados())) === JSON.stringify(tabela(d)), `${nome}: linha ${linha + 1} ${cmd.op === 'linha_nova' ? 'criada' : 'salva'}`);
}

/* ---------- Excluir, com cópia ---------- */

type TipoLixeira = 'p' | 'o' | 'f' | 'n';
interface NaLixeira { pedido: string; tipo: TipoLixeira; nome: string; quando: string; indice: number; registro: { id: string } }

function lerLixeira(): NaLixeira[] {
  try {
    const l = JSON.parse(localStorage.getItem(PONTE_LIXEIRA_KEY) ?? '[]');
    return Array.isArray(l) ? l : [];
  } catch {
    return [];
  }
}
/** O registro cru, sem passar pelas conversões de leitura: volta exatamente como estava. */
const lerCru = (chave: string): { id: string }[] => JSON.parse(localStorage.getItem(chave) ?? '[]');

function excluir({ tipo, id, nome }: Alvo, cmd: Comando): Resultado {
  const { chave, ler } = LISTAS[tipo as TipoLixeira];
  const lista = lerCru(chave);
  const indice = lista.findIndex((r) => r?.id === id);
  const copia: NaLixeira = { pedido: cmd.id, tipo: tipo as TipoLixeira, nome, quando: new Date().toLocaleString('pt-BR'), indice, registro: lista[indice] };
  try {
    localStorage.setItem(PONTE_LIXEIRA_KEY, JSON.stringify([copia, ...lerLixeira()].slice(0, 20)));
    localStorage.setItem(chave, JSON.stringify(lista.filter((_, i) => i !== indice)));
  } catch {
    return falha('sem espaço para guardar a cópia, então não excluí');
  }
  return conferir(!ler().some((r) => r.id === id), `excluído, com cópia guardada: ${copia.nome}`);
}

function desfazerExclusao(cmd: Comando): Resultado {
  const copia = lerLixeira().find((x) => x.pedido === cmd.pedido);
  if (!copia) return falha('não há cópia desse excluído');
  const { chave } = LISTAS[copia.tipo];
  const lista = lerCru(chave);
  if (!lista.some((r) => r?.id === copia.registro.id)) {
    lista.splice(Math.min(copia.indice, lista.length), 0, copia.registro);
    localStorage.setItem(chave, JSON.stringify(lista));
  }
  localStorage.setItem(PONTE_LIXEIRA_KEY, JSON.stringify(lerLixeira().filter((x) => x.pedido !== cmd.pedido)));
  return conferir(lerCru(chave).some((r) => r?.id === copia.registro.id), `voltou: ${copia.nome}`);
}

/* ---------- Porta de entrada ---------- */

function lembreteNovo(cmd: Comando): Resultado {
  if (!dataHoraValida(cmd.quando)) return falha('data ou hora inválida');
  const id = `ponte-${cmd.id}`;
  if (listarRapidos().some((x) => x.id === id)) return { ok: true, msg: 'esse lembrete já estava criado' };
  const r = criarRapido(String(cmd.texto ?? ''), cmd.quando, id);
  if (!r.ok) return falha(r.erro);
  return conferir(listarRapidos().some((x) => x.id === id), `lembrete criado para ${formatarLembrete(cmd.quando)}: ${r.item.texto}`);
}

function ultimaPesquisa(cmd: Comando): Resultado {
  if (!dataValida(cmd.data)) return falha('data inválida');
  salvarUltimaBusca(cmd.data);
  return conferir(lerUltimaBusca() === cmd.data, `data da última pesquisa: ${cmd.data}`);
}

const SEM_ALVO: Record<string, (cmd: Comando) => Resultado> = {
  lembrete_novo: lembreteNovo, previsao_nova: novaPrevisao, ultima_pesquisa: ultimaPesquisa, nota_nova: novaNota, desfazer_exclusao: desfazerExclusao,
};
/** Pedido → em que tipos vale e o que faz. */
const COM_ALVO: Record<string, [tipos: string, fazer: (alvo: Alvo, cmd: Comando) => Resultado]> = {
  contatado: ['pof', (a, c) => marcarContatado(a, c.valor)],
  lembrete: ['pofr', (a, c) => mudarLembrete(a, c.quando, c.obs)],
  nota: ['p', mudarNotaPrevisao],
  agendado: ['p', mudarNotaPrevisao],
  contato: ['po', mudarContato],
  prevista: ['p', (a, c) => mudarPrevista(a, c.data)],
  aprovacao: ['o', mudarAprovacao],
  cor: ['of', (a, c) => mudarCor(a, c.valor)],
  nota_texto: ['nd', mudarNota],
  linha: ['t', mudarTabela],
  linha_nova: ['t', mudarTabela],
  excluir: ['pofn', excluir],
};

/** Aplica UM pedido. Nunca lança: o chat recebe o que aconteceu. */
export function aplicarComando(cmd: Comando): Resultado {
  try {
    if (Object.hasOwn(SEM_ALVO, cmd.op)) return SEM_ALVO[cmd.op](cmd);
    if (!Object.hasOwn(COM_ALVO, cmd.op)) return falha(`pedido desconhecido "${cmd.op}"`);
    const [tipos, fazer] = COM_ALVO[cmd.op];
    const alvo = acharAlvo(cmd.alvo);
    if (!alvo) return falha(`não achei "${cmd.alvo}" (foi apagado?)`);
    if (!tipos.includes(alvo.tipo)) return falha('esse pedido não vale para esse tipo de registro');
    return fazer(alvo, cmd);
  } catch (e) {
    return falha(`não consegui aplicar: ${e instanceof Error ? e.message : e}`);
  }
}
