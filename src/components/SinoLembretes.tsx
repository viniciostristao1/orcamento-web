import React, { useEffect, useRef, useState } from 'react';
import { Bell, BellRing, Check, Clock, Pencil, X } from 'lucide-react';
import {
  LEMBRETES_EVENTO,
  avisarLembretesMudaram,
  formatarLembrete,
  hojeHoraInput,
  listarTodosLembretes,
  paraInputDatetime,
  type LembreteAgendado,
} from '../utils/lembretes';
import {
  atualizarRapido,
  atualizarTextoRapido,
  criarRapido,
  removerRapido,
} from '../utils/lembretesRapidos';
import { atualizarLembreteFlyer } from '../tire/utils/historicoFlyer';
import { atualizarLembreteHistorico } from '../utils/historico';
import { atualizarLembreteRevisao } from '../revisoes/utils/historicoRevisoes';

/**
 * Sino do header (entre o cadeado e as configurações): cria lembretes rápidos
 * (texto + data/hora) e lista TODOS os lembretes — rápidos + históricos de
 * orçamentos, flyer e revisões — cada um com reprogramar/editar/excluir.
 * O selo mostra quantos estão vencidos.
 */
interface SinoAberturaExterna {
  vez: number;
  /** Chave `origem:id` para destacar (e rolar até). */
  chave: string;
  /** `ver` só abre e destaca; `reprogramar` abre ainda o editor de data/hora. */
  modo: 'ver' | 'reprogramar';
}

const SinoLembretes: React.FC<{ aberturaExterna?: SinoAberturaExterna | null }> = ({ aberturaExterna = null }) => {
  const [aberto, setAberto] = useState(false);
  const [texto, setTexto] = useState('');
  const [quando, setQuando] = useState('');
  const [erro, setErro] = useState('');
  const [itens, setItens] = useState<LembreteAgendado[]>(() => listarTodosLembretes());
  /** Chave `origem:id` do lembrete com o editor de reprogramação aberto. */
  const [reprogramando, setReprogramando] = useState<string | null>(null);
  const [novoQuando, setNovoQuando] = useState('');
  /** Chave `origem:id` do lembrete com o editor de texto aberto. */
  const [editandoTexto, setEditandoTexto] = useState<string | null>(null);
  const [novoTexto, setNovoTexto] = useState('');
  /** Original em edição (para salvar no blur só quando mudou; evita duplo save). */
  const editOrigem = useRef<{ chave: string; original: string; item: LembreteAgendado } | null>(null);
  /** Chave `origem:id` destacada em âmbar (pedido externo das caixinhas). */
  const [destaque, setDestaque] = useState<string | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  const recarregar = () => setItens(listarTodosLembretes());

  // Abertura externa (caixinhas do popup): rápido abre o sino no item;
  // relógio abre direto a reprogramação — sem concluir nada.
  const aberturaVez = aberturaExterna?.vez ?? 0;
  useEffect(() => {
    if (!aberturaExterna || aberturaVez <= 0) return;
    recarregar();
    setQuando((q) => q || hojeHoraInput());
    setAberto(true);
    const chave = aberturaExterna.chave;
    setDestaque(chave);
    if (aberturaExterna.modo === 'reprogramar') {
      const achado = listarTodosLembretes().find((i) => `${i.origem}:${i.id}` === chave);
      if (achado) {
        setReprogramando(chave);
        setNovoQuando(paraInputDatetime(achado.quando));
      }
    }
    const t = window.setTimeout(() => {
      const alvo = Array.from(ref.current?.querySelectorAll('[data-sino-id]') ?? []).find(
        (el) => el.getAttribute('data-sino-id') === chave,
      );
      alvo?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }, 80);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aberturaVez]);

  // Fechar (por qualquer caminho) limpa o que estava sendo escrito.
  // Com edição de texto pendente e alterada, salva antes (não perde o digitado).
  const fechar = () => {
    if (editOrigem.current) {
      finalizarEdicao(editOrigem.current.item, novoTexto, true);
    }
    setTexto('');
    setQuando('');
    setErro('');
    setReprogramando(null);
    setNovoQuando('');
    setEditandoTexto(null);
    setNovoTexto('');
    editOrigem.current = null;
    setDestaque(null);
    setAberto(false);
  };

  useEffect(() => {
    recarregar();
    const timer = window.setInterval(recarregar, 30000);
    window.addEventListener(LEMBRETES_EVENTO, recarregar);
    window.addEventListener('storage', recarregar);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener(LEMBRETES_EVENTO, recarregar);
      window.removeEventListener('storage', recarregar);
    };
  }, []);

  useEffect(() => {
    if (!aberto) return;
    const aoClicarFora = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) fechar();
    };
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === 'Escape') fechar();
    };
    document.addEventListener('mousedown', aoClicarFora);
    document.addEventListener('keydown', aoTeclar);
    return () => {
      document.removeEventListener('mousedown', aoClicarFora);
      document.removeEventListener('keydown', aoTeclar);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aberto]);

  const salvar = () => {
    const r = criarRapido(texto, quando);
    if (!r.ok) {
      setErro(r.erro);
      return;
    }
    setTexto('');
    setQuando('');
    setErro('');
    recarregar();
    avisarLembretesMudaram();
  };

  const excluir = (item: LembreteAgendado) => {
    if (item.origem === 'rapido') removerRapido(item.id);
    else if (item.origem === 'flyer') atualizarLembreteFlyer(item.id, null);
    else if (item.origem === 'revisao') atualizarLembreteRevisao(item.id, null);
    else atualizarLembreteHistorico(item.id, null);
    recarregar();
    avisarLembretesMudaram();
  };

  /** Abre/fecha o editor de data/hora do lembrete (o clique no piscante continua
   *  concluindo; a reprogramação mora aqui, na lista). */
  const abrirReprogramacao = (item: LembreteAgendado) => {
    const chave = `${item.origem}:${item.id}`;
    if (reprogramando === chave) {
      setReprogramando(null);
      return;
    }
    setReprogramando(chave);
    setNovoQuando(paraInputDatetime(item.quando));
  };

  /** Reprograma: grava a nova data/hora (rápido/flyer/orçamento/revisão) sem concluir. */
  const reprogramar = (item: LembreteAgendado) => {
    if (!novoQuando) return;
    if (item.origem === 'rapido') atualizarRapido(item.id, novoQuando);
    else if (item.origem === 'flyer') atualizarLembreteFlyer(item.id, novoQuando);
    else if (item.origem === 'revisao') atualizarLembreteRevisao(item.id, novoQuando);
    else atualizarLembreteHistorico(item.id, novoQuando);
    setReprogramando(null);
    recarregar();
    avisarLembretesMudaram();
  };

  /** Texto editável do item (rápido: o texto; históricos: a observação). */
  const textoEditavel = (item: LembreteAgendado): string =>
    item.origem === 'rapido' ? item.rotulo : (item.obs ?? '');

  /** Abre/fecha a edição direta no texto (o lápis alterna; o clique no texto abre). */
  const abrirEdicao = (item: LembreteAgendado) => {
    const chave = `${item.origem}:${item.id}`;
    if (editandoTexto === chave) {
      finalizarEdicao(item, novoTexto, false);
      return;
    }
    const original = textoEditavel(item);
    editOrigem.current = { chave, original, item };
    setEditandoTexto(chave);
    setNovoTexto(original);
  };

  /** Grava o texto editado sem mexer na data/hora. Vazio não salva. */
  const persistirTexto = (item: LembreteAgendado, texto: string) => {
    if (!texto.trim()) return;
    if (item.origem === 'rapido') atualizarTextoRapido(item.id, texto);
    else if (item.origem === 'flyer') atualizarLembreteFlyer(item.id, item.quando, texto);
    else if (item.origem === 'revisao') atualizarLembreteRevisao(item.id, item.quando, texto);
    else atualizarLembreteHistorico(item.id, item.quando, texto);
    recarregar();
    avisarLembretesMudaram();
  };

  /**
   * Encerra a edição direta: com `salvar` e texto alterado, grava; sem alteração
   * (ou cancelada), só fecha. O `editOrigem` nulo trava o duplo disparo
   * (Enter + blur, blur + fechar pelo clique fora).
   */
  const finalizarEdicao = (item: LembreteAgendado, texto: string, salvar: boolean) => {
    const pendente = editOrigem.current;
    if (!pendente) return;
    editOrigem.current = null;
    setEditandoTexto(null);
    if (salvar && texto.trim() && texto !== pendente.original) {
      persistirTexto(item, texto);
    }
  };

  const nomeOrigem =
    (o: LembreteAgendado['origem']): string =>
      o === 'rapido' ? 'Rápido' : o === 'flyer' ? 'Flyer' : o === 'revisao' ? 'Revisão' : 'Orçamento';

  // O selo conta só vencidos (atrasados ou na tela) — não todos os agendados.
  const nVencidos = itens.filter((i) => i.vencido).length;

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => {
          if (aberto) fechar();
          else {
            recarregar();
            // Data de hoje já preenchida (só ajustar a hora ou trocar o dia).
            setQuando((q) => q || hojeHoraInput());
            setAberto(true);
          }
        }}
        aria-label="Lembretes"
        title="Lembretes (rápidos + históricos)"
        data-botao-escuro
        className={`relative flex items-center justify-center p-3 rounded-xl transition-all border cursor-pointer active:scale-95 ${
          aberto
            ? 'bg-blue-600 text-white border-blue-500'
            : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
        }`}
      >
        <Bell size={18} />
        {nVencidos > 0 && (
          <span className="absolute -top-1.5 -right-1.5 min-w-5 h-5 px-1 rounded-full bg-amber-500 text-black text-[10px] font-black flex items-center justify-center">
            {nVencidos > 99 ? '99' : nVencidos}
          </span>
        )}
      </button>

      {aberto && (
        <div className="absolute right-0 top-full mt-3 w-[32rem] max-w-[90vw] max-h-[70vh] overflow-y-auto bg-slate-950 border border-slate-800 rounded-2xl shadow-2xl p-3 z-[120]">
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 px-3 pt-2 pb-2">
            Lembrete rápido
          </p>
          <div className="space-y-2 px-3">
            <input
              type="text"
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              placeholder="O que lembrar?"
              aria-label="Texto do lembrete"
              maxLength={120}
              className="w-full campo-tema border border-slate-800 rounded-xl px-3 py-2 text-sm font-bold text-white focus:border-blue-500 outline-none"
            />
            <input
              type="datetime-local"
              value={quando}
              onChange={(e) => setQuando(e.target.value)}
              aria-label="Data e hora do lembrete rápido"
              className="w-full campo-tema border border-slate-800 rounded-xl px-3 py-2.5 text-lg font-bold text-white focus:border-blue-500 outline-none [color-scheme:dark]"
            />
            {erro && <p className="text-xs font-bold text-red-400">{erro}</p>}
            <button
              type="button"
              onClick={salvar}
              aria-label="Salvar lembrete"
              title="Salvar lembrete"
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl transition-all active:scale-95 cursor-pointer text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2"
            >
              <BellRing size={14} />
              Salvar lembrete
            </button>
          </div>

          <div className="h-px bg-slate-800 my-3"></div>

          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 px-3 pb-2">
            Todos os lembretes ({itens.length})
          </p>
          {itens.length === 0 ? (
            <p className="text-xs font-bold text-slate-500 px-3 pb-2">Nenhum lembrete.</p>
          ) : (
            <div className="space-y-1.5 px-1">
              {itens.map((item) => {
                const chave = `${item.origem}:${item.id}`;
                const editando = reprogramando === chave;
                const editandoTxt = editandoTexto === chave;
                const destacado = destaque === chave;
                return (
                  <div
                    key={chave}
                    data-sino-id={chave}
                    data-destaque={destacado ? '1' : undefined}
                    className={`rounded-xl border transition-colors ${
                      destacado || editandoTxt
                        ? 'bg-amber-500/10 border-amber-400 ring-2 ring-amber-400/60'
                        : item.vencido
                          ? 'bg-amber-500/10 border-amber-500/40'
                          : 'bg-slate-900 border-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-2 px-2.5 py-2">
                      <span className="text-[9px] font-black uppercase tracking-widest text-slate-500 shrink-0 w-16">
                        {nomeOrigem(item.origem)}
                      </span>
                      <span className="min-w-0 flex-1">
                        {editandoTxt ? (
                          <input
                            type="text"
                            value={novoTexto}
                            onChange={(e) => setNovoTexto(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') finalizarEdicao(item, novoTexto, true);
                              else if (e.key === 'Escape') {
                                e.stopPropagation();
                                finalizarEdicao(item, novoTexto, false);
                              }
                            }}
                            onBlur={() => finalizarEdicao(item, novoTexto, true)}
                            ref={(el) => {
                              if (el) {
                                el.focus();
                                const fim = el.value.length;
                                el.setSelectionRange(fim, fim);
                              }
                            }}
                            placeholder={item.origem === 'rapido' ? 'Texto do lembrete' : 'Observação do lembrete'}
                            aria-label="Editar texto do lembrete"
                            maxLength={120}
                            className="block w-full campo-tema border border-amber-500/60 rounded-lg px-2 py-0.5 text-sm font-bold text-slate-100 focus:border-amber-400 outline-none"
                          />
                        ) : (
                          <span
                            onClick={() => abrirEdicao(item)}
                            className="block text-sm font-bold text-slate-100 break-words line-clamp-2 cursor-text"
                            title={item.rotulo}
                          >
                            {item.rotulo}
                          </span>
                        )}
                        <span className={`block text-[11px] font-bold ${item.vencido ? 'text-amber-300' : 'text-slate-500'}`}>
                          {formatarLembrete(item.quando) ?? item.quando}
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() => abrirReprogramacao(item)}
                        aria-label={`Reprogramar lembrete ${item.rotulo}`}
                        title="Reprogramar lembrete (data e hora)"
                        aria-pressed={editando}
                        className={`p-1.5 transition-colors cursor-pointer shrink-0 ${
                          editando ? 'text-amber-400' : 'text-slate-500 hover:text-amber-400'
                        }`}
                      >
                        <Clock size={14} />
                      </button>
                      {editandoTxt ? (
                        <button
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => finalizarEdicao(item, novoTexto, true)}
                          aria-label="Confirmar edição"
                          title="Confirmar edição"
                          className="p-1.5 bg-green-600 hover:bg-green-500 text-white rounded-lg transition-all cursor-pointer active:scale-95 shrink-0"
                        >
                          <Check size={14} strokeWidth={3} />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => abrirEdicao(item)}
                          aria-label={`Editar texto do lembrete ${item.rotulo}`}
                          title={item.origem === 'rapido' ? 'Editar o texto' : 'Editar a observação'}
                          className="p-1.5 transition-colors cursor-pointer shrink-0 text-slate-500 hover:text-amber-400"
                        >
                          <Pencil size={14} />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => excluir(item)}
                        aria-label={`Excluir lembrete ${item.rotulo}`}
                        title="Excluir lembrete"
                        className="p-1.5 text-slate-600 hover:text-red-400 transition-colors cursor-pointer shrink-0"
                      >
                        <X size={14} />
                      </button>
                    </div>

                    {editando && (
                      <div className="flex flex-wrap items-center gap-2 px-2.5 pb-2.5">
                        <Clock size={14} className="text-amber-400 shrink-0" />
                        <input
                          autoFocus
                          type="datetime-local"
                          value={novoQuando}
                          onChange={(e) => setNovoQuando(e.target.value)}
                          aria-label="Nova data e hora do lembrete"
                          className="campo-tema border border-slate-800 rounded-lg px-3 py-2 text-base font-bold text-slate-200 focus:border-amber-500 outline-none [color-scheme:dark]"
                        />
                        <button
                          type="button"
                          onClick={() => reprogramar(item)}
                          disabled={!novoQuando}
                          aria-label="Confirmar reprogramação"
                          title="Confirmar reprogramação"
                          className="p-2 bg-green-600 hover:bg-green-500 disabled:opacity-40 text-white rounded-lg transition-all cursor-pointer active:scale-95"
                        >
                          <Check size={14} strokeWidth={3} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setReprogramando(null)}
                          aria-label="Cancelar reprogramação"
                          title="Cancelar"
                          className="p-2 text-slate-500 hover:text-slate-200 rounded-lg transition-colors cursor-pointer"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    )}

                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SinoLembretes;
