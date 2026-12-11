import React, { useEffect, useRef, useState } from 'react';
import { ArrowDownWideNarrow, ArrowUpNarrowWide, CalendarArrowDown, Check, ClockArrowDown, ClockArrowUp, Copy, Eraser, PhoneOff, Play, Plus, Search, StickyNote, Trash2, X } from 'lucide-react';
import NeonCard from '../components/NeonCard';
import ClearButton from '../components/ClearButton';
import BotaoWhats from '../components/BotaoWhats';
import { BotaoRelogio, EditorLembrete } from '../components/LembreteRelogio';
import { formatarLembrete, LEMBRETES_EVENTO } from '../utils/lembretes';
import {
  formatarKmPorDia,
  formatarKmPtBr,
  lerRascunhoRevisoes,
  limparDescricaoRevisao,
  ordenarPorData,
  parseTextoRevisoes,
  projetarProxima,
  salvarRascunhoRevisoes,
  textoPassagensParaCopiar,
  type DadosRevisoes,
} from './utils/parseRevisoes';
import {
  adicionarAhistoricoRevisoes,
  atualizarChamadoRevisao,
  atualizarContatoRevisao,
  atualizarDataPrevista,
  atualizarLembreteRevisao,
  atualizarNotaRevisao,
  dataPtBrParaInput,
  dataPtBrParaISOManha,
  inputParaDataPtBr,
  filtrarListaRevisoes,
  filtrarPorChamado,
  filtrarPorPeriodo,
  lerOrdemListaRevisoes,
  lerUltimaBusca,
  limparChamadosRevisoes,
  listarHistoricoRevisoes,
  ordenarListaRevisoes,
  ORDENS_LISTA_REVISOES,
  removerDoHistoricoRevisoes,
  salvarOrdemListaRevisoes,
  salvarUltimaBusca,
  textoListaParaExcel,
  type OrdemListaRevisoes,
  type RevisaoAgendada,
} from './utils/historicoRevisoes';

/** Ícone + nomes de cada ordenação (menu de seleção direta, sem ciclo). */
const ORDEM_INFO: Record<OrdemListaRevisoes, { nome: string; titulo: string; Icone: typeof CalendarArrowDown }> = {
  previsao: { nome: 'Previsão próxima', titulo: 'Previsão próxima primeiro', Icone: CalendarArrowDown },
  'lembrete-proximo': { nome: 'Lembrete mais próximo', titulo: 'Lembrete mais próximo primeiro', Icone: ClockArrowDown },
  'lembrete-distante': { nome: 'Lembrete mais distante', titulo: 'Lembrete mais distante primeiro', Icone: ClockArrowUp },
  'adicao-recente': { nome: 'Adição mais recente', titulo: 'Adicionados recentes primeiro', Icone: ArrowDownWideNarrow },
  'adicao-antiga': { nome: 'Adição antiga', titulo: 'Ordem de adição (antigos primeiro)', Icone: ArrowUpNarrowWide },
};

const RevisoesApp: React.FC<{ destaqueId?: string | null; destaqueVez?: number }> = ({ destaqueId = null, destaqueVez = 0 }) => {
  const [texto, setTexto] = useState<string>(lerRascunhoRevisoes);
  const [dados, setDados] = useState<DadosRevisoes | null>(() => {
    const inicial = lerRascunhoRevisoes();
    return inicial.trim() ? parseTextoRevisoes(inicial) : null;
  });
  // Nome/telefone do cliente (abaixo da projeção): entram na lista ao salvar.
  const [nome, setNome] = useState('');
  const [telefone, setTelefone] = useState('');
  const [salvoAgora, setSalvoAgora] = useState<string | null>(null);
  // Item da lista com o MESMO chassi do que acabou de ser processado (play ou texto colado). Decidido nesse
  // instante — não ao vivo —, senão o aviso reaparecia sobre o próprio item recém-adicionado. Some ao adicionar/limpar.
  const [repetidoId, setRepetidoId] = useState<string | null>(null);
  const acharRepetido = (chassiTexto: string | undefined): string | null => {
    const c = (chassiTexto ?? '').trim().toUpperCase();
    return c ? lista.find((r) => (r.chassi ?? '').trim().toUpperCase() === c)?.id ?? null : null;
  };
  // Item que acabou de ser adicionado/atualizado: aparece na lista MESMO fora do filtro de data/aba/busca
  // (v0.245 — antes ele "sumia": ficava escondido pela DATA INICIAL ou por CONTATADOS e parecia que não salvou).
  // Solta sozinho quando a data, a busca ou a aba mudam.
  const [recente, setRecente] = useState<{ id: string; data: string; aba: 'proximas' | 'contatados' } | null>(null);
  // Lista de previsões (chassi + data): recarrega no sino/storage também.
  const [lista, setLista] = useState<RevisaoAgendada[]>(listarHistoricoRevisoes);
  // Ordem da lista (menu no header: escolha direta; gravada no navegador).
  const [ordemLista, setOrdemLista] = useState<OrdemListaRevisoes>(lerOrdemListaRevisoes);
  // Menu de ordenação aberto/fechado (fecha clicando fora ou com Escape).
  const [ordemAberta, setOrdemAberta] = useState(false);
  const ordemRef = useRef<HTMLDivElement>(null);
  // Data inicial das previsões (um campo só, mesma linha dos botões;
  // vazio = sem filtro): mostra tudo com data prevista a partir dela, sem
  // limite final. Persistida no navegador (não some com o tempo).
  const [dataIni, setDataIni] = useState<string>(() => lerUltimaBusca());
  const [lembreteAberto, setLembreteAberto] = useState<string | null>(null);
  const [copiadoPassagens, setCopiadoPassagens] = useState(false);
  const [copiadoLista, setCopiadoLista] = useState(false);
  // Busca na lista (lupa do header): filtra por nome do cliente ou chassi.
  const [buscaAberta, setBuscaAberta] = useState(false);
  const [busca, setBusca] = useState('');
  // Sub-abas da lista: Próximas (sem check) ou Contatados (com check).
  const [abaLista, setAbaLista] = useState<'proximas' | 'contatados'>('proximas');
  // Nota do item: editor aberto + rascunho + feedback de cópia.
  const [notaAberta, setNotaAberta] = useState<string | null>(null);
  const [rascunhoNota, setRascunhoNota] = useState('');
  const [notaCopiada, setNotaCopiada] = useState<string | null>(null);
  // Chassi copiado (feedback discreto no próprio ícone, sem toast novo).
  const [chassiCopiado, setChassiCopiado] = useState<string | null>(null);

  useEffect(() => {
    salvarRascunhoRevisoes(texto);
  }, [texto]);

  useEffect(() => {
    const recarregar = () => {
      setLista(listarHistoricoRevisoes());
      setDataIni(lerUltimaBusca());
    };
    window.addEventListener(LEMBRETES_EVENTO, recarregar);
    window.addEventListener('storage', recarregar);
    return () => {
      window.removeEventListener(LEMBRETES_EVENTO, recarregar);
      window.removeEventListener('storage', recarregar);
    };
  }, []);

  // Foto do filtro (data + busca) no momento do clique no aviso/sino: o item
  // destacado entra na lista mesmo fora do filtro, e sai sozinho quando a
  // data ou a busca mudam (sem ficar fixo). A busca (transitória) continua
  // limpando como antes; a data (persistida) nunca mais é apagada aqui.
  const filtroDestaqueRef = useRef<{ id: string; data: string; busca: string } | null>(null);
  const dataIniRef = useRef(dataIni);
  useEffect(() => {
    dataIniRef.current = dataIni;
  });

  // Clique no aviso/sino: limpa a busca (o item filtrado some da lista),
  // recarrega (o clique conclui e muda o salvo) e rola até ele em âmbar.
  // A data escolhida fica no campo e no navegador; o destaque entra na lista
  // por fora do filtro (ver listaVisivel) em vez de apagar o filtro.
  useEffect(() => {
    if (!destaqueId) return;
    setBusca('');
    setBuscaAberta(false);
    filtroDestaqueRef.current = { id: destaqueId, data: dataIniRef.current, busca: '' };
    setLista(listarHistoricoRevisoes());
    const t = window.setTimeout(() => {
      document.querySelector(`[data-revisao="${destaqueId}"]`)?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }, 80);
    return () => window.clearTimeout(t);
  }, [destaqueId, destaqueVez]);

  const processar = () => {
    if (!texto.trim()) {
      alert('Cole as passagens copiadas do portal Toyota no campo acima.');
      return;
    }
    const parsed = parseTextoRevisoes(texto);
    setSalvoAgora(null);
    setRepetidoId(acharRepetido(parsed.chassi));
    setDados(parsed);
    if (parsed.passagens.length === 0) {
      alert('Nenhuma passagem encontrada no texto — confira se colou a tabela com Data e KM.');
    }
  };

  const projecao = dados ? projetarProxima(dados.passagens) : null;
  // v0.246: chassi que já está na lista → avisa ANTES de clicar (o Adicionar atualiza esse item, não cria outro).
  const jaNaLista = repetidoId ? lista.find((r) => r.id === repetidoId) : undefined;
  const passagensOrdenadas = dados ? ordenarPorData(dados.passagens) : [];
  // Só as 3 últimas (a previsão usa o histórico completo).
  const passagensRecentes = [...passagensOrdenadas].reverse().slice(0, 3);
  const listaOrdenada = ordenarListaRevisoes(lista, ordemLista);
  // Sub-aba: Contatados = com check, Próximas = sem check; busca e copiar
  // seguem o visível da sub-aba aberta.
  const listaPorAba = filtrarPorChamado(listaOrdenada, abaLista === 'contatados');
  // Data inicial (um campo só): filtra por data prevista a partir dela, sem
  // limite final; busca e copiar seguem o visível.
  const listaPorPeriodo = filtrarPorPeriodo(listaPorAba, dataIni, '');
  // Busca (lupa): filtra por nome do cliente ou chassi; o copiar segue o visível.
  // v0.257: a BUSCA ignora a DATA INICIAL (antes só procurava dentro do que a data deixava passar e um cliente
  // com previsão antiga "sumia"); a sub-aba continua valendo e, se o nome está só na outra, a mensagem avisa.
  const listaVisivelBase = busca.trim() ? filtrarListaRevisoes(listaPorAba, busca) : listaPorPeriodo;
  const achadosNaOutraAba = busca.trim()
    ? filtrarListaRevisoes(filtrarPorChamado(listaOrdenada, abaLista !== 'contatados'), busca).length
    : 0;
  // Quantas da sub-aba a DATA INICIAL está escondendo (o contador da aba conta todas).
  const ocultosPelaData = busca.trim() ? 0 : listaPorAba.length - listaPorPeriodo.length;
  // Pin do destaque: enquanto data e busca forem as do clique no aviso/sino,
  // o item destacado entra na lista mesmo fora do filtro (na ordem geral, com
  // o anel âmbar); mudou a data ou a busca, o pin solta e ele filtra normal.
  const snapDestaque = filtroDestaqueRef.current;
  const pinDestaque =
    !!destaqueId &&
    !!snapDestaque &&
    snapDestaque.id === destaqueId &&
    dataIni === snapDestaque.data &&
    busca.trim() === snapDestaque.busca;
  const itemDestaquePin = pinDestaque ? listaOrdenada.find((r) => r.id === destaqueId) : undefined;
  const pinRecente = !!recente && dataIni === recente.data && abaLista === recente.aba && busca.trim() === '';
  const itemRecentePin = pinRecente ? listaPorAba.find((r) => r.id === recente.id) : undefined;
  const pins = [itemDestaquePin, itemRecentePin].filter((r): r is RevisaoAgendada => !!r);
  const pinsFora = pins.filter((p) => !listaVisivelBase.some((b) => b.id === p.id));
  const listaVisivel =
    pinsFora.length > 0
      ? listaOrdenada.filter(
          (r) => listaVisivelBase.some((b) => b.id === r.id) || pinsFora.some((p) => p.id === r.id),
        )
      : listaVisivelBase;
  // Contador "X de Y": o Y acompanha o pin (item fora do período conta junto).
  const totalContador = (busca.trim() ? listaPorAba.length : listaPorPeriodo.length) + pinsFora.filter((p) => !listaPorPeriodo.some((r) => r.id === p.id)).length;

  // Troca a data inicial (pt-BR) e persiste no navegador; vazio limpa
  // o filtro (sem limite). Inválida não salva.
  const trocarDataIni = (iso: string) => {
    const pt = inputParaDataPtBr(iso);
    if (!iso || pt) {
      setDataIni(pt);
      salvarUltimaBusca(pt);
    }
  };

  // Alterna a ordem da lista (previsão → lembrete próximo → distante → adição recente → antiga).
  const escolherOrdemLista = (ordem: OrdemListaRevisoes) => {
    salvarOrdemListaRevisoes(ordem);
    setOrdemLista(ordem);
    setOrdemAberta(false);
  };

  useEffect(() => {
    if (!ordemAberta) return;
    const aoClicarFora = (e: MouseEvent) => {
      if (ordemRef.current && !ordemRef.current.contains(e.target as Node)) setOrdemAberta(false);
    };
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOrdemAberta(false);
    };
    document.addEventListener('mousedown', aoClicarFora);
    document.addEventListener('keydown', aoTeclar);
    return () => {
      document.removeEventListener('mousedown', aoClicarFora);
      document.removeEventListener('keydown', aoTeclar);
    };
  }, [ordemAberta]);

  // Colar → calcular → lista (chassi + data prevista pelo ritmo). Mesmo chassi atualiza.
  const salvarNaLista = () => {
    if (!dados || !projecao) return;
    const chassi = (dados.chassi ?? '').trim().toUpperCase();
    if (!chassi) {
      alert('Chassi não encontrado no texto — confira se colou o cabeçalho com "Chassi:".');
      return;
    }
    const jaExistia = lista.some((r) => (r.chassi ?? '').trim().toUpperCase() === chassi);
    const out = adicionarAhistoricoRevisoes({
      chassi,
      veiculo: dados.veiculo ?? '',
      nome,
      telefone,
      ultimaAbertura: projecao.baseAbertura,
      ultimoKm: projecao.baseKm,
      kmAlvo: projecao.kmAlvo,
      revisaoProxima: projecao.revisaoProxima,
      dataPrevista: projecao.dataPrevista,
      motivoPrevisao: projecao.motivoPrevisao,
      ritmoKmPorDia: projecao.kmPorDia,
      lembreteEm: dataPtBrParaISOManha(projecao.dataPrevista),
      observacao: '',
    });
    setLista(out);
    const item = out.find((r) => (r.chassi ?? '').trim().toUpperCase() === chassi);
    // O navegador pode recusar a gravação (memória cheia): antes o aviso dizia "Salvo" e o item sumia ao recarregar.
    if (!item || !listarHistoricoRevisoes().some((r) => r.id === item.id && r.nome === item.nome && r.telefone === item.telefone)) {
      let usoMb = '';
      try {
        let chars = 0;
        for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i) ?? ''; chars += k.length + (localStorage.getItem(k) ?? '').length; }
        usoMb = ` (hoje o app guarda cerca de ${(chars / 1e6).toFixed(1)} milhão de caracteres; o limite do navegador é ~5)`;
      } catch { /* ignora */ }
      alert(`NÃO foi possível gravar esta previsão: a memória do navegador está cheia${usoMb}.\n\nFaça o backup (engrenagem) e apague históricos antigos (Histórico → lixeira) ou passe o que já foi contatado para fora.`);
      return;
    }
    setNome('');
    setTelefone('');
    setRepetidoId(null);
    // Traz o item para a vista: vai para a aba dele e fica na lista mesmo fora do filtro de data.
    const abaDoItem = item.chamado ? 'contatados' : 'proximas';
    setBusca('');
    setAbaLista(abaDoItem);
    setRecente({ id: item.id, data: dataIni, aba: abaDoItem });
    window.setTimeout(() => {
      document.querySelector(`[data-revisao="${item.id}"]`)?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }, 80);
    // Diz o que aconteceu e se o item estava fora do filtro.
    let aviso = jaExistia ? 'Atualizado na lista!' : 'Salvo na lista!';
    if (item.chamado) aviso = 'Atualizado — está em CONTATADOS';
    else if (filtrarPorPeriodo([item], dataIni, '').length === 0) aviso = 'Salvo — fora da DATA INICIAL (mostrado em âmbar)';
    setSalvoAgora(aviso);
    window.setTimeout(() => setSalvoAgora(null), 3500);
  };

  const excluirItem = (id: string, chassi: string) => {
    if (!window.confirm(`Excluir a previsão do chassi ${chassi || 'sem chassi'}?`)) return;
    setLista(removerDoHistoricoRevisoes(id));
  };

  // Copia as passagens visíveis (DATA ⇥ KM ⇥ REVISÃO): sem OS e sem extras.
  const copiarPassagens = () => {
    const t = textoPassagensParaCopiar(passagensRecentes);
    if (!t) return;
    navigator.clipboard.writeText(t);
    setCopiadoPassagens(true);
    window.setTimeout(() => setCopiadoPassagens(false), 2000);
  };

  // Copia a lista para colar no Excel (TAB entre colunas, com cabeçalho; segue o filtro).
  const copiarLista = () => {
    if (listaVisivel.length === 0) return;
    navigator.clipboard.writeText(textoListaParaExcel(listaVisivel));
    setCopiadoLista(true);
    window.setTimeout(() => setCopiadoLista(false), 2000);
  };

  // Copia só o chassi (ícone ao lado do chassi; feedback no próprio ícone,
  // mesmo padrão do copiar da lista/nota — sem toast novo).
  const copiarChassi = (id: string, chassi: string) => {
    if (!chassi) return;
    navigator.clipboard.writeText(chassi);
    setChassiCopiado(id);
    window.setTimeout(() => setChassiCopiado((c) => (c === id ? null : c)), 1500);
  };

  // Apaga da lista os marcados como "já chamei" (segundo contato já tentado).
  const nChamados = lista.filter((r) => r.chamado).length;
  const limparChamados = () => {
    if (nChamados === 0) return;
    if (!window.confirm(`Apagar da lista os ${nChamados} marcado(s) como chamado?`)) return;
    setLista(limparChamadosRevisoes());
  };

  return (
    <div className="ui-compacta pt-1 pb-16 text-slate-200">
      <div className="mx-auto space-y-6">
        <div className="grid gap-4 lg:grid-cols-[340px_minmax(0,1fr)] xl:grid-cols-[minmax(552px,1fr)_1034px] items-start">
        <div className="min-w-0 space-y-6">
        <NeonCard
          title="HSV"
          borderColor="blue-600"
          compact
          actions={<ClearButton onClick={() => { setTexto(''); setDados(null); setRepetidoId(null); }} label="Limpar passagens" />}
        >
          <textarea
            className="campo-tema w-full h-[161px] p-6 text-lg font-mono leading-relaxed border border-slate-800 rounded-2xl focus:border-blue-500 outline-none transition-colors resize-none overflow-x-auto whitespace-pre scrollbar-hide"
            placeholder="Cole aqui as passagens copiadas do portal Toyota (Chassi, Veículo, Toyota 10 e a tabela Posição/Abertura/KM/OS...)"
            value={texto}
            wrap="off"
            onChange={(e) => {
              const novo = e.target.value;
              setTexto(novo);
              setSalvoAgora(null); // texto novo: some o "Salvo…" do botão (e o aviso de chassi repetido volta a valer)
              // v0.245: depois de processado, o cartão PRÓXIMA REVISÃO acompanha o texto. Antes, colar o cliente
              // seguinte sem apertar o play mantinha o chassi do anterior e o "Adicionar" regravava o veículo antigo.
              if (dados) {
                const parsedNovo = novo.trim() ? parseTextoRevisoes(novo) : null;
                setDados(parsedNovo);
                setRepetidoId(acharRepetido(parsedNovo?.chassi));
              }
            }}
            aria-label="Texto das passagens do portal Toyota"
          />
          {/* v0.235: mesma altura do "Adicionar à lista" (44px = h-11). */}
          <button
            onClick={processar}
            type="button"
            aria-label="Processar revisões"
            title="Processar revisões"
            className="w-full mt-4 h-11 bg-blue-600 hover:bg-blue-500 text-white rounded-xl shadow-2xl transition-all flex items-center justify-center active:scale-[0.98] cursor-pointer"
          >
            <Play size={28} fill="currentColor" />
          </button>
        </NeonCard>

        {dados && (
          <>
            {!dados.chassi && !dados.veiculo && dados.passagens.length === 0 && (
              <p className="text-sm text-slate-500 font-bold uppercase tracking-widest py-4 text-center">
                Nada reconhecido — confira o texto colado.
              </p>
            )}

            {/* v0.234: ordem HSV → PRÓXIMA REVISÃO → PASSAGENS. */}
            {projecao && (
              <NeonCard
                title="PRÓXIMA REVISÃO"
                borderColor="emerald-500"
                compact
              >
                {/* v0.234: no xl os 4 cartões ficam numa linha (valor xl→lg e
                    margem px-1 para caber). v0.235: cada cartão tem no mínimo
                    a largura do próprio valor (min-content + nowrap) em vez de
                    4 partes iguais pelo maior — a coluna pode ser mais estreita.
                    Conteúdo centrado na vertical: cartões da mesma altura sem
                    sobra embaixo. v0.237: valores na fonte de CONTEÚDO do tema +
                    lining-nums (a Fraunces dos títulos dava dígitos old-style). SEM
                    tabular-nums: na Inter os tabulares alargam ~8px por valor e a
                    linha dos 4 estourava 17px em 1280 (valores fixos, não "dançam"). */}
                <div className="grid grid-cols-2 xl:grid-cols-[repeat(4,minmax(min-content,1fr))] gap-2 xl:gap-1.5">
                  <div className="px-2 xl:px-1 py-2 flex flex-col justify-center bg-slate-950 rounded-2xl border border-slate-800 text-center">
                    <span className="text-[10px] font-black text-slate-500 uppercase block mb-0.5">KM alvo</span>
                    <span className="font-[family-name:var(--tema-fonte-conteudo)] lining-nums text-xl xl:text-lg font-black whitespace-nowrap text-slate-100">
                      {formatarKmPtBr(projecao.kmAlvo)} km
                    </span>
                  </div>
                  <div className="px-2 xl:px-1 py-2 flex flex-col justify-center bg-slate-950 rounded-2xl border border-slate-800 text-center">
                    <span className="text-[10px] font-black text-slate-500 uppercase block mb-0.5">Data limite</span>
                    <span className="font-[family-name:var(--tema-fonte-conteudo)] lining-nums text-xl xl:text-lg font-black whitespace-nowrap text-slate-100">{projecao.dataLimite}</span>
                  </div>
                  <div className="px-2 xl:px-1 py-2 flex flex-col justify-center bg-slate-950 rounded-2xl border border-slate-800 text-center">
                    <span className="text-[10px] font-black text-slate-500 uppercase block mb-0.5">Ritmo médio</span>
                    <span className="font-[family-name:var(--tema-fonte-conteudo)] lining-nums text-xl xl:text-lg font-black whitespace-nowrap text-slate-100">
                      {projecao.kmPorDia !== null ? `${formatarKmPorDia(projecao.kmPorDia)} km/dia` : '—'}
                    </span>
                    {projecao.kmPorDia !== null && (
                      <span className="block text-[10px] font-bold text-slate-500">
                        {formatarKmPtBr(projecao.kmTotais)} km em {projecao.diasTotais} dias
                      </span>
                    )}
                  </div>
                  <div className="px-2 xl:px-1 py-2 flex flex-col justify-center bg-emerald-600/10 rounded-2xl border border-emerald-500/30 text-center">
                    <span className="text-[10px] font-black text-emerald-500 uppercase block mb-0.5">Previsão</span>
                    <span className="font-[family-name:var(--tema-fonte-conteudo)] lining-nums text-xl xl:text-lg font-black whitespace-nowrap text-emerald-400">{projecao.dataPrevista}</span>
                    <span className="block text-[10px] font-bold text-emerald-500">
                      {projecao.motivoPrevisao === 'ritmo' ? 'pelo ritmo' : 'pelo limite'}
                      {projecao.dataEstimadaPorRitmo && projecao.motivoPrevisao === 'limite'
                        ? ` (ritmo daria ${projecao.dataEstimadaPorRitmo})`
                        : ''}
                    </span>
                  </div>
                </div>
                {dados && dados.ignoradas > 0 && (
                  <p className="mt-2 text-[11px] font-bold text-amber-300">
                    ⚠ {dados.ignoradas} linha(s) da tabela fora do padrão foram ignoradas — confira se alguma revisão ficou de fora.
                  </p>
                )}
                {/* Nome + WhatsApp do cliente: entram na lista ao salvar. */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3">
                  <div className="relative">
                    <input
                      type="text"
                      value={nome}
                      onChange={(e) => setNome(e.target.value)}
                      placeholder="Nome do cliente — ex.: JOÃO DA SILVA"
                      maxLength={60}
                      aria-label="Nome do cliente"
                      className="w-full campo-tema border border-slate-800 rounded-xl px-4 py-2.5 pr-10 text-lg font-bold text-white uppercase tracking-wide focus:border-emerald-500 outline-none"
                    />
                    {nome && (
                      <button
                        type="button"
                        onClick={() => setNome('')}
                        aria-label="Limpar nome"
                        title="Limpar nome"
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-slate-600 hover:text-red-400 transition-colors cursor-pointer"
                      >
                        <Eraser size={16} />
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <input
                      type="tel"
                      inputMode="numeric"
                      value={telefone}
                      onChange={(e) => setTelefone(e.target.value)}
                      placeholder="WhatsApp — ex.: 51 99999-9999"
                      maxLength={20}
                      aria-label="WhatsApp do cliente"
                      className="w-full campo-tema border border-slate-800 rounded-xl px-4 py-2.5 pr-10 text-lg font-bold text-white tracking-wide focus:border-emerald-500 outline-none"
                    />
                    {telefone && (
                      <button
                        type="button"
                        onClick={() => setTelefone('')}
                        aria-label="Limpar WhatsApp"
                        title="Limpar WhatsApp"
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-slate-600 hover:text-red-400 transition-colors cursor-pointer"
                      >
                        <Eraser size={16} />
                      </button>
                    )}
                  </div>
                </div>
                {jaNaLista && !salvoAgora && (
                  <p
                    role="status"
                    data-chassi-repetido="1"
                    className="mt-3 rounded-xl border-2 border-amber-400 bg-amber-500/15 px-4 py-2 text-sm font-bold text-amber-200"
                  >
                    ⚠ Este chassi já está na lista ({jaNaLista.chamado ? 'CONTATADOS' : 'PRÓXIMAS'}
                    {jaNaLista.dataPrevista ? ` · previsão ${jaNaLista.dataPrevista}` : ''}
                    {jaNaLista.nome?.trim() ? ` · ${jaNaLista.nome.trim()}` : ' · sem nome'}). Clicar vai ATUALIZAR esse item — não cria outro.
                  </p>
                )}
                <button
                  onClick={salvarNaLista}
                  type="button"
                  aria-label="Adicionar previsão à lista"
                  title="Adicionar previsão à lista (chassi + data)"
                  className="w-full mt-3 bg-emerald-600 hover:bg-emerald-500 text-white font-black py-3 rounded-xl shadow-2xl transition-all flex items-center justify-center gap-2 active:scale-[0.98] cursor-pointer text-sm uppercase tracking-widest"
                >
                  <Plus size={20} strokeWidth={3} />
                  {salvoAgora ?? (jaNaLista ? 'Atualizar na lista' : 'Adicionar à lista')}
                </button>
              </NeonCard>
            )}

            {passagensRecentes.length > 0 && (
              <NeonCard title={passagensOrdenadas.length > 3 ? `PASSAGENS (ÚLTIMAS 3 DE ${passagensOrdenadas.length})` : `PASSAGENS (${passagensOrdenadas.length})`} borderColor="#f59e0b" compact collapsible defaultOpen={false}
                actions={
                  <button
                    type="button"
                    onClick={copiarPassagens}
                    aria-label={copiadoPassagens ? 'Passagens copiadas' : 'Copiar passagens'}
                    title={copiadoPassagens ? 'Passagens copiadas' : 'Copiar passagens (sem OS)'}
                    className={`flex items-center justify-center p-3 rounded-xl border transition-all cursor-pointer active:scale-95 ${
                      copiadoPassagens
                        ? 'bg-green-600 border-green-700 text-white'
                        : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                    }`}
                  >
                    {copiadoPassagens ? <Check size={18} strokeWidth={3} /> : <Copy size={18} />}
                  </button>
                }
              >
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left">
                    <thead>
                      <tr className="border-b border-slate-800">
                        <th className="px-3 py-2 text-[10px] font-black uppercase tracking-widest text-slate-500">Data</th>
                        <th className="px-3 py-2 text-[10px] font-black uppercase tracking-widest text-slate-500 text-right">KM</th>
                        <th className="px-3 py-2 text-[10px] font-black uppercase tracking-widest text-slate-500">OS</th>
                        <th className="px-3 py-2 text-[10px] font-black uppercase tracking-widest text-slate-500">Revisão</th>
                      </tr>
                    </thead>
                    <tbody>
                      {passagensRecentes.map((p, i) => (
                        <tr key={`${p.os}-${i}`} className="border-b border-slate-800/50 last:border-0">
                          <td className="px-3 py-2 text-base font-bold text-slate-100 whitespace-nowrap">{p.abertura}</td>
                          <td className="px-3 py-2 text-base font-bold text-slate-100 text-right whitespace-nowrap">
                            {formatarKmPtBr(p.km)}
                          </td>
                          <td className="px-3 py-2 text-base text-slate-400 whitespace-nowrap">{p.os}</td>
                          <td className="px-3 py-2 text-base text-slate-200">
                            {limparDescricaoRevisao(p.descricao)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </NeonCard>
            )}
          </>
        )}
        </div>

        {/* Lista de previsões à direita: chassi + data (editável), nome/WhatsApp, lembrete e WhatsApp. */}
        <NeonCard title={`LISTA DE PREVISÕES (${listaOrdenada.length})`} borderColor="blue-600" compact
          actions={
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setBuscaAberta((a) => !a)}
                aria-label="Buscar na lista"
                title="Buscar por nome do cliente ou chassi"
                aria-pressed={buscaAberta}
                className={`flex items-center justify-center p-3 rounded-xl border transition-all cursor-pointer active:scale-95 ${
                  buscaAberta
                    ? 'bg-blue-600 hover:bg-blue-500 text-white border-blue-500'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                }`}
              >
                <Search size={18} />
              </button>
              {(() => {
                const { titulo, Icone } = ORDEM_INFO[ordemLista];
                return (
                  <div className="relative" ref={ordemRef}>
                    <button
                      type="button"
                      onClick={() => setOrdemAberta((a) => !a)}
                      disabled={listaOrdenada.length === 0}
                      aria-label="Ordenar lista"
                      aria-expanded={ordemAberta}
                      title={`Ordenar lista: ${titulo}`}
                      className={`flex items-center justify-center p-3 rounded-xl border transition-all cursor-pointer active:scale-95 disabled:opacity-40 text-slate-200 border-slate-700 disabled:cursor-not-allowed ${
                        ordemAberta ? 'bg-blue-600 border-blue-500 text-white' : 'bg-slate-800 hover:bg-slate-700'
                      }`}
                    >
                      <Icone size={18} />
                    </button>
                    {ordemAberta && (
                      <div className="absolute right-0 top-full mt-2 w-64 bg-slate-950 border border-slate-800 rounded-2xl shadow-2xl p-2 z-[120]">
                        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 px-3 pt-2 pb-2">
                          Ordenar lista
                        </p>
                        {ORDENS_LISTA_REVISOES.map((id) => {
                          const info = ORDEM_INFO[id];
                          const ativo = ordemLista === id;
                          const ItemIcone = info.Icone;
                          return (
                            <button
                              key={id}
                              type="button"
                              onClick={() => escolherOrdemLista(id)}
                              aria-label={`Ordenar por ${info.nome}`}
                              aria-pressed={ativo}
                              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left border transition-colors cursor-pointer ${
                                ativo
                                  ? 'bg-blue-600/10 border-blue-500/40'
                                  : 'border-transparent hover:bg-slate-900'
                              }`}
                            >
                              <span
                                className={`p-1.5 transition-colors shrink-0 ${
                                  ativo ? 'text-amber-400' : 'text-slate-500'
                                }`}
                              >
                                <ItemIcone size={16} />
                              </span>
                              <span className="text-sm font-bold text-slate-100">{info.nome}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })()}
              <input
                type="date"
                value={dataPtBrParaInput(dataIni)}
                onChange={(e) => trocarDataIni(e.target.value)}
                aria-label="Data inicial"
                title="Data inicial (mostra previsões a partir desta data)"
                className="campo-tema border border-slate-800 rounded-lg px-2 py-2 text-sm font-bold text-slate-200 focus:border-blue-500 outline-none [color-scheme:dark] w-[140px] shrink-0"
              />
              <button
                type="button"
                onClick={copiarLista}
              aria-label={copiadoLista ? 'Lista copiada' : 'Copiar lista para Excel'}
              title={copiadoLista ? 'Lista copiada' : 'Copiar lista para Excel'}
              className={`flex items-center justify-center p-3 rounded-xl border transition-all cursor-pointer active:scale-95 ${
                copiadoLista
                  ? 'bg-green-600 border-green-700 text-white'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
              }`}
            >
              {copiadoLista ? <Check size={18} strokeWidth={3} /> : <Copy size={18} />}
              </button>
              <button
                type="button"
                onClick={limparChamados}
                disabled={nChamados === 0}
                aria-label="Limpar chamados"
                title={nChamados > 0 ? `Apagar os ${nChamados} marcado(s) como chamado` : 'Nenhum chamado para apagar'}
                className="flex items-center justify-center p-3 rounded-xl border transition-all cursor-pointer active:scale-95 bg-slate-800 hover:bg-red-600 disabled:opacity-40 text-slate-200 border-slate-700 disabled:cursor-not-allowed"
              >
                <PhoneOff size={18} />
              </button>
            </div>
          }
        >
          {/* Sub-abas: Próximas (sem check) e Contatados (com check), numa caixa
              escura; ativa em dourado (só nesta lista, classe local). */}
          <div className="flex items-center justify-between gap-2 mb-3 bg-slate-950/60 border border-slate-800 rounded-2xl px-2 py-1.5">
            <div className="flex items-center gap-2" role="tablist" aria-label="Filtrar por contato">
              {([
                ['proximas', `Próximas (${lista.length - nChamados})`],
                ['contatados', `Contatados (${nChamados})`],
              ] as const).map(([id, rotulo]) => {
                const ativa = abaLista === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={ativa}
                    onClick={() => setAbaLista(id)}
                    className={`px-4 py-1.5 rounded-xl text-sm font-black uppercase tracking-wide transition-all cursor-pointer active:scale-95 border ${
                      ativa
                        ? 'bg-amber-400 border-amber-400 text-slate-950'
                        : 'bg-transparent border-transparent text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {rotulo}
                  </button>
                );
              })}
            </div>
            <span className="text-sm font-bold text-slate-500 whitespace-nowrap pr-1">
              Exibindo {listaVisivel.length} de {totalContador} registros
              {ocultosPelaData > 0 && (
                <span data-ocultos-data className="text-amber-400"> · {ocultosPelaData} antes de {dataIni.trim()} (escondidos pela DATA INICIAL)</span>
              )}
            </span>
          </div>
          {buscaAberta && (
            <div className="flex items-center gap-2 mb-3">
              <div className="relative flex-1">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  autoFocus
                  type="text"
                  value={busca}
                  onChange={(e) => setBusca(e.target.value)}
                  placeholder="Buscar por nome ou chassi… (ex.: JOÃO, 9BRK)"
                  aria-label="Buscar por nome ou chassi"
                  className="w-full campo-tema border border-slate-800 rounded-xl pl-9 pr-9 py-2 text-base font-bold text-white focus:border-blue-500 outline-none"
                />
                {busca && (
                  <button
                    type="button"
                    onClick={() => setBusca('')}
                    aria-label="Limpar busca"
                    title="Limpar busca"
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-500 hover:text-slate-200 cursor-pointer"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
            </div>
          )}
          {listaOrdenada.length === 0 ? (
            <p className="text-sm text-slate-500 font-bold uppercase tracking-widest py-6 text-center">
              Cole as passagens ao lado e clique em “Adicionar à lista”.
            </p>
          ) : listaVisivel.length === 0 ? (
            <p className="text-sm text-slate-500 font-bold uppercase tracking-widest py-6 text-center">
              {busca.trim()
                ? `Nenhuma previsão com “${busca.trim()}” nesta aba${achadosNaOutraAba > 0 ? ` — há ${achadosNaOutraAba} na aba ${abaLista === 'contatados' ? 'Próximas' : 'Contatados'}` : ''}.`
                : dataIni.trim()
                  ? `Nenhuma previsão a partir de ${dataIni.trim()}.`
                  : abaLista === 'contatados'
                    ? 'Nenhum chamado ainda — marque a caixinha de um item.'
                    : 'Nenhuma previsão aqui — desmarque a caixinha para trazê-la.'}
            </p>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-slate-800 xl:w-fit">
              {/* Largura FIXA (colunas medidas no Chrome, v0.233): sem vãos
                  entre colunas; a folga da tela vai para a coluna do HSV.
                  Total 980px cabe em 1280 COM barra de rolagem vertical e
                  deixa à esquerda 552px: os 4 cartões da PRÓXIMA REVISÃO
                  numa linha (v0.235: cada cartão na largura do próprio
                  valor; varredura no Chrome deu mínimo 550 com "112,2
                  km/dia" e "PASSAGENS (ÚLTIMAS 3 DE 12)" em 1 linha). Nome
                  210px (≥ 204 = "CLAUDIO AIRTON GRI…", medido DENTRO do
                  campo); modelo 216px (HILUX/YARIS inteiros). No lg as
                  colunas encolhem. */}
              <table className="w-full xl:w-[980px] table-fixed border-collapse text-left">
                <colgroup>
                  <col className="w-[32px]" />
                  <col className="w-[150px] xl:w-[210px]" />
                  <col className="w-[158px] xl:w-[216px]" />
                  <col className="w-[180px]" />
                  <col className="w-[166px]" />
                  <col className="w-[176px]" />
                </colgroup>
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-950/60">
                    <th className="px-2 py-2 text-[10px] font-black uppercase tracking-widest text-slate-500">Ok</th>
                    <th className="px-2 py-2 text-[10px] font-black uppercase tracking-widest text-slate-500">Cliente &amp; Telefone</th>
                    <th className="px-2 py-2 text-[10px] font-black uppercase tracking-widest text-slate-500">Veículo &amp; Chassi</th>
                    <th className="px-2 py-2 text-[10px] font-black uppercase tracking-widest text-slate-500">Revisão &amp; Ritmo</th>
                    <th className="px-2 py-2 text-[10px] font-black uppercase tracking-widest text-slate-500">Data Previsão</th>
                    <th className="px-2 py-2 text-[10px] font-black uppercase tracking-widest text-slate-500 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody>
              {listaVisivel.map((item) => {
                const destacado = destaqueId === item.id || (pinRecente && recente?.id === item.id);
                const lembreteTxt = formatarLembrete(item.lembreteEm);
                return (
                  <React.Fragment key={item.id}>
                  <tr
                    data-revisao={item.id}
                    data-destaque={destacado ? '1' : undefined}
                    className={`border-b border-slate-800/50 transition-colors hover:bg-amber-500/5 ${
                      destacado ? 'outline outline-2 outline-amber-400 bg-amber-500/5' : ''
                    } ${item.chamado ? 'opacity-50 saturate-50' : ''}`}
                  >
                    <td className="px-2 py-1 align-middle">
                        <input
                          type="checkbox"
                          checked={!!item.chamado}
                          onChange={(e) => setLista(atualizarChamadoRevisao(item.id, e.target.checked))}
                          aria-label="Marcar como chamado"
                          title="Já chamei (segundo contato): acinzenta o item"
                          className="w-5 h-5 accent-amber-500 cursor-pointer"
                        />
                    </td>
                    <td className="px-2 py-1 align-middle">
                      <div className="space-y-0.5">
                        <input
                          type="text"
                          value={item.nome}
                          onChange={(e) => setLista(atualizarContatoRevisao(item.id, e.target.value, item.telefone))}
                          placeholder="Nome do cliente"
                          maxLength={60}
                          aria-label={`Nome do cliente ${item.chassi}`}
                          title={item.nome}
                          className="w-full min-w-0 text-ellipsis bg-transparent border border-transparent rounded-lg px-2 py-0.5 text-sm font-black text-white uppercase tracking-wide hover:border-slate-700 focus:border-blue-500 focus:bg-slate-900 outline-none"
                        />
                        <input
                          type="tel"
                          inputMode="numeric"
                          value={item.telefone}
                          onChange={(e) => setLista(atualizarContatoRevisao(item.id, item.nome, e.target.value))}
                          placeholder="WhatsApp (DDD + número)"
                          maxLength={20}
                          aria-label={`WhatsApp do cliente ${item.chassi}`}
                          className="w-full min-w-0 bg-transparent border border-transparent rounded-lg px-2 py-0.5 font-mono text-xs font-bold text-slate-400 hover:border-slate-700 focus:border-blue-500 focus:bg-slate-900 outline-none"
                        />
                      </div>
                    </td>
                    <td className="px-2 py-1 align-middle">
                      {item.veiculo && (
                        <div className="text-sm font-black uppercase tracking-wide text-amber-400 truncate min-w-0" title={item.veiculo}>
                          {item.veiculo}
                        </div>
                      )}
                      <div className="flex items-center gap-1 mt-0.5">
                        <span className="font-mono text-xs font-bold text-slate-400 whitespace-nowrap">
                          {item.chassi}
                        </span>
                        <button
                          type="button"
                          onClick={() => copiarChassi(item.id, item.chassi)}
                          aria-label={chassiCopiado === item.id ? 'Chassi copiado' : 'Copiar chassi'}
                          title={chassiCopiado === item.id ? 'Chassi copiado' : 'Copiar chassi'}
                          className="p-0.5 rounded-md text-slate-500 hover:text-amber-400 transition-colors cursor-pointer active:scale-95 shrink-0"
                        >
                          {chassiCopiado === item.id ? <Check size={12} strokeWidth={3} /> : <Copy size={12} />}
                        </button>
                      </div>
                    </td>
                    <td className="px-2 py-1 align-middle whitespace-nowrap">
                      <div className="text-sm font-black text-slate-100">
                        {item.revisaoProxima !== null
                          ? `Rev. ${String(item.revisaoProxima).padStart(2, '0')} · `
                          : ''}
                        {formatarKmPtBr(item.kmAlvo)} km
                      </div>
                      <div className="text-[11px] text-slate-500 font-bold">
                        Últ. {item.ultimaAbertura} ({formatarKmPtBr(item.ultimoKm)} km)
                      </div>
                      <div className="text-[11px] text-slate-500 font-bold">
                        {item.ritmoKmPorDia != null ? `${formatarKmPorDia(item.ritmoKmPorDia)} km/dia` : ''}
                        {item.motivoPrevisao ? ` (${item.motivoPrevisao === 'ritmo' ? 'pelo ritmo' : 'pelo limite'})` : ''}
                      </div>
                    </td>
                    <td className="px-2 py-1 align-middle">
                        <input
                          type="date"
                          value={dataPtBrParaInput(item.dataPrevista)}
                          onChange={(e) => {
                            const pt = inputParaDataPtBr(e.target.value);
                            if (pt) setLista(atualizarDataPrevista(item.id, pt));
                          }}
                          aria-label={`Data prevista ${item.chassi}`}
                          title="Editar a data prevista (move o lembrete junto)"
                          className="campo-tema border border-slate-800 rounded-lg px-2 py-1 text-base font-bold text-slate-100 focus:border-amber-500 outline-none [color-scheme:dark] w-[150px]"
                        />
                    </td>
                    <td className="px-2 py-1 align-middle">
                      <div className="flex items-center justify-end gap-1 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => {
                            setNotaAberta(notaAberta === item.id ? null : item.id);
                            setRascunhoNota(item.nota ?? '');
                          }}
                          aria-label={`Nota da revisão ${item.chassi}`}
                          title="Escrever nota sobre a revisão"
                          aria-pressed={notaAberta === item.id}
                          className={`flex items-center justify-center p-2 rounded-lg transition-all border cursor-pointer active:scale-95 ${
                            item.nota?.trim()
                              ? 'bg-blue-600 hover:bg-blue-500 text-white border-blue-500'
                              : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-600'
                          }`}
                        >
                          <StickyNote size={18} />
                        </button>
                        <BotaoWhats telefone={item.telefone} />
                        {/* A hora do lembrete fica no tooltip do relógio
                            ("Lembrete em dd/mm/aaaa hh:mm") e no editor. */}
                        <BotaoRelogio
                          lembreteEm={item.lembreteEm}
                          onAbrir={() => setLembreteAberto(lembreteAberto === item.id ? null : item.id)}
                        />
                        <button
                          type="button"
                          onClick={() => excluirItem(item.id, item.chassi)}
                          aria-label={`Excluir previsão ${item.chassi}`}
                          title="Excluir previsão"
                          className="p-2 text-slate-600 hover:text-red-400 transition-colors cursor-pointer"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                  {notaAberta === item.id && (
                    <tr>
                      <td colSpan={6} className="px-3 py-2 border-b border-slate-800/50 bg-slate-900/60">
                        <div className="rounded-xl border border-slate-800 bg-slate-900 p-2 space-y-2">
                          <textarea
                            value={rascunhoNota}
                            onChange={(e) => setRascunhoNota(e.target.value)}
                            placeholder="Nota sobre a revisão…"
                            aria-label="Texto da nota da revisão"
                            rows={2}
                            maxLength={500}
                            className="w-full bg-transparent text-sm font-bold text-slate-100 outline-none resize-y placeholder:text-slate-600 min-h-[3rem]"
                          />
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`text-[10px] font-black uppercase tracking-widest mr-auto ${rascunhoNota !== (item.nota ?? '') ? 'text-amber-400' : 'text-slate-600'}`}
                            >
                              {rascunhoNota !== (item.nota ?? '') ? '● não salva' : 'Salva'}
                            </span>
                            <button
                              type="button"
                              onClick={() => setLista(atualizarNotaRevisao(item.id, rascunhoNota))}
                              aria-label="Salvar nota"
                              title="Salvar nota"
                              className="p-1.5 bg-green-600 hover:bg-green-500 text-white rounded-lg transition-all cursor-pointer active:scale-95"
                            >
                              <Check size={14} strokeWidth={3} />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                if (!rascunhoNota.trim()) return;
                                navigator.clipboard.writeText(rascunhoNota);
                                setNotaCopiada(item.id);
                                window.setTimeout(() => setNotaCopiada((c) => (c === item.id ? null : c)), 2000);
                              }}
                              aria-label={notaCopiada === item.id ? 'Nota copiada' : 'Copiar nota'}
                              title={notaCopiada === item.id ? 'Nota copiada' : 'Copiar nota'}
                              className={`p-1.5 rounded-lg transition-all cursor-pointer active:scale-95 ${
                                notaCopiada === item.id
                                  ? 'bg-green-600 text-white'
                                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800'
                              }`}
                            >
                              {notaCopiada === item.id ? <Check size={14} strokeWidth={3} /> : <Copy size={14} />}
                            </button>
                            <button
                              type="button"
                              onClick={() => setRascunhoNota('')}
                              aria-label="Limpar nota"
                              title="Limpar nota"
                              className="p-1.5 text-slate-400 hover:text-amber-400 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                            >
                              <Eraser size={14} />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                if (!window.confirm('Apagar a nota desta revisão?')) return;
                                setLista(atualizarNotaRevisao(item.id, ''));
                                setRascunhoNota('');
                                setNotaAberta(null);
                              }}
                              aria-label="Excluir nota"
                              title="Excluir nota"
                              className="p-1.5 text-slate-500 hover:text-red-400 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                  {lembreteAberto === item.id && (
                    <tr>
                      <td colSpan={6} className="px-3 py-2 border-b border-slate-800/50 bg-slate-900/60">
                        <EditorLembrete
                          inicial={item.lembreteEm}
                          obsInicial={item.observacao ?? ''}
                          temAtual={!!lembreteTxt}
                          onConfirmar={(iso, obs) => {
                            setLista(atualizarLembreteRevisao(item.id, iso, obs));
                            setLembreteAberto(null);
                          }}
                          onLimpar={() => {
                            setLista(atualizarLembreteRevisao(item.id, null));
                            setLembreteAberto(null);
                          }}
                          onFechar={() => setLembreteAberto(null)}
                        />
                      </td>
                    </tr>
                  )}
                  </React.Fragment>
                );
              })}
                </tbody>
              </table>
            </div>
          )}
        </NeonCard>
        </div>

      </div>
    </div>
  );
};

export default RevisoesApp;
