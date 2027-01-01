import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, CheckCircle2, Database, FileSpreadsheet, FolderOpen, List, Minus, Trash2, Upload, X, XCircle } from 'lucide-react';
import {
  type AbaHistorico,
  type OrcamentoSalvo,
  atualizarAprovacaoHistorico,
  atualizarChamadoHistorico,
  atualizarChassiHistorico,
  atualizarNomeHistorico,
  atualizarCorHistorico,
  atualizarLembreteHistorico,
  atualizarNaoRealizadosHistorico,
  baixarBackup,
  destacarTermo,
  filtrarHistorico,
  filtrarPorAba,
  importarBackup,
  limparHistorico,
  listarHistorico,
  processQuoteDoRegistro,
  removerDoHistorico,
  retratoDoResumo,
  temNaoRealizados,
  temParcial,
} from '../utils/historico';
import { MUDOU_POR_FORA_EVENTO } from '../utils/pontePedidos';
import { dataDoRegistro, formatarLembrete } from '../utils/lembretes';
import { filtrarPorCor, type CorCliente, type FiltroCor } from '../utils/corCliente';
import { MarcadorCor, SeloCor, classeBordaCor } from './CorCliente';
import { ESTILO_APROVACAO } from './QuoteTable';
import { BotaoRelogio, EditorLembrete } from './LembreteRelogio';
import { formatCurrency, recalcularComSelecao, resumoAprovacao } from '../utils/quoteLogic';
import BotaoWhats from './BotaoWhats';
import HistoricoBase from './HistoricoBase';
import RelatorioModal from './RelatorioModal';

interface HistoryModalProps {
  aberto: boolean;
  onFechar: () => void;
  onAbrir: (rec: OrcamentoSalvo) => void;
  /** Vindo do clique no aviso: destaca o cartão e rola até ele. */
  destaqueId?: string | null;
  /** Vez do destaque (re-clique no mesmo id rola de novo). */
  destaqueVez?: number;
}

const HistoryModal: React.FC<HistoryModalProps> = ({ aberto, onFechar, onAbrir, destaqueId = null, destaqueVez = 0 }) => {
  const [lista, setLista] = useState<OrcamentoSalvo[]>([]);
  const [msg, setMsg] = useState('');
  const [buscaAberta, setBuscaAberta] = useState(false);
  const [busca, setBusca] = useState('');
  const [aba, setAba] = useState<AbaHistorico>('todos');
  const [filtroCor, setFiltroCor] = useState<FiltroCor>('todas');
  // Registro com o editor de lembrete aberto (data/hora).
  const [lembreteDe, setLembreteDe] = useState<string | null>(null);
  // Janela do relatório para Excel.
  const [relatorioAberto, setRelatorioAberto] = useState(false);
  // Registro com a janelinha de itens aberta (descrição do reparo, linha a linha).
  const [itensDe, setItensDe] = useState<OrcamentoSalvo | null>(null);
  // Registro com o editor de chassi aberto (digita e confirma sem mudar a data).
  const [chassiEditando, setChassiEditando] = useState<string | null>(null);
  const [chassiTexto, setChassiTexto] = useState('');
  // Registro com o editor de nome aberto (idem: não muda a data).
  const [nomeEditando, setNomeEditando] = useState<string | null>(null);
  const [nomeTexto, setNomeTexto] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (aberto) {
      setLista(listarHistorico());
      setMsg('');
      setBuscaAberta(false);
      setBusca('');
      setAba('todos');
      setFiltroCor('todas');
      setLembreteDe(null);
      setRelatorioAberto(false);
      setItensDe(null);
      setChassiEditando(null);
      setChassiTexto('');
      setNomeEditando(null);
      setNomeTexto('');
    }
  }, [aberto]);

  // Pedido do chat (ponte) com a janela aberta: mostra o que mudou, inclusive em "Ver itens".
  useEffect(() => {
    if (!aberto) return;
    const reler = () => {
      const atual = listarHistorico();
      setLista(atual);
      setItensDe((r) => (r ? atual.find((x) => x.id === r.id) ?? null : null));
    };
    window.addEventListener(MUDOU_POR_FORA_EVENTO, reler);
    return () => window.removeEventListener(MUDOU_POR_FORA_EVENTO, reler);
  }, [aberto]);

  // Destaque vindo do aviso: recarrega (o clique conclui e muda o salvo),
  // limpa filtros para o cartão aparecer e rola até ele em âmbar.
  useEffect(() => {
    if (!aberto || !destaqueId) return;
    setLista(listarHistorico());
    setBusca('');
    setBuscaAberta(false);
    setAba('todos');
    setFiltroCor('todas');
    const t = window.setTimeout(() => {
      document
        .querySelector(`[data-hist-id="${destaqueId}"]`)
        ?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }, 80);
    return () => window.clearTimeout(t);
  }, [aberto, destaqueId, destaqueVez]);

  // Valores do registro aberto em "Ver itens" + resumo de aprovação (o
  // orçamento é recalculado a partir dos textos salvos, como ao abrir).
  const resumoItens = useMemo(() => {
    if (!itensDe) return null;
    return resumoAprovacao(processQuoteDoRegistro(itensDe), itensDe.naoRealizados);
  }, [itensDe]);

  if (!aberto) return null;

  // As contagens das abas seguem a pesquisa e o filtro de cor (não a lista inteira).
  const porCor = filtrarPorCor(filtrarHistorico(lista, busca), filtroCor);
  const porAba = {
    todos: porCor,
    aprovados: filtrarPorAba(porCor, 'aprovados'),
    parcial: filtrarPorAba(porCor, 'parcial'),
    naoAprovados: filtrarPorAba(porCor, 'naoAprovados'),
  };
  const visiveis = porAba[aba];
  // Contagem das cores segue a pesquisa (sem o filtro de cor, para dar para comparar).
  const baseBusca = filtrarHistorico(lista, busca);
  const nVerdes = baseBusca.filter((r) => r.cor === 'verde').length;
  const nVermelhos = baseBusca.filter((r) => r.cor === 'vermelho').length;
  // O registro aberto em "Ver itens" tem seleção salva (aprovados/não aprovados)?
  const temSelecao = (itensDe?.naoRealizados?.length ?? 0) > 0;

  const handleRestaurar = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const n = await importarBackup(file);
      setLista(listarHistorico());
      setMsg(`${n} orçamento(s) restaurado(s).`);
    } catch {
      setMsg('Não consegui ler esse arquivo de backup.');
    } finally {
      e.target.value = '';
    }
  };

  const handleLimpar = () => {
    if (!window.confirm('Apagar TODO o histórico de orçamentos? (faça um backup antes, se quiser guardar)')) return;
    limparHistorico();
    setLista([]);
    setMsg('Histórico apagado.');
  };

  // Excluir um orçamento pede confirmação (vale nas duas abas: a lista é a mesma).
  const handleExcluir = (id: string) => {
    if (!window.confirm('Tem certeza que deseja excluir este orçamento?')) return;
    setLista(removerDoHistorico(id));
  };

  // Marca/desmarca a cor do cliente (salva na hora; a janelinha de itens
  // acompanha se for o registro aberto nela).
  const handleMudarCor = (id: string, cor: CorCliente | undefined) => {
    setLista(atualizarCorHistorico(id, cor));
    setItensDe((atual) => (atual && atual.id === id ? { ...atual, cor } : atual));
  };

  // Caixinha "já chamei" (segundo contato): acinzenta o cartão (salva na hora).
  const handleChamado = (id: string, chamado: boolean) => {
    setLista(atualizarChamadoHistorico(id, chamado));
    setItensDe((atual) => (atual && atual.id === id ? { ...atual, chamado } : atual));
  };

  // Agenda/limpa o lembrete do registro (salva na hora; avisa o popup global).
  // Sem observação, mantém a atual (a nota sobrevive ao concluir/limpar).
  const handleLembrete = (id: string, iso: string | null, observacao?: string) => {
    setLista(atualizarLembreteHistorico(id, iso, observacao));
    setLembreteDe(null);
  };

  // Grava o chassi do registro (adiciona ou corrige): só troca o chassi,
  // então `id`, `criadoEm` e o resto ficam intactos (não muda a data).
  const handleChassi = (id: string, valor: string) => {
    setLista(atualizarChassiHistorico(id, valor));
    setItensDe((atualRec) => {
      if (!atualRec || atualRec.id !== id) return atualRec;
      const v = valor.trim().toUpperCase().slice(0, 25);
      return { ...atualRec, chassi: v ? v : undefined };
    });
    setChassiEditando(null);
    setChassiTexto('');
  };

  // Grava o nome do cliente do registro (adiciona ou corrige), sem mudar a data.
  const handleNome = (id: string, valor: string) => {
    setLista(atualizarNomeHistorico(id, valor));
    setItensDe((atualRec) => {
      if (!atualRec || atualRec.id !== id) return atualRec;
      const v = valor.trim().replace(/\s+/g, ' ').toUpperCase().slice(0, 60);
      return { ...atualRec, nome: v ? v : undefined };
    });
    setNomeEditando(null);
    setNomeTexto('');
  };

  // V/P/X direto no cartão (sem "Abrir orçamento"): V aprova TUDO (limpa os
  // desmarcados e vai para Aprovados); P marca parcial com os itens como estão
  // (vai para Parcial); X reprova TUDO (risca todos e vai para Não Aprovados).
  // Clicar no ativo desmarca (V puro e X cheio voltam ao comum; com parcial,
  // limpa só a marca e preserva os itens). Só troca `aprovacao`/`naoRealizados`
  // (+ totais) — `id`, `criadoEm` e `dataDoc` ficam intactos (não muda a data).
  const handleVotarInline = (rec: OrcamentoSalvo, voto: 'aprovado' | 'parcial' | 'naoAprovado') => {
    const atual = rec.aprovacao;
    const len = rec.naoRealizados?.length ?? 0;
    // Tudo desmarcado (X cheio ou V degenerado): sem parcial estrita.
    const cheio = len > 0 && !temParcial(rec);
    const sincronizarItens = (patch: Partial<OrcamentoSalvo>) =>
      setItensDe((atualRec) => (atualRec && atualRec.id === rec.id ? { ...atualRec, ...patch } : atualRec));
    const resumoDoRec = () => processQuoteDoRegistro(rec);

    if (voto === 'parcial') {
      // Marca/desmarca parcial com os itens como estão (só a marca muda).
      setLista(atualizarAprovacaoHistorico(rec.id, atual === 'parcial' ? undefined : 'parcial'));
      sincronizarItens({ aprovacao: atual === 'parcial' ? undefined : 'parcial' });
      return;
    }

    if (voto === 'aprovado') {
      if (atual === 'aprovado' && !cheio) {
        // Desmarca: limpa só a marca, preserva os itens.
        setLista(atualizarAprovacaoHistorico(rec.id, undefined));
        sincronizarItens({ aprovacao: undefined });
        return;
      }
      // Aprova tudo (vale também para V+cheio degenerado): zero desmarcados.
      try {
        const summary = resumoDoRec();
        const totais = retratoDoResumo(recalcularComSelecao(summary, new Set(summary.items.map((i) => i.id))));
        atualizarAprovacaoHistorico(rec.id, 'aprovado');
        setLista(atualizarNaoRealizadosHistorico(rec.id, [], totais));
        sincronizarItens({ aprovacao: 'aprovado', naoRealizados: [] });
      } catch {
        atualizarAprovacaoHistorico(rec.id, 'aprovado');
        setLista(atualizarNaoRealizadosHistorico(rec.id, []));
        sincronizarItens({ aprovacao: 'aprovado', naoRealizados: [] });
      }
      return;
    }

    // voto === 'naoAprovado'
    if (atual === 'naoAprovado' && cheio) {
      // X cheio → desmarca tudo: volta ao comum (sem marca, sem desmarcados).
      try {
        const summary = resumoDoRec();
        const totais = retratoDoResumo(recalcularComSelecao(summary, new Set(summary.items.map((i) => i.id))));
        atualizarAprovacaoHistorico(rec.id, undefined);
        setLista(atualizarNaoRealizadosHistorico(rec.id, [], totais));
        sincronizarItens({ aprovacao: undefined, naoRealizados: [] });
      } catch {
        atualizarAprovacaoHistorico(rec.id, undefined);
        setLista(atualizarNaoRealizadosHistorico(rec.id, []));
        sincronizarItens({ aprovacao: undefined, naoRealizados: [] });
      }
      return;
    }
    if (atual === 'naoAprovado') {
      // X ativo mas não cheio: limpa só a marca, preserva os itens.
      setLista(atualizarAprovacaoHistorico(rec.id, undefined));
      sincronizarItens({ aprovacao: undefined });
      return;
    }
    // Reprova tudo: X + todos os itens desmarcados.
    try {
      const summary = resumoDoRec();
      const todosIds = summary.items.map((i) => i.id);
      const totais = retratoDoResumo(recalcularComSelecao(summary, new Set<number>()));
      atualizarAprovacaoHistorico(rec.id, 'naoAprovado');
      setLista(atualizarNaoRealizadosHistorico(rec.id, todosIds, totais));
      sincronizarItens({ aprovacao: 'naoAprovado', naoRealizados: todosIds });
    } catch {
      // Sem recalcular: marca o X preservando a lista (não muda a data).
      setLista(atualizarAprovacaoHistorico(rec.id, 'naoAprovado'));
      sincronizarItens({ aprovacao: 'naoAprovado' });
    }
  };

  // (Des)marca um item como não aprovado direto na janelinha de itens
  // (vira parcial): salva `naoRealizados` + totais, sem mudar a data.
  const handleToggleItemInline = (rec: OrcamentoSalvo, itemId: number) => {
    const atuais = new Set(rec.naoRealizados ?? []);
    if (atuais.has(itemId)) atuais.delete(itemId);
    else atuais.add(itemId);
    const novaLista = [...atuais];
    try {
      const summary = processQuoteDoRegistro(rec);
      const selecionados = new Set(summary.items.map((i) => i.id).filter((id) => !atuais.has(id)));
      const base = recalcularComSelecao(summary, selecionados);
      setLista(atualizarNaoRealizadosHistorico(rec.id, novaLista, retratoDoResumo(base)));
    } catch {
      setLista(atualizarNaoRealizadosHistorico(rec.id, novaLista));
    }
    setItensDe((atualRec) => (atualRec && atualRec.id === rec.id ? { ...atualRec, naoRealizados: novaLista } : atualRec));
  };

  return (
    <>
      <HistoricoBase
        titulo="HISTÓRICO"
        onFechar={onFechar}
        acoesExtras={
          <>
            <button
              type="button"
              onClick={() => baixarBackup()}
              disabled={lista.length === 0}
              aria-label="Backup (JSON)"
              title="Backup (JSON)"
              className="flex items-center justify-center p-2.5 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 rounded-xl transition-all border border-slate-700 cursor-pointer active:scale-95"
            >
              <Database size={18} />
            </button>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              aria-label="Restaurar backup"
              title="Restaurar backup"
              className="flex items-center justify-center p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl transition-all border border-slate-700 cursor-pointer active:scale-95"
            >
              <Upload size={18} />
            </button>
            <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={handleRestaurar} />
            <button
              type="button"
              onClick={() => setRelatorioAberto(true)}
              disabled={lista.length === 0}
              aria-label="Relatório para Excel"
              title="Relatório para Excel (aprovados e não aprovados)"
              className="flex items-center justify-center p-2.5 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 rounded-xl transition-all border border-slate-700 cursor-pointer active:scale-95"
            >
              <FileSpreadsheet size={18} />
            </button>
          </>
        }
        onLimpar={handleLimpar}
        podeLimpar={lista.length > 0}
        buscaAberta={buscaAberta}
        onAlternarBusca={() => {
          setBuscaAberta((v) => !v);
          setBusca('');
        }}
        tituloBusca="Pesquisar"
        busca={busca}
        onBusca={setBusca}
        placeholderBusca="Pesquisar por data, placa, chassi, telefone, nº, cor, item ou valor… (ex.: 24/09, ABC1D23, 9BRK, 4471, freio, >2000, 1000-3000)"
        totalVisiveis={visiveis.length}
        totalLista={lista.length}
        faixaExtras={
          <div className="flex items-center gap-2 px-6 py-3 border-b border-slate-800/60">
            {([
              { id: 'todos' as AbaHistorico, rotulo: `Todos (${porAba.todos.length})` },
              { id: 'aprovados' as AbaHistorico, rotulo: `Aprovados (${porAba.aprovados.length})` },
              { id: 'parcial' as AbaHistorico, rotulo: `Parcial (${porAba.parcial.length})` },
              { id: 'naoAprovados' as AbaHistorico, rotulo: `Não Aprovados (${porAba.naoAprovados.length})` },
            ]).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setAba(t.id)}
                className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest border transition-all cursor-pointer active:scale-95 ${
                  aba === t.id
                    ? 'bg-blue-600 text-white border-blue-500'
                    : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                }`}
              >
                {t.rotulo}
              </button>
            ))}
          </div>
        }
        filtroCor={filtroCor}
        verdes={nVerdes}
        vermelhos={nVermelhos}
        onFiltroCor={setFiltroCor}
        msg={msg || undefined}
        vazioLista="Nenhum orçamento salvo ainda."
        vazioFiltro={
          filtroCor === 'verde'
            ? 'Nenhum cliente verde.'
            : filtroCor === 'vermelho'
              ? 'Nenhum cliente vermelho.'
              : aba === 'aprovados'
                ? 'Nenhum orçamento aprovado.'
                : aba === 'parcial'
                  ? 'Nenhum orçamento parcial.'
                  : aba === 'naoAprovados'
                    ? 'Nenhum orçamento não aprovado.'
                    : 'Nenhum orçamento encontrado.'
        }
      >
          {visiveis.map((r) => {
            const descricao = r.descReparo.split('\n').filter((l) => l.trim()).join(' · ') || '(sem descrição)';
            const grifado = busca.trim() ? destacarTermo(descricao, busca) : null;
            const lembreteFmt = formatarLembrete(r.lembreteEm);
            return (
            <div
              key={r.id}
              data-hist-id={r.id}
              data-destaque={destaqueId === r.id ? '1' : undefined}
              className={`border rounded-2xl p-4 bg-slate-950/40 transition-colors ${classeBordaCor(r.cor)} ${r.aprovacao ? ESTILO_APROVACAO[r.aprovacao].listra : ''} ${
                destaqueId === r.id ? 'ring-2 ring-amber-400/70' : ''
              } ${r.chamado ? 'opacity-50 saturate-50' : ''}`}
            >
              <div className="flex items-center justify-between gap-4 mb-2">
                <span className="text-base font-black uppercase tracking-widest text-slate-500">
                  <SeloCor cor={r.cor} />
                  {dataDoRegistro(r.criadoEm)}
                  {/* v0.251: Gerar de novo com conteúdo novo = versão nova, com a data de hoje no documento. */}
                  {r.atualizadoEm && dataDoRegistro(r.atualizadoEm) !== dataDoRegistro(r.criadoEm) && (
                    <span
                      data-atualizado
                      title={`Atualizado em ${r.atualizadoEm} (é a data que o documento mostra)`}
                      className="text-amber-500/80 normal-case tracking-normal"
                    >
                      {' '}· atualizado {dataDoRegistro(r.atualizadoEm).slice(0, 5)}
                    </span>
                  )}
                  {r.manual === true && (
                    <>
                      <span className="text-slate-600"> · </span>
                      <span className="bg-violet-600 text-white text-xs rounded px-1.5 py-0.5">Manual</span>
                    </>
                  )}
                  <span className="text-slate-600"> · </span>
                  {nomeEditando === r.id ? (
                    <>
                      <input
                        autoFocus
                        type="text"
                        value={nomeTexto}
                        onChange={(e) => setNomeTexto(e.target.value.toUpperCase())}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleNome(r.id, nomeTexto);
                          if (e.key === 'Escape') { setNomeEditando(null); setNomeTexto(''); }
                        }}
                        placeholder="NOME DO CLIENTE"
                        maxLength={60}
                        aria-label="Nome do cliente"
                        className="w-56 campo-tema border border-sky-600 rounded-lg px-2 py-0.5 text-sm font-bold text-white uppercase outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleNome(r.id, nomeTexto)}
                        aria-label="Salvar nome"
                        title="Salvar nome (sem mudar a data)"
                        className="p-1 text-green-400 hover:text-green-300 cursor-pointer"
                      >
                        <Check size={14} strokeWidth={3} />
                      </button>
                      <button
                        type="button"
                        onClick={() => { setNomeEditando(null); setNomeTexto(''); }}
                        aria-label="Cancelar edição do nome"
                        title="Cancelar"
                        className="p-1 text-slate-500 hover:text-slate-300 cursor-pointer"
                      >
                        <X size={14} strokeWidth={3} />
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => { setNomeEditando(r.id); setNomeTexto(r.nome ?? ''); }}
                      aria-label={r.nome ? 'Editar nome do cliente' : 'Adicionar nome do cliente'}
                      title={r.nome ? 'Editar nome (sem mudar a data)' : 'Adicionar nome (sem mudar a data)'}
                      className={`uppercase tracking-widest cursor-pointer ${r.nome ? 'text-sky-300 hover:text-sky-100' : 'text-slate-600 hover:text-sky-300'}`}
                    >
                      {r.nome ? r.nome : '(sem nome)'}
                    </button>
                  )}
                  {/* v0.246: estado marcado bem visível (o V/P/X do cartão só acendia o botão). */}
                  {r.aprovacao && (
                    <span
                      data-aprovacao={r.aprovacao}
                      className={`ml-3 inline-flex items-center rounded-md px-2.5 py-0.5 align-middle text-xs font-black uppercase tracking-widest ${ESTILO_APROVACAO[r.aprovacao].chip}`}
                    >
                      {ESTILO_APROVACAO[r.aprovacao].rotulo}
                      {r.aprovacao === 'parcial' && typeof r.numItens === 'number' && r.numItens > 0
                        ? ` · ${Math.max(0, r.numItens - (r.naoRealizados?.length ?? 0))} de ${r.numItens}`
                        : ''}
                    </span>
                  )}
                </span>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={!!r.chamado}
                    onChange={(e) => handleChamado(r.id, e.target.checked)}
                    aria-label="Marcar como chamado"
                    title="Já chamei (segundo contato): acinzenta o cartão"
                    className="w-5 h-5 accent-amber-500 cursor-pointer shrink-0"
                  />
                  <MarcadorCor cor={r.cor} onMudar={(cor) => handleMudarCor(r.id, cor)} />
                  <BotaoRelogio lembreteEm={r.lembreteEm} onAbrir={() => setLembreteDe((d) => (d === r.id ? null : r.id))} />
                  <BotaoWhats telefone={r.telefone} />
                <button
                  type="button"
                  onClick={() => handleVotarInline(r, 'aprovado')}
                  aria-label="Marcar como aprovado"
                  title="Aprovar tudo (limpa os desmarcados, sem mudar a data; clicar de novo desmarca)"
                  aria-pressed={r.aprovacao === 'aprovado'}
                  className={`flex items-center justify-center p-2.5 rounded-lg transition-all cursor-pointer active:scale-95 border ${
                    r.aprovacao === 'aprovado'
                      ? 'bg-green-500 text-white ring-2 ring-green-300 border-green-400'
                      : 'bg-slate-800 hover:bg-green-700 text-slate-200 border-slate-700'
                  }`}
                >
                  <Check size={16} strokeWidth={3} />
                </button>
                <button
                  type="button"
                  onClick={() => handleVotarInline(r, 'parcial')}
                  aria-label="Marcar como parcial"
                  title="Marcar como parcial (vai para a aba Parcial, sem mudar a data; clicar de novo desmarca)"
                  aria-pressed={r.aprovacao === 'parcial'}
                  className={`flex items-center justify-center p-2.5 rounded-lg transition-all cursor-pointer active:scale-95 border ${
                    r.aprovacao === 'parcial'
                      ? 'bg-amber-500 text-white ring-2 ring-amber-300 border-amber-400'
                      : 'bg-slate-800 hover:bg-amber-600 text-slate-200 border-slate-700'
                  }`}
                >
                  <Minus size={16} strokeWidth={3} />
                </button>
                <button
                  type="button"
                  onClick={() => handleVotarInline(r, 'naoAprovado')}
                  aria-label="Marcar como não aprovado"
                  title="Reprovar tudo (risca todos, sem mudar a data; clicar de novo desmarca)"
                  aria-pressed={r.aprovacao === 'naoAprovado'}
                  className={`flex items-center justify-center p-2.5 rounded-lg transition-all cursor-pointer active:scale-95 border ${
                    r.aprovacao === 'naoAprovado'
                      ? 'bg-red-500 text-white ring-2 ring-red-300 border-red-400'
                      : 'bg-slate-800 hover:bg-red-700 text-slate-200 border-slate-700'
                  }`}
                >
                  <X size={16} strokeWidth={3} />
                </button>
                <button
                  type="button"
                  onClick={() => setItensDe(r)}
                  aria-label="Ver itens do orçamento"
                  title="Ver itens do orçamento (dá para desmarcar e virar parcial sem mudar a data)"
                  className="flex items-center justify-center p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg transition-all cursor-pointer active:scale-95"
                >
                  <List size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => onAbrir(r)}
                  aria-label="Abrir orçamento"
                  title="Abrir orçamento"
                  className="flex items-center justify-center p-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-all cursor-pointer active:scale-95"
                >
                  <FolderOpen size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => handleExcluir(r.id)}
                  aria-label="Excluir orçamento"
                  className="p-2 bg-slate-800 hover:bg-red-600 text-slate-300 rounded-lg transition-all cursor-pointer active:scale-95"
                  title="Excluir este orçamento"
                >
                  <Trash2 size={15} />
                </button>
                </div>
              </div>
              <div className="text-base font-black uppercase tracking-widest text-slate-500 mb-2">
                <span className={lembreteFmt ? 'text-amber-300' : 'text-slate-600'} title={lembreteFmt ? `Lembrete em ${lembreteFmt}` : 'Sem lembrete'}>
                  {lembreteFmt ?? '—'}
                </span>
                {r.placa ? (
                  <>
                    <span className="text-slate-600"> · </span>
                    <span className="text-amber-300">{r.placa}</span>
                  </>
                ) : null}
                {chassiEditando === r.id ? (
                  <>
                    <span className="text-slate-600"> · </span>
                    <input
                      autoFocus
                      type="text"
                      value={chassiTexto}
                      onChange={(e) => setChassiTexto(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleChassi(r.id, chassiTexto);
                        if (e.key === 'Escape') { setChassiEditando(null); setChassiTexto(''); }
                      }}
                      placeholder="CHASSI (17)"
                      maxLength={17}
                      aria-label="Chassi do veículo"
                      className="w-44 campo-tema border border-teal-600 rounded-lg px-2 py-0.5 text-sm font-bold text-white uppercase outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleChassi(r.id, chassiTexto)}
                      aria-label="Salvar chassi"
                      title="Salvar chassi (sem mudar a data)"
                      className="p-1 text-green-400 hover:text-green-300 cursor-pointer"
                    >
                      <Check size={14} strokeWidth={3} />
                    </button>
                    <button
                      type="button"
                      onClick={() => { setChassiEditando(null); setChassiTexto(''); }}
                      aria-label="Cancelar edição do chassi"
                      title="Cancelar"
                      className="p-1 text-slate-500 hover:text-slate-300 cursor-pointer"
                    >
                      <X size={14} strokeWidth={3} />
                    </button>
                  </>
                ) : r.chassi ? (
                  <>
                    <span className="text-slate-600"> · </span>
                    <button
                      type="button"
                      onClick={() => { setChassiEditando(r.id); setChassiTexto(r.chassi ?? ''); }}
                      title="Editar chassi (sem mudar a data)"
                      className="text-teal-300 hover:text-teal-100 cursor-pointer"
                    >
                      {r.chassi}
                    </button>
                  </>
                ) : (
                  <>
                    <span className="text-slate-600"> · </span>
                    <button
                      type="button"
                      onClick={() => { setChassiEditando(r.id); setChassiTexto(''); }}
                      aria-label="Adicionar chassi"
                      title="Adicionar chassi (sem mudar a data)"
                      className="text-slate-600 hover:text-teal-300 cursor-pointer"
                    >
                      + CHASSI
                    </button>
                  </>
                )}
                {r.telefone ? (
                  <>
                    <span className="text-slate-600"> · </span>
                    <span className="text-green-300">{r.telefone}</span>
                  </>
                ) : null}
                {r.numeroOrcamento ? (
                  <>
                    <span className="text-slate-600"> · </span>
                    <span className="text-violet-300">Nº {r.numeroOrcamento}</span>
                  </>
                ) : null}
                {r.dataDoc ? (
                  <>
                    <span className="text-slate-600"> · </span>
                    <span className="text-slate-400">{r.dataDoc}</span>
                  </>
                ) : null}
                {temNaoRealizados(r) ? (
                  <>
                    <span className="text-slate-600"> · </span>
                    <span className="text-red-300">{r.naoRealizados!.length} não aprovado(s)</span>
                  </>
                ) : null}
              </div>
              {lembreteDe === r.id && (
                <EditorLembrete
                  inicial={r.lembreteEm}
                  obsInicial={r.observacao}
                  temAtual={!!formatarLembrete(r.lembreteEm)}
                  onConfirmar={(iso, obs) => handleLembrete(r.id, iso, obs)}
                  onLimpar={() => handleLembrete(r.id, null)}
                  onFechar={() => setLembreteDe(null)}
                />
              )}
              <p className="text-lg text-slate-100 font-normal line-clamp-2">
              {grifado ? (
                <>
                  {grifado[0]}
                  <mark className="bg-amber-500/30 text-amber-100 rounded px-0.5">{grifado[1]}</mark>
                  {grifado[2]}
                </>
              ) : (
                descricao
              )}
            </p>
              <div className="flex flex-wrap gap-x-6 gap-y-1 mt-2 text-base font-bold text-slate-500">
                <span>Revisão: <span className="text-slate-300">{r.revAprovadaInput}</span></span>
                <span>Peças: <span className="text-slate-300">{formatCurrency(r.totalPecasGeral)}</span></span>
                <span>Serviços: <span className="text-slate-300">{formatCurrency(r.totalServicosGeral)}</span></span>
                <span>Bruto: <span className="text-blue-300 text-lg">{formatCurrency(r.totalGeral)}</span></span>
              </div>
              {r.observacao ? (
                <p className="mt-1 text-sm font-bold text-slate-400 truncate" title={r.observacao}>
                  {r.observacao}
                </p>
              ) : null}
          </div>
          );
        })}
      </HistoricoBase>

      {/* Janelinha com os itens do orçamento (a descrição do reparo, linha a linha) */}
      {itensDe && (
        <div
          className="fixed inset-0 z-[210] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
          onClick={() => setItensDe(null)}
        >
          <div
            data-janela-itens="1"
            className="w-full max-w-xl max-h-[80vh] bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 bg-slate-950/60 border-b border-slate-800/60">
              <h3 className="titulo-tema text-xl font-black text-slate-100 uppercase tracking-widest">
                ITENS DO ORÇAMENTO
              </h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleVotarInline(itensDe, 'aprovado')}
                  aria-label="Marcar como aprovado"
                  title="Aprovar tudo (limpa os desmarcados, sem mudar a data; clicar de novo desmarca)"
                  aria-pressed={itensDe.aprovacao === 'aprovado'}
                  className={`flex items-center justify-center p-2.5 rounded-xl transition-all cursor-pointer active:scale-95 border ${
                    itensDe.aprovacao === 'aprovado'
                      ? 'bg-green-500 text-white ring-2 ring-green-300 border-green-400'
                      : 'bg-slate-800 hover:bg-green-700 text-slate-200 border-slate-700'
                  }`}
                >
                  <Check size={16} strokeWidth={3} />
                </button>
                <button
                  type="button"
                  onClick={() => handleVotarInline(itensDe, 'parcial')}
                  aria-label="Marcar como parcial"
                  title="Marcar como parcial (vai para a aba Parcial, sem mudar a data; clicar de novo desmarca)"
                  aria-pressed={itensDe.aprovacao === 'parcial'}
                  className={`flex items-center justify-center p-2.5 rounded-xl transition-all cursor-pointer active:scale-95 border ${
                    itensDe.aprovacao === 'parcial'
                      ? 'bg-amber-500 text-white ring-2 ring-amber-300 border-amber-400'
                      : 'bg-slate-800 hover:bg-amber-600 text-slate-200 border-slate-700'
                  }`}
                >
                  <Minus size={16} strokeWidth={3} />
                </button>
                <button
                  type="button"
                  onClick={() => handleVotarInline(itensDe, 'naoAprovado')}
                  aria-label="Marcar como não aprovado"
                  title="Reprovar tudo (risca todos, sem mudar a data; clicar de novo desmarca)"
                  aria-pressed={itensDe.aprovacao === 'naoAprovado'}
                  className={`flex items-center justify-center p-2.5 rounded-xl transition-all cursor-pointer active:scale-95 border ${
                    itensDe.aprovacao === 'naoAprovado'
                      ? 'bg-red-500 text-white ring-2 ring-red-300 border-red-400'
                      : 'bg-slate-800 hover:bg-red-700 text-slate-200 border-slate-700'
                  }`}
                >
                  <X size={16} strokeWidth={3} />
                </button>
                <button
                  type="button"
                  onClick={() => setItensDe(null)}
                  aria-label="Fechar"
                  title="Fechar"
                  className="flex items-center justify-center p-2.5 bg-slate-800 hover:bg-red-600 text-slate-200 border border-slate-700 rounded-xl transition-all cursor-pointer active:scale-95"
                >
                  <X size={18} />
                </button>
              </div>
            </div>
              {/* Desmarcar a caixinha vira parcial (salva sem mudar a data).
                  A marcação V/X só aparece nos registros com item desmarcado
                  (o orçamento recém-gerado ainda não foi aprovado pelo cliente). */}
            {temSelecao && (
              <div className="flex items-center gap-4 px-5 pt-3 text-[11px] font-black uppercase tracking-widest">
                <span className="flex items-center gap-1.5 text-green-500">
                  <CheckCircle2 size={14} /> Aprovado pelo cliente
                </span>
                <span className="flex items-center gap-1.5 text-red-400">
                  <XCircle size={14} /> Não aprovado
                </span>
              </div>
            )}
            <div className="overflow-y-auto p-5 space-y-2">
              {itensDe.descReparo
                .split('\n')
                .filter((l) => l.trim())
                .map((linha, i) => {
                  const id = parseInt(linha.trim().split(/\s+/)[0], 10);
                  const temId = Number.isFinite(id);
                  const desmarcado = temId && (itensDe.naoRealizados ?? []).includes(id);
                  const naoAprovado = temSelecao && desmarcado;
                  const valor = temId ? resumoItens?.valoresPorId[id] : undefined;
                  return (
                    <div
                      key={i}
                      data-situacao={temSelecao ? (naoAprovado ? 'naoAprovado' : 'aprovado') : 'neutro'}
                      className="text-base font-bold flex items-start gap-2"
                    >
                      {temId && (
                        <input
                          type="checkbox"
                          checked={!desmarcado}
                          onChange={() => handleToggleItemInline(itensDe, id)}
                          aria-label={`Alternar item ${id}`}
                          title="Desmarcar vira parcial (sem mudar a data)"
                          className="mt-1 h-4 w-4 shrink-0 accent-blue-600 cursor-pointer"
                        />
                      )}
                      {temSelecao &&
                        (naoAprovado ? (
                          <XCircle size={18} className="shrink-0 mt-0.5 text-red-400" />
                        ) : (
                          <CheckCircle2 size={18} className="shrink-0 mt-0.5 text-green-500" />
                        ))}
                      <span className={naoAprovado ? 'text-red-300 line-through' : 'text-slate-200'}>
                        {linha}
                      </span>
                      {valor !== undefined && (
                        <span
                          className={`ml-auto shrink-0 pl-4 ${
                            naoAprovado ? 'text-red-300 line-through' : 'text-slate-100'
                          }`}
                        >
                          R$ {formatCurrency(valor)}
                        </span>
                      )}
                    </div>
                  );
                })}
            </div>

            {/* Resumo embaixo: aprovado, não aprovado, % aprovado e total */}
            {temSelecao && resumoItens && (
              <div className="border-t border-slate-800/60 bg-slate-950/40 px-5 py-3">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                  <div>
                    <span className="block text-[9px] font-black uppercase tracking-widest text-slate-500">
                      Aprovado
                    </span>
                    <span className="text-base font-black text-green-500">
                      R$ {formatCurrency(resumoItens.aprovado)}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[9px] font-black uppercase tracking-widest text-slate-500">
                      Não aprovado
                    </span>
                    <span className="text-base font-black text-red-400">
                      R$ {formatCurrency(resumoItens.naoAprovado)}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[9px] font-black uppercase tracking-widest text-slate-500">
                      % aprovado
                    </span>
                    <span className="text-base font-black text-blue-300">
                      {Math.round(resumoItens.percentual)}%
                    </span>
                  </div>
                  <div>
                    <span className="block text-[9px] font-black uppercase tracking-widest text-slate-500">
                      Total
                    </span>
                    <span className="text-base font-black text-slate-100">
                      R$ {formatCurrency(resumoItens.total)}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Relatório para Excel (todos os orçamentos, aprovados ou não). */}
      <RelatorioModal
        aberto={relatorioAberto}
        onFechar={() => setRelatorioAberto(false)}
        registros={lista}
        onExcluir={handleExcluir}
        onLimparTudo={handleLimpar}
      />
    </>
  );
};

export default HistoryModal;
