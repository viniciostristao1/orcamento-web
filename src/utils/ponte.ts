/**
 * Ponte com o chat do Claude (v0.264.0): a conversa com a caixa do dono na VPS. É a ÚNICA parte do app que usa a internet e
 * nasce DESLIGADA: só funciona depois que ele cola o código de conexão (`endereço|chave`) em Configurações. O endereço e a
 * chave nunca vão para o código (repo público) nem para o backup. O que vai na foto e o que cada pedido faz:
 * `pontePedidos.ts`. Manual: `ponte/LEIA-ME.md`.
 */
import { LEMBRETES_EVENTO } from './lembretes';
import { CHAVES_DA_FOTO, aplicarComando, avisarTelas, falha, montarFoto, type Comando, type Resultado } from './pontePedidos';
import { VERSAO } from './versao';

/** Conexão deste navegador (fora do backup de propósito: a chave é segredo). */
export const PONTE_KEY = 'ponte_conexao_v1';
/** Pedidos já aplicados (id → resposta): pedido repetido não é feito duas vezes. */
export const PONTE_APLICADOS_KEY = 'ponte_aplicados_v1';
export const PONTE_EVENTO = 'ponte:estado';
const INTERVALO_MS = 60_000;

interface Conexao {
  url: string;
  chave: string;
  /** Muda a cada "Conectar": o servidor só aceita o último navegador conectado (dois misturariam os clientes). */
  aparelho: string;
}
export interface EstadoPonte { ligada: boolean; ultima: number | null; erro: string }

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
  if (cmds.length > 0) avisarTelas();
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
