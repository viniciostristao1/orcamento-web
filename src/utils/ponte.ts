/**
 * Ponte com o chat do Claude (v0.264.0): manda uma foto da Lista de Previsões, dos históricos e dos lembretes para a caixa
 * do dono na VPS e aplica aqui os pedidos que ele fez no chat. É a ÚNICA parte do app que usa a internet e nasce DESLIGADA:
 * só funciona depois que ele cola o código de conexão (`endereço|chave`) em Configurações. O endereço e a chave nunca vão
 * para o código (repo público) nem para o backup. Manual: `ponte/LEIA-ME.md`.
 */
import { atualizarChamadoFlyer, atualizarLembreteFlyer, listarFlyerHistorico } from '../tire/utils/historicoFlyer';
import {
  REVISOES_HISTORICO_KEY,
  atualizarChamadoRevisao,
  atualizarContatoRevisao,
  atualizarLembreteRevisao,
  atualizarNotaRevisao,
  listarHistoricoRevisoes,
} from '../revisoes/utils/historicoRevisoes';
import { parseDataPtBr } from '../revisoes/utils/parseRevisoes';
import {
  atualizarChamadoHistorico,
  atualizarLembreteHistorico,
  listarHistorico,
  processQuoteDoRegistro,
  type OrcamentoSalvo,
} from './historico';
import { LEMBRETES_EVENTO, avisarLembretesMudaram, formatarLembrete } from './lembretes';
import { RAPIDOS_KEY, atualizarRapido, atualizarTextoRapido, criarRapido, listarRapidos, removerRapido } from './lembretesRapidos';
import { temTelefoneValido } from './telefone';
import { VERSAO } from './versao';

/** Conexão deste navegador (fora do backup de propósito: a chave é segredo). */
export const PONTE_KEY = 'ponte_conexao_v1';
/** Pedidos já aplicados (id → resposta): pedido repetido não é feito duas vezes. */
export const PONTE_APLICADOS_KEY = 'ponte_aplicados_v1';
export const PONTE_EVENTO = 'ponte:estado';
const CHAVES_DA_FOTO = ['orcamentos_historico_v1', 'flyer_historico_v1', REVISOES_HISTORICO_KEY, RAPIDOS_KEY];
const INTERVALO_MS = 60_000;

interface Conexao {
  url: string;
  chave: string;
  /** Muda a cada "Conectar": o servidor só aceita o último navegador conectado (dois misturariam os clientes). */
  aparelho: string;
}
export interface Resultado { ok: boolean; msg: string }
export interface Comando { id: string; op: string; alvo?: string; [campo: string]: unknown }
export interface EstadoPonte { ligada: boolean; ultima: number | null; erro: string }

/* ---------- Foto dos dados ---------- */

type Tipo = 'p' | 'o' | 'f' | 'r';

/** Referência curta e estável de um registro, com o tipo na frente: p = previsão, o = orçamento, f = flyer, r = rápido. */
export function refDe(tipo: Tipo, id: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 0x01000193) >>> 0;
  return `${tipo}-${h.toString(36).padStart(7, '0')}`;
}

/** Itens com valor: o documento editado manda; sem ele, a mesma conta da janela "Ver itens". */
function itensDoOrcamento(r: OrcamentoSalvo): { d: string; v: number; fora?: true }[] {
  const fora = new Set(r.naoRealizados ?? []);
  const itens = r.previa
    ? r.previa.itens.filter((i) => !i.excluido).map((i) => ({ id: i.id, d: i.descricao, v: i.valor }))
    : processQuoteDoRegistro(r).items.map((i) => ({ id: i.id, d: i.description, v: i.value }));
  return itens.map((i) => ({ d: i.d, v: i.v, ...(fora.has(i.id) ? { fora: true as const } : {}) }));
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
    previsoes: semQuebrar(listarHistoricoRevisoes(), (r) => ({
      ref: refDe('p', r.id), nome: r.nome, telefone: r.telefone, veiculo: r.veiculo, chassi: r.chassi,
      prevista: r.dataPrevista, km: r.kmAlvo, contatado: !!r.chamado, contatadoEm: r.chamadoEm, mensagemEm: r.mensagemEm,
      lembrete: r.lembreteEm ?? null, obs: r.observacao, nota: r.nota,
    })),
    orcamentos: semQuebrar(listarHistorico(), (r) => ({
      ref: refDe('o', r.id), numero: r.numeroOrcamento, data: r.atualizadoEm ?? r.criadoEm, nome: r.nome, telefone: r.telefone,
      placa: r.placa, chassi: r.chassi, total: r.totalGeral, comDesconto: r.valorLiquidoFinal, desconto: r.desconto,
      revisao: r.previa?.revisaoAprovada ?? r.revAprovadaInput, itens: itensDoOrcamento(r), aprovacao: r.aprovacao, cor: r.cor,
      contatado: !!r.chamado, lembrete: r.lembreteEm ?? null, obs: r.observacao,
    })),
    flyers: semQuebrar(listarFlyerHistorico(), (r) => ({
      ref: refDe('f', r.id), data: r.criadoEm, nome: r.contato, telefone: r.telefone, medida: r.medida,
      tabela: (r.inputText ?? '').slice(0, 1500), cor: r.cor, contatado: !!r.chamado, lembrete: r.lembreteEm ?? null, obs: r.observacao,
    })),
    rapidos: semQuebrar(listarRapidos(), (r) => ({ ref: refDe('r', r.id), nome: r.texto, lembrete: r.quando })),
  };
}

/* ---------- Pedidos do chat ---------- */

const DATA_HORA = /^(\d{4})-(\d{2})-(\d{2})T([01]\d|2[0-3]):[0-5]\d$/;
const dataHoraValida = (s: unknown): s is string => {
  const m = typeof s === 'string' ? DATA_HORA.exec(s) : null;
  return !!m && parseDataPtBr(`${m[3]}/${m[2]}/${m[1]}`) !== null;
};
const falha = (msg: string): Resultado => ({ ok: false, msg });
const LINHA_AGENDADO = /^Agendado(?: para [\d/]+)?(?:\n|$)/;

interface Alvo { tipo: Tipo; id: string; nome: string }

function acharAlvo(ref: unknown): Alvo | null {
  const tipo = String(ref ?? '')[0] as Tipo;
  const candidatos: { id: string; nome?: string }[] =
    tipo === 'p' ? listarHistoricoRevisoes().map((r) => ({ id: r.id, nome: r.nome || r.chassi }))
    : tipo === 'o' ? listarHistorico().map((r) => ({ id: r.id, nome: r.nome || r.placa || r.numeroOrcamento }))
    : tipo === 'f' ? listarFlyerHistorico().map((r) => ({ id: r.id, nome: r.contato || r.medida }))
    : tipo === 'r' ? listarRapidos().map((r) => ({ id: r.id, nome: r.texto }))
    : [];
  const achados = candidatos.filter((c) => refDe(tipo, c.id) === ref);
  return achados.length === 1 ? { tipo, id: achados[0].id, nome: achados[0].nome || '(sem nome)' } : null;
}

/** Relê do navegador: ele pode recusar a gravação (memória cheia), e aí não se pode dizer "feito". */
const conferir = (certo: boolean, msg: string): Resultado =>
  certo ? { ok: true, msg } : falha('o navegador não gravou (memória cheia?)');

function marcarContatado({ tipo, id, nome }: Alvo, valor: unknown): Resultado {
  if (typeof valor !== 'boolean') return falha('falta dizer se é para marcar ou tirar');
  if (tipo === 'p') atualizarChamadoRevisao(id, valor);
  else if (tipo === 'o') atualizarChamadoHistorico(id, valor);
  else if (tipo === 'f') atualizarChamadoFlyer(id, valor);
  else return falha('lembrete avulso não tem "contatado"');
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

/** Só para a Lista de Previsões: nota, agendado (1ª linha da nota) e contato. */
function mudarPrevisao({ id, nome }: Alvo, cmd: Comando): Resultado {
  const ler = () => listarHistoricoRevisoes().find((r) => r.id === id);
  if (cmd.op === 'contato') {
    const novoNome = typeof cmd.nome === 'string' && cmd.nome.trim() ? cmd.nome.trim().toUpperCase() : ler()?.nome ?? '';
    const telefone = typeof cmd.telefone === 'string' && cmd.telefone.trim() ? cmd.telefone.trim() : ler()?.telefone ?? '';
    if (cmd.telefone && !temTelefoneValido(telefone)) return falha('telefone inválido: precisa do DDD');
    atualizarContatoRevisao(id, novoNome, telefone);
    return conferir(ler()?.nome === novoNome && ler()?.telefone === telefone, `contato salvo: ${novoNome} ${telefone}`);
  }
  let nota: string;
  if (cmd.op === 'nota') {
    if (typeof cmd.texto !== 'string') return falha('falta o texto da nota');
    nota = cmd.texto;
  } else {
    const data = cmd.data;
    if (data !== null && data !== '' && (typeof data !== 'string' || !parseDataPtBr(data))) return falha('data inválida');
    const resto = (ler()?.nota ?? '').replace(LINHA_AGENDADO, '');
    nota = data === null ? resto : `Agendado${data ? ` para ${data}` : ''}${resto ? `\n${resto}` : ''}`;
  }
  nota = nota.slice(0, 500);
  atualizarNotaRevisao(id, nota);
  return conferir((ler()?.nota ?? '') === nota, `${nome}: ${cmd.op === 'nota' ? 'nota salva' : cmd.data === null ? 'não está mais como agendado' : nota.split('\n')[0].toLowerCase()}`);
}

/** Aplica UM pedido. Nunca lança: o chat recebe o que aconteceu. */
export function aplicarComando(cmd: Comando): Resultado {
  try {
    if (cmd.op === 'lembrete_novo') {
      if (!dataHoraValida(cmd.quando)) return falha('data ou hora inválida');
      const id = `ponte-${cmd.id}`;
      const jaTem = listarRapidos().some((x) => x.id === id);
      if (jaTem) return { ok: true, msg: 'esse lembrete já estava criado' };
      const r = criarRapido(String(cmd.texto ?? ''), cmd.quando, id);
      if (!r.ok) return falha(r.erro);
      return conferir(listarRapidos().some((x) => x.id === id), `lembrete criado para ${formatarLembrete(cmd.quando)}: ${r.item.texto}`);
    }
    if (!['contatado', 'lembrete', 'nota', 'agendado', 'contato'].includes(cmd.op)) return falha(`pedido desconhecido "${cmd.op}"`);
    const alvo = acharAlvo(cmd.alvo);
    if (!alvo) return falha(`não achei "${cmd.alvo}" (foi apagado?)`);
    if (cmd.op === 'contatado') return marcarContatado(alvo, cmd.valor);
    if (cmd.op === 'lembrete') return mudarLembrete(alvo, cmd.quando, cmd.obs);
    if (alvo.tipo !== 'p') return falha('isto só vale para a Lista de Previsões');
    return mudarPrevisao(alvo, cmd);
  } catch (e) {
    return falha(`não consegui aplicar: ${e instanceof Error ? e.message : e}`);
  }
}

function lerAplicados(): Record<string, Resultado> {
  try {
    const o = JSON.parse(localStorage.getItem(PONTE_APLICADOS_KEY) ?? '{}');
    return o && typeof o === 'object' ? o : {};
  } catch {
    return {};
  }
}

function aplicarTodos(cmds: Comando[]): (Resultado & { id: string })[] {
  const saida = cmds.map((cmd) => {
    const feitos = lerAplicados();
    const r = feitos[cmd.id] ?? aplicarComando(cmd);
    const ultimos = Object.entries({ ...feitos, [cmd.id]: r }).slice(-200);
    try {
      localStorage.setItem(PONTE_APLICADOS_KEY, JSON.stringify(Object.fromEntries(ultimos)));
    } catch {
      /* memória cheia: os pedidos são seguros de repetir */
    }
    return { id: cmd.id, ...r };
  });
  if (cmds.length > 0) avisarLembretesMudaram(); // lista, sino e faixa do alto se redesenham
  return saida;
}

/* ---------- Conversa com o servidor ---------- */

function lerConexao(): Conexao | null {
  try {
    const c = JSON.parse(localStorage.getItem(PONTE_KEY) ?? 'null');
    return c?.url && c?.chave && c?.aparelho ? c : null;
  } catch {
    return null;
  }
}

let ultima: number | null = null;
let erro = '';
let fotoEnviada: string | null = null;

export const estadoPonte = (): EstadoPonte => ({ ligada: lerConexao() !== null, ultima, erro });

const mudouEstado = (novoErro: string): void => {
  erro = novoErro;
  window.dispatchEvent(new Event(PONTE_EVENTO));
};

async function pedir(c: Conexao, rota: string, corpo?: unknown): Promise<unknown> {
  let r: Response;
  try {
    r = await fetch(c.url + rota, {
      method: corpo === undefined ? 'GET' : 'POST',
      headers: { Authorization: `Bearer ${c.chave}`, 'X-Aparelho': c.aparelho, 'X-App-Versao': VERSAO, 'Content-Type': 'application/json' },
      body: corpo === undefined ? undefined : JSON.stringify(corpo),
      signal: AbortSignal.timeout(20_000),
    });
  } catch {
    throw new Error('Sem resposta do servidor. Confira a internet (a rede da empresa também pode bloquear).');
  }
  if (r.status === 401) throw new Error('Código recusado. Peça um código novo no chat.');
  if (r.status === 409) throw new Error('Outro navegador assumiu a ponte. Para usar aqui, desconecte e cole o código de novo.');
  if (!r.ok) throw new Error(`O servidor respondeu com erro ${r.status}.`);
  return r.json();
}

/** O que está gravado agora, sem interpretar: igual ao da última foto = nada a enviar. */
const retratoCru = (): string => CHAVES_DA_FOTO.map((k) => localStorage.getItem(k) ?? '').join('\u0000');

async function trocar(): Promise<void> {
  const c = lerConexao();
  if (!c) return;
  try {
    const { cmds } = (await pedir(c, '/pendentes')) as { cmds: Comando[] };
    if (cmds.length > 0) await pedir(c, '/feito', { resultados: aplicarTodos(cmds) });
    const cru = retratoCru();
    if (cru !== fotoEnviada) {
      await pedir(c, '/extrato', montarFoto());
      fotoEnviada = cru;
    }
    ultima = Date.now();
    mudouEstado('');
  } catch (e) {
    mudouEstado(e instanceof Error ? e.message : String(e));
  }
}

let emCurso: Promise<void> | null = null;

/** Uma troca por vez, também entre abas abertas do mesmo navegador (a trava solta sozinha se a aba fechar). */
export function sincronizar(): Promise<void> {
  emCurso ??= (async () => {
    try {
      if (navigator.locks) await navigator.locks.request('ponte-claude', trocar);
      else await trocar();
    } finally {
      emCurso = null;
    }
  })();
  return emCurso;
}

export async function conectarPonte(codigo: string): Promise<Resultado> {
  const m = /^(https:\/\/[^\s|]+|http:\/\/127\.0\.0\.1:\d+)\|([\w-]{20,})$/.exec(codigo.trim());
  if (!m) return falha('Código incompleto. Copie de novo, inteiro, a partir de "https".');
  const c: Conexao = { url: m[1].replace(/\/+$/, ''), chave: m[2], aparelho: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}` };
  try {
    await pedir(c, '/conectar', {});
    localStorage.setItem(PONTE_KEY, JSON.stringify(c));
  } catch (e) {
    return falha(e instanceof Error ? e.message : String(e));
  }
  fotoEnviada = null;
  await sincronizar();
  return erro ? falha(erro) : { ok: true, msg: 'Conectado.' };
}

/** Desliga aqui e apaga a cópia que está no servidor. */
export async function desconectarPonte(): Promise<Resultado> {
  const c = lerConexao();
  localStorage.removeItem(PONTE_KEY);
  ultima = null;
  fotoEnviada = null;
  let r: Resultado = { ok: true, msg: 'Desconectado. A cópia do servidor foi apagada.' };
  try {
    if (c) await pedir(c, '/desligar', {});
  } catch {
    r = falha('Desconectado aqui, mas não consegui apagar a cópia do servidor. Peça no chat para apagar.');
  }
  mudouEstado('');
  return r;
}

/** Liga o vaivém enquanto o app está aberto: ao abrir, a cada minuto, ao voltar para a aba e logo depois de uma mudança. */
export function iniciarPonte(): () => void {
  let espera = 0;
  const agora = (): void => { if (lerConexao()) void sincronizar(); };
  const jaJa = (): void => { window.clearTimeout(espera); espera = window.setTimeout(agora, 3000); };
  const aoVoltar = (): void => { if (document.visibilityState === 'visible') agora(); };
  agora();
  const timer = window.setInterval(agora, INTERVALO_MS);
  window.addEventListener(LEMBRETES_EVENTO, jaJa);
  document.addEventListener('visibilitychange', aoVoltar);
  return () => {
    window.clearTimeout(espera);
    window.clearInterval(timer);
    window.removeEventListener(LEMBRETES_EVENTO, jaJa);
    document.removeEventListener('visibilitychange', aoVoltar);
  };
}
