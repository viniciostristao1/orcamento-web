import React, { useEffect, useRef, useState } from 'react';
import { aplicarPrevia, calcularPrevia, construirPrevia, converterBrutoParaLista, converterListaParaBruto, criarPreviaManual, ehLinhaVazia, itensParaLista, parseListaItens, previaComOriginal, previasIguais, previaVazia, processQuote, formatCurrency, formatarValorInput, parseBrazilianNumber, recalcularComSelecao, removerItemDefinitivo, trocarPecasDaRevisao, type ItemPrevia, type PreviaOrcamento, type ResultadoLista } from '../utils/quoteLogic';
import { temTelefoneValido } from '../utils/telefone';
import { QuoteSummary } from '../types';
import NeonCard from './NeonCard';
import QuoteTable, { type AprovacaoVoto } from './QuoteTable';
import { FilePlus, Percent, Eraser, Plus, Play, Undo2 } from 'lucide-react';
import HistoryModal from './HistoryModal';
import ClearButton from './ClearButton';
import BotaoHistorico from './BotaoHistorico';
import MenuDados from './MenuDados';
import { adicionarAoHistorico, conteudoSemMarcacoes, mesmoOrcamentoAberto, restaurarRegistroHistorico, atualizarAprovacaoHistorico, atualizarChassiHistorico, atualizarConteudoHistorico, atualizarDescontoHistorico, atualizarPecasRevisaoHistorico, atualizarPreviaHistorico, listarHistorico, processQuoteDoRegistro, retratoDoResumo, votarNoRegistro, type OrcamentoSalvo } from '../utils/historico';
import SistemaCard from '../sistema/SistemaCard';
import { decidirFontePlay, type CabecalhoOrcamento } from '../sistema/extracao';
import { lerRascunho, salvarRascunho } from '../utils/rascunho';
import { lerUltimoOrcamento, salvarUltimoOrcamento } from '../utils/ultimoOrcamento';
import { lerColapsados, salvarColapsados } from '../utils/colapsados';
import { ALTURA_BOTAO_GERAR } from './alturaBotoes';
import { itensFrequentes, type ItemFrequente } from '../utils/frequentes';
import { janelaAberta, soAlt } from '../utils/atalhos';

/**
 * Foto do conteúdo de um registro do histórico (base da comparação "só mudou o chassi" e do nome
 * apagado de propósito) — usada ao abrir do histórico e, desde a v0.252, ao reabrir o app.
 */
const baseDoRegistro = (r: OrcamentoSalvo, result: QuoteSummary): Omit<OrcamentoSalvo, 'id' | 'criadoEm'> => ({
  descReparo: r.descReparo,
  orcamentoRaw: r.orcamentoRaw,
  listaAdicional: r.listaAdicional ?? '',
  ajustesManuais: r.ajustesManuais,
  revAprovadaInput: r.revAprovadaInput,
  revPecasInput: r.revPecasInput,
  desconto: r.desconto,
  parcelas: r.parcelas,
  placa: (r.placa ?? '').trim(),
  telefone: (r.telefone ?? '').trim(),
  numeroOrcamento: (r.numeroOrcamento ?? '').trim(),
  dataDoc: (r.dataDoc ?? '').trim(),
  nome: (r.nome ?? '').trim(),
  chassi: (r.chassi ?? '').trim().toUpperCase(),
  ...retratoDoResumo(result),
});

/** v0.252: Gerar de novo perderia o que foi editado direto no PNG — pergunta antes. */
const AVISO_PNG_EDITADO =
  'O documento na tela tem mudanças feitas direto no PNG que a lista não tem.\n' +
  'Gerar de novo refaz o documento pela lista e essas mudanças se perdem.\n\n' +
  'OK = gerar mesmo assim · Cancelar = voltar (o botão “Trazer as mudanças do PNG para a lista” copia o PNG para a lista).';

/** Exemplo de formato no placeholder (TAB separa nº, descrição e valor). */
const EXEMPLO_LISTA = `1\tFiltro de ar\tR$ 195,90\n2\tLimpeza de bicos\tR$ 725,95\n3\tRetifica discos\tR$ 150,00`;

/** Resumo vivo sob cada campo (conta, soma, ignoradas e inválidas com motivo). */
/** Trecho da linha crua (o aviso mostra QUAL linha é, não só o número). */
const trechoDaLinha = (texto: string, linha: number): string => {
  const t = (texto.split('\n')[linha - 1] ?? '').replace(/\s+/g, ' ').trim();
  return t.length > 42 ? `${t.slice(0, 40)}…` : t;
};

/** v0.252: itens que mais aparecem nas listas do histórico (deste navegador) — 1 clique acrescenta na lista. */
const ItensFrequentes: React.FC<{ onAdicionar: (i: ItemFrequente) => void }> = ({ onAdicionar }) => {
  const [itens, setItens] = useState<ItemFrequente[] | null>(null);
  return (
    <details>
      <summary
        onClick={() => setItens(itensFrequentes(listarHistorico()))}
        className="cursor-pointer select-none text-[11px] font-black uppercase tracking-widest text-slate-500 hover:text-slate-300"
      >
        Itens frequentes
      </summary>
      <div className="mt-2 flex flex-wrap gap-2">
        {itens !== null && itens.length === 0 && (
          <p className="text-sm text-slate-500">Aparecem aqui os itens usados em 2 ou mais orçamentos do histórico.</p>
        )}
        {itens?.map((i) => (
          <button
            key={i.descricao}
            type="button"
            onClick={() => onAdicionar(i)}
            title={`Acrescentar na lista (usado em ${i.vezes} orçamentos)`}
            className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-sm font-bold text-slate-200 hover:bg-slate-700 cursor-pointer active:scale-95"
          >
            {i.descricao} · R$ {formatCurrency(i.valor)}
          </button>
        ))}
      </div>
    </details>
  );
};

const ResumoLista: React.FC<{ res: ResultadoLista; texto?: string }> = ({ res, texto = '' }) => {
  if (res.itens.length === 0 && res.invalidas.length === 0) return null;
  return (
    <div className="space-y-0.5">
      <p className="text-xs font-bold uppercase tracking-widest text-slate-400">
        {res.itens.length} {res.itens.length === 1 ? 'item' : 'itens'} · R$ {formatCurrency(res.soma)}
        {res.ignoradas > 0 && (
          <span className="text-slate-500"> · {res.ignoradas} ignorada{res.ignoradas === 1 ? '' : 's'}</span>
        )}
      </p>
      {/* v0.251: QUAIS linhas ficaram de fora (total/cabeçalho), com o trecho — antes era só um número cinza. */}
      {res.ignoradasLinhas.slice(0, 3).map((p) => (
        <p key={`ign-${p.linha}`} data-linha-ignorada={p.motivo} className="text-xs font-bold text-amber-400/90">
          Linha {p.linha} ignorada ({p.motivo === 'total' ? 'é total, não item' : 'cabeçalho'})
          {texto ? ` — “${trechoDaLinha(texto, p.linha)}”` : ''}
        </p>
      ))}
      {res.ignoradasLinhas.length > 3 && (
        <p className="text-xs font-bold text-amber-400/90">…e mais {res.ignoradasLinhas.length - 3} ignorada(s)</p>
      )}
      {res.invalidas.slice(0, 6).map((p) => (
        <p key={p.linha} className="text-sm font-bold text-red-400">
          Linha {p.linha}: {p.motivo}{texto ? ` — “${trechoDaLinha(texto, p.linha)}”` : ''}
        </p>
      ))}
      {res.invalidas.length > 6 && (
        <p className="text-sm font-bold text-red-400">…e mais {res.invalidas.length - 6}</p>
      )}
    </div>
  );
};

interface OrcamentosAppProps {
  historicoAberto: boolean;
  onFecharHistorico: () => void;
  onAbrirHistorico: () => void;
  onIrParaSubAba: (abaId: string) => void;
  onBuscarNosDados: (termo: string, passo: 1 | -1, repor: boolean) => void;
  /** Vindo do clique no aviso: abre o histórico destacando o cartão. */
  destaqueHistoricoId?: string | null;
  /** Vez do destaque (re-clique no mesmo id rola de novo). */
  destaqueHistoricoVez?: number;
  /** v0.252: aba Orçamentos na tela (e sem cadeado) — liga os atalhos de teclado. */
  ativa?: boolean;
}

const OrcamentosApp: React.FC<OrcamentosAppProps> = ({ ativa = true, historicoAberto, onFecharHistorico, onAbrirHistorico, onIrParaSubAba, onBuscarNosDados, destaqueHistoricoId = null, destaqueHistoricoVez = 0 }) => {
  // Último orçamento em edição (localStorage local). Sem rascunho, lista vazia.
  const [rascunho] = useState(lerRascunho);
  const [listaAdicional, setListaAdicional] = useState<string>(() => rascunho?.listaAdicional ?? "");
  // Campo antigo da revisão (v0.218.0): sem estado/UI — só passa pelo
  // rascunho para não perder o dado se ele existir.
  const listaRevisaoAntiga = useRef<string>(rascunho?.listaRevisao ?? '');
  const [ajustesManuais, setAjustesManuais] = useState<string>(() => rascunho?.ajustesManuais ?? "");
  const [desconto, setDesconto] = useState<number>(() => rascunho?.desconto ?? 5);
  // v0.251: campo do desconto vazio virava NaN e o GERAR saía com "NaN" no resumo: vazio = 0%.
  const descontoValido = Number.isFinite(desconto) ? desconto : 0;
  // v0.240: DESC. e VALOR LÍQUIDO só aparecem depois do play do RESUMO LÍQUIDO.
  // Guarda o que foi calculado (percentual + totais usados); fica "desatualizado"
  // quando o percentual do campo ou os totais de peças/serviços mudam depois.
  const [descCalc, setDescCalc] = useState<{
    percentual: number;
    totalPecasGeral: number;
    totalServicosGeral: number;
    valorDescontoTotal: number;
    valorLiquidoFinal: number;
  } | null>(null);
  const [parcelas, setParcelas] = useState<number>(() => rascunho?.parcelas ?? 6);
  const [placa, setPlaca] = useState<string>(() => rascunho?.placa ?? "");
  const [telefone, setTelefone] = useState<string>(() => rascunho?.telefone ?? "");
  const [nome, setNome] = useState<string>(() => rascunho?.nome ?? "");
  // Chassi do veículo (card do sistema; extraído do PDF/print, editável).
  const [chassi, setChassi] = useState<string>(() => rascunho?.chassi ?? "");
  // Cabeçalho do orçamento do sistema (card 3): nº e data do documento.
  const [numero, setNumero] = useState<string>(() => rascunho?.numero ?? "");
  const [dataDoc, setDataDoc] = useState<string>(() => rascunho?.dataDoc ?? "");
  // Texto em revisão no card do sistema: se os campos estiverem vazios na hora
  // do play, vale o que já foi extraído (sem obrigar o clique em "Usar").
  const [revDesc, setRevDesc] = useState('');
  const [revDados, setRevDados] = useState('');
  // Revisão fresca (extração nova ainda não usada) + listas sujas (edição manual):
  // o gerar prefere a revisão fresca com listas intactas (decidirFontePlay).
  const revNonce = useRef(0);
  const revNonceUsed = useRef(0);
  const listasSujas = useRef(false);
  // Último documento gerado: reabre o app já com o visual do orçamento na tela.
  const [ultimo] = useState(lerUltimoOrcamento);
  // "+" apertado: o próximo Gerar cria registro novo em vez de atualizar o aberto.
  // v0.252: o estado vai junto com o último documento (fechar e reabrir o app não esquece o "+").
  const proximoEhNovoRef = useRef(ultimo?.novoPendente === true);
  const [proximoNovo, setProximoNovo] = useState(ultimo?.novoPendente === true);
  const marcarProximoNovo = (v: boolean) => {
    proximoEhNovoRef.current = v;
    setProximoNovo(v);
  };
  const [summary, setSummary] = useState<QuoteSummary | null>(() => ultimo?.summary ?? null);
  const [selecionados, setSelecionados] = useState<Set<number>>(() => new Set(ultimo?.selecionados ?? []));
  // Prévia interativa do documento (edição direta: textos, valores, linhas
  // excluídas/adicionadas, revisão + a versão original do PDF para o voltar).
  const [previa, setPrevia] = useState<PreviaOrcamento | null>(() => ultimo?.previa ?? null);
  // Registro aberto do histórico (id + data + retrato do conteúdo): regerar
  // mudando SÓ o chassi atualiza o registro no lugar (sem mudar a data);
  // qualquer outra mudança segue o fluxo normal (novo registro).
  const registroAbertoRef = useRef<{ id: string; criadoEm: string; base: Omit<OrcamentoSalvo, 'id' | 'criadoEm'> } | null>(null);
  // Registro do último documento ao reabrir o app (o voto ainda marca ele).
  const idUltimoRef = useRef<string | undefined>(ultimo?.registroId);
  // Textos convertidos que geraram o documento em tela (votar V/X regrava o
  // registro com eles, sem reconverter — preserva ids/textos byte a byte).
  const textosBaseRef = useRef<{ desc: string; dados: string } | null>(null);
  // Registro do histórico referente ao documento em tela + aprovação (V/X).
  const [aprovacao, setAprovacao] = useState<AprovacaoVoto | null>(null);
  // Toasts fora do `ui-compacta` (mesmo padrão do Desfazer dos Dados): linha
  // apagada de vez (com Desfazer ~6s) + aviso rápido do orçamento manual.
  const [avisoRapido, setAvisoRapido] = useState<string | null>(null);
  const [desfazerApagar, setDesfazerApagar] = useState<{ item: ItemPrevia; indice: number; rotulo: string } | null>(null);
  const timerAviso = useRef<number | null>(null);
  const timerDesfazer = useRef<number | null>(null);
  // v0.252: Gerar de novo sobrescreveu o registro aberto → 10 s para "Desfazer" (volta registro e
  // documento como estavam) ou "Salvar como novo" (o anterior volta e o gerado vira outro registro).
  const [desfazerSobrescrita, setDesfazerSobrescrita] = useState<{
    rotulo: string;
    /** O registro como estava antes do Gerar, e a posição dele na lista. */
    registro: OrcamentoSalvo;
    indice: number;
    /** A tela como estava (documento, prévia, marcação, voto, desconto calculado, vínculo, textos). */
    tela: {
      summary: QuoteSummary | null;
      previa: PreviaOrcamento | null;
      selecionados: Set<number>;
      aprovacao: AprovacaoVoto | null;
      descCalc: typeof descCalc;
      aberto: typeof registroAbertoRef.current;
      textosBase: { desc: string; dados: string } | null;
    };
  } | null>(null);
  const timerSobrescrita = useRef<number | null>(null);
  useEffect(() => () => {
    if (timerAviso.current) window.clearTimeout(timerAviso.current);
    if (timerDesfazer.current) window.clearTimeout(timerDesfazer.current);
    if (timerSobrescrita.current) window.clearTimeout(timerSobrescrita.current);
  }, []);
  const mostrarAviso = (msg: string) => {
    if (timerAviso.current) window.clearTimeout(timerAviso.current);
    setAvisoRapido(msg);
    timerAviso.current = window.setTimeout(() => setAvisoRapido(null), 3500);
  };
  const fecharSobrescrita = () => {
    if (timerSobrescrita.current) window.clearTimeout(timerSobrescrita.current);
    setDesfazerSobrescrita(null);
  };
  const fecharDesfazerApagar = () => {
    if (timerDesfazer.current) window.clearTimeout(timerDesfazer.current);
    setDesfazerApagar(null);
  };

  // Estados locais para os inputs de texto para permitir digitação livre (como vírgulas e pontos)
  const [revAprovadaInput, setRevAprovadaInput] = useState<string>(() => rascunho?.revAprovadaInput ?? "1766,23");
  const [revPecasInput, setRevPecasInput] = useState<string>(() => rascunho?.revPecasInput ?? "1000,00");
  // Recolhimento das 4 áreas (DESCRIÇÃO, DADOS, AJUSTE, RESUMO): só o cabeçalho
  // aparece; o conteúdo continua no estado (recolher nunca apaga o digitado).
  const [colapsados, setColapsados] = useState(lerColapsados);
  useEffect(() => {
    salvarColapsados(colapsados);
  }, [colapsados]);

  // Salva o rascunho enquanto o usuário edita (reabre com o que estava fazendo).
  useEffect(() => {
    salvarRascunho({ listaAdicional, listaRevisao: listaRevisaoAntiga.current, ajustesManuais, revAprovadaInput, revPecasInput, desconto, parcelas, placa, telefone, numero, dataDoc, nome, chassi });
  }, [listaAdicional, ajustesManuais, revAprovadaInput, revPecasInput, desconto, parcelas, placa, telefone, numero, dataDoc, nome, chassi]);

  // Mantém o último documento gerado salvo (inclusive a marcação dos itens e a prévia).
  useEffect(() => {
    if (summary) salvarUltimoOrcamento({ summary, selecionados: [...selecionados], previa: previa ?? undefined, registroId: registroAbertoRef.current?.id ?? idUltimoRef.current, ...(proximoNovo ? { novoPendente: true } : {}) });
  }, [summary, selecionados, previa, proximoNovo]);

  // v0.252: reabrir o app com o último documento na tela religa o registro dele — Gerar de novo
  // SOBRESCREVE em vez de duplicar (antes o vínculo se perdia ao recarregar e o ajuste virava outro registro).
  useEffect(() => {
    if (proximoEhNovoRef.current || registroAbertoRef.current || !idUltimoRef.current) return;
    const r = listarHistorico().find((x) => x.id === idUltimoRef.current);
    if (!r) return;
    registroAbertoRef.current = { id: r.id, criadoEm: r.criadoEm, base: baseDoRegistro(r, processQuoteDoRegistro(r)) };
    setAprovacao(r.aprovacao ?? null);
  }, []);

  // Sem prévia com documento (último antigo): a 1ª geração é a atual.
  useEffect(() => {
    if (summary && !previa) {
      setPrevia(previaComOriginal(construirPrevia(summary.items, summary.revisaoAprovada)));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [summary]);

  /** Gera o documento a partir da lista colada (CLAUDE). */
  const gerarDasListas = (opcoes: { comoNovo?: boolean } = {}) => {
    // Fonte (decidirFontePlay): revisão fresca + listas intactas = vale a
    // revisão (convertida para a lista A; anexar o 2º orçamento + gerar dá o
    // 2º sem o "Usar"); edição nas listas vence sempre; vazio dos dois lados
    // = alerta.
    const fonte = decidirFontePlay({
      descCampo: listaAdicional,
      dadosCampo: listaAdicional,
      revDesc,
      revDados,
      camposSujos: listasSujas.current,
      revisaoFresca: revNonce.current !== revNonceUsed.current,
    });
    let textoA = listaAdicional;
    if (fonte.usouRevisao) {
      // Alinha a lista com o que foi somado (a próxima vez vale a lista).
      textoA = converterBrutoParaLista(fonte.desc, fonte.dados);
      setListaAdicional(textoA);
      revNonceUsed.current = revNonce.current;
      listasSujas.current = false;
    } else if (!textoA.trim() && (fonte.desc.trim() || fonte.dados.trim())) {
      // Lista vazia: vale a revisão pendente (convertida para a lista).
      textoA = converterBrutoParaLista(fonte.desc, fonte.dados);
      if (textoA.trim()) setListaAdicional(textoA);
    }
    const resA = parseListaItens(textoA);
    // Nada colado: avisa em vez de sair em silêncio
    // (sem aviso o usuário acha que "não gerou": sem scroll e sem imagem).
    if (resA.itens.length === 0 && resA.invalidas.length === 0) {
      alert(
        'Cole a lista de itens em CLAUDE — ou anexe o PDF/print no card do sistema.',
      );
      return;
    }
    // Linhas com problema não descartam em silêncio: lista e pede confirmação.
    const probs = resA.invalidas.map((p) => `Linha ${p.linha}: ${p.motivo} — “${trechoDaLinha(textoA, p.linha)}”`);
    if (probs.length > 0) {
      const detalhe = probs.slice(0, 6).join('\n') + (probs.length > 6 ? `\n…e mais ${probs.length - 6}` : '');
      if (!window.confirm(`Linhas com problema:\n${detalhe}\n\nGerar com as ${resA.itens.length} válidas?`)) return;
    }
    // O Total Revisão é só manual (como antes do CLAUDE): a lista não o altera.
    const { desc, dados } = converterListaParaBruto(resA.itens);
    processarComTextos(desc, dados, parseBrazilianNumber(revAprovadaInput), textoA, opcoes);
  };

  /**
   * Núcleo da geração: soma os textos convertidos (lista nova, verbos
   * mantidos), salva no histórico e mostra o documento. Vale para o GERAR
   * e a reabertura manual.
   * v0.252: `comoNovo` (Ctrl+Shift+Enter) grava o gerado como orçamento NOVO, sem tocar no aberto.
   */
  const processarComTextos = (desc: string, dados: string, revAprovNum: number, textoA: string, opcoes: { comoNovo?: boolean } = {}) => {
    const finalRevPecas = parseBrazilianNumber(revPecasInput);

    const result = processQuote(desc, dados, revAprovNum, finalRevPecas, descontoValido, parcelas, ajustesManuais, { manterVerbos: true, oxiLiteral: true });

    // Histórico local (localStorage): salva a cada geração.
    const novo: Omit<OrcamentoSalvo, 'id' | 'criadoEm'> = {
      descReparo: desc,
      orcamentoRaw: dados,
      listaAdicional: textoA,
      // OXI literal daqui em diante (registros antigos não têm a flag e expandem).
      oxiLiteral: true,
      ajustesManuais,
      revAprovadaInput: formatCurrency(revAprovNum),
      revPecasInput,
      desconto: descontoValido,
      parcelas,
      placa: placa.trim(),
      telefone: telefone.trim(),
      numeroOrcamento: numero.trim(),
      dataDoc: dataDoc.trim(),
      nome: nome.trim(),
      chassi: chassi.trim().toUpperCase(),
      ...retratoDoResumo(result),
    };

    // "+" apertado (ou PDF novo) e "Gerar como novo" (Ctrl+Shift+Enter): registro novo em vez de atualizar o aberto.
    const comoNovo = opcoes.comoNovo === true;
    const criarNovo = comoNovo || proximoEhNovoRef.current;
    // Regerou o registro aberto mudando SÓ o chassi (ex.: lançou o chassi num
    // orçamento antigo)? Atualiza no lugar, sem mudar a data e sem duplicar.
    // `oxiLiteral` fica de fora da comparação (é marca da época de geração).
    const aberto = registroAbertoRef.current;
    const soChassi =
      !criarNovo &&
      aberto !== null &&
      (Object.keys(novo) as (keyof typeof novo)[]).every((k) => k === 'chassi' || k === 'oxiLiteral' || novo[k] === aberto.base[k]);
    // Manual vazio em tela ("Novo orçamento manual"): o 1º Gerar preenche o registro aberto no lugar.
    const manualVazio = !soChassi && aberto !== null && previa !== null && previaVazia(previa);
    // Orçamento ABERTO (mesmo cliente): Gerar de novo sobrescreve o registro (v0.249/v0.250).
    const todos = listarHistorico();
    const existente = !soChassi && !manualVazio && !criarNovo && aberto !== null ? todos.find((r) => r.id === aberto.id) : undefined;
    const sobrescreve = existente !== undefined && mesmoOrcamentoAberto(existente, novo, todos);
    // v0.252: o PNG tem edições feitas direto nele que a lista não tem — refazer pela lista as perderia.
    if (
      sobrescreve &&
      previa?.original &&
      !previasIguais(previa, previa.original) &&
      !previasIguais(previa, construirPrevia(result.items, result.revisaoAprovada)) &&
      !window.confirm(AVISO_PNG_EDITADO)
    ) {
      return;
    }

    // Daqui em diante a geração vale: consome o "+", fecha os "Desfazer" antigos e guarda os textos
    // que geraram o documento (o votar V/X os reutiliza).
    marcarProximoNovo(false);
    fecharSobrescrita();
    fecharDesfazerApagar();
    const textosAntes = textosBaseRef.current;
    textosBaseRef.current = { desc, dados };
    // Normaliza o Total Revisão exibido igual ao salvo (anti-duplicado do Nº).
    const revAprovTexto = formatCurrency(revAprovNum);
    if (revAprovTexto !== revAprovadaInput) setRevAprovadaInput(revAprovTexto);

    if (soChassi) {
      if ((novo.chassi ?? '') !== (aberto.base.chassi ?? '')) {
        const atualizados = atualizarChassiHistorico(aberto.id, novo.chassi ?? '');
        setAprovacao(atualizados.find((r) => r.id === aberto.id)?.aprovacao ?? null);
        registroAbertoRef.current = { ...aberto, base: { ...novo } };
      } else {
        // Nada mudou: só mostra de novo (sem duplicar, sem tocar na data).
        setAprovacao(listarHistorico().find((r) => r.id === aberto.id)?.aprovacao ?? null);
      }
      // O documento mostra a data/hora do registro (não a de agora) e mantém
      // a marcação de itens atual (não zera os desmarcados). A prévia segue
      // valendo (mesmos textos do PDF) sobre o resultado recalculado.
      // v0.251: a data do registro é a da última versão do conteúdo (atualizadoEm), se houver.
      const dataRegistro = listarHistorico().find((r) => r.id === aberto.id)?.atualizadoEm ?? aberto.criadoEm;
      if (previa) {
        const sincronizado = aplicarPrevia({ ...result, currentTime: dataRegistro }, previa);
        setSummary(sincronizado);
      } else {
        setSummary({ ...result, currentTime: dataRegistro });
      }
      setTimeout(() => { document.getElementById('result-section')?.scrollIntoView({ behavior: 'smooth' }); }, 150);
      return;
    }

    // Manual vazio em tela (botão "+"): preenche o registro aberto no lugar,
    // sem duplicar no histórico.
    if (manualVazio && aberto !== null) {
      // v0.251: o registro guarda a data do documento (o vazio pode ter sido criado dias antes) e sobe ao topo.
      const salvos = atualizarConteudoHistorico(aberto.id, { ...novo, atualizadoEm: result.currentTime }, { paraOTopo: true });
      registroAbertoRef.current = { ...aberto, base: { ...novo } };
      setSummary(result);
      setDescCalc(null);
      setSelecionados(new Set(result.items.map((i) => i.id)));
      const fresca = previaComOriginal(construirPrevia(result.items, result.revisaoAprovada));
      setPrevia(fresca);
      atualizarPreviaHistorico(aberto.id, fresca, retratoDoResumo(result));
      setAprovacao(salvos.find((r) => r.id === aberto.id)?.aprovacao ?? null);
      setTimeout(() => { document.getElementById('result-section')?.scrollIntoView({ behavior: 'smooth' }); }, 150);
      return;
    }

    // v0.249: regerar o orçamento ABERTO (mesmo cliente) atualiza o registro no lugar,
    // sem duplicar no histórico (qualquer ajuste, inclusive trocar nome/telefone). Id, data e marcações (cor, chamado, lembrete) ficam;
    // se o conteúdo mudou, a aprovação V/P/X e os itens não realizados valem só para
    // a versão anterior e são limpos. v0.252: com 10 s para "Desfazer" ou "Salvar como novo".
    if (sobrescreve && existente !== undefined && aberto !== null) {
      // v0.252: foto do que havia antes (registro, posição na lista e tela), para o "Desfazer".
      const indiceAntes = todos.findIndex((r) => r.id === existente.id);
      const telaAntes = { summary, previa, selecionados, aprovacao, descCalc, aberto, textosBase: textosAntes };
      const mudouConteudo =
        (existente.listaAdicional ?? '') !== (novo.listaAdicional ?? '') ||
        existente.revAprovadaInput !== novo.revAprovadaInput ||
        existente.revPecasInput !== novo.revPecasInput ||
        existente.ajustesManuais !== novo.ajustesManuais ||
        // Registro antigo salvo com o campo vazio guarda `null` (NaN no JSON): vale 0%, não é mudança.
        (Number.isFinite(existente.desconto) ? existente.desconto : 0) !== novo.desconto ||
        existente.parcelas !== novo.parcelas;
      // v0.251: conteúdo novo = versão nova do documento, com a data de AGORA (a validade de
      // 10 dias conta dela — antes saía a data antiga e o PNG chegava vencido ao cliente) e o
      // registro sobe para o topo. Só identificação (nome/telefone…) mantém a data do documento.
      const agora = new Date().toLocaleString('pt-BR');
      const fusao = {
        ...novo,
        // Nome vazio: se o campo nem foi mexido (já vazio no último Gerar), vale o que foi
        // dado no histórico; se foi apagado de propósito, fica vazio.
        nome: novo.nome || (aberto.base.nome ? '' : existente.nome ?? ''),
        ...(mudouConteudo ? { naoRealizados: undefined, atualizadoEm: agora } : {}),
      };
      atualizarConteudoHistorico(aberto.id, fusao, { paraOTopo: mudouConteudo });
      if (mudouConteudo) atualizarAprovacaoHistorico(aberto.id, undefined);
      registroAbertoRef.current = { ...aberto, base: { ...fusao } };
      const dataDocumento = mudouConteudo ? agora : existente.atualizadoEm ?? aberto.criadoEm;
      const doc = { ...result, currentTime: dataDocumento };
      setSummary(doc);
      setDescCalc(null);
      setSelecionados(new Set(result.items.map((i) => i.id)));
      const fresca = previaComOriginal(construirPrevia(result.items, result.revisaoAprovada));
      setPrevia(fresca);
      atualizarPreviaHistorico(aberto.id, fresca, retratoDoResumo(result));
      setAprovacao(mudouConteudo ? null : existente.aprovacao ?? null);
      if (fusao.nome && fusao.nome !== nome) setNome(fusao.nome);
      // v0.252: 10 s para desfazer (ou guardar o gerado como OUTRO orçamento).
      const quem = (fusao.nome || fusao.placa || '').trim();
      if (timerSobrescrita.current) window.clearTimeout(timerSobrescrita.current);
      setDesfazerSobrescrita({
        rotulo: quem ? `Orçamento de ${quem} atualizado` : 'Orçamento atualizado',
        registro: existente,
        indice: indiceAntes,
        tela: telaAntes,
      });
      timerSobrescrita.current = window.setTimeout(() => setDesfazerSobrescrita(null), 10000);
      setTimeout(() => { document.getElementById('result-section')?.scrollIntoView({ behavior: 'smooth' }); }, 150);
      return;
    }

    // Registro novo ("+", PDF novo, "Gerar como novo" ou Nº de outro registro).
    // v0.252: "como novo" com Nº que já é de outro registro → a cópia vai SEM o Nº (Nº = chave única).
    const nNovo = (novo.numeroOrcamento ?? '').trim();
    const semNumero = comoNovo && nNovo !== '' && todos.some((r) => (r.numeroOrcamento ?? '').trim() === nNovo);
    const novoFinal = semNumero ? { ...novo, numeroOrcamento: '' } : novo;
    if (semNumero) setNumero('');
    setSummary(result);
    setDescCalc(null); // documento novo: desconto só depois do play
    setSelecionados(new Set(result.items.map((i) => i.id))); // começa com todos marcados
    // 1ª geração: a prévia interativa nasce das listas (original guardado p/ voltar).
    const fresca = previaComOriginal(construirPrevia(result.items, result.revisaoAprovada));
    setPrevia(fresca);

    // v0.251: o registro guarda a MESMA data do documento (novo nasce com ela; juntou num existente = atualizadoEm).
    const salvos = adicionarAoHistorico(novoFinal, comoNovo, result.currentTime);
    registroAbertoRef.current = { id: salvos[0].id, criadoEm: salvos[0].criadoEm, base: { ...novoFinal } };
    atualizarPreviaHistorico(salvos[0].id, fresca, retratoDoResumo(result));
    // Reprocessou registro já marcado? Mostra a marca de volta.
    setAprovacao(salvos[0].aprovacao ?? null);
    if (comoNovo) mostrarAviso(semNumero ? 'Salvo como orçamento novo — sem o Nº, que ficou com o anterior' : 'Salvo como orçamento novo');
    setTimeout(() => { document.getElementById('result-section')?.scrollIntoView({ behavior: 'smooth' }); }, 150);
  };

  // Reabre um orçamento do histórico na tela (recalcula a partir dos textos).
  // Zera a revisão pendente: o contexto agora é o registro aberto.
  const abrirDoHistorico = (r: OrcamentoSalvo) => {
    onFecharHistorico();
    const result = processQuoteDoRegistro(r);
    // Textos que geraram o doc (o votar V/X os reutiliza sem reconverter).
    textosBaseRef.current = { desc: r.descReparo ?? '', dados: r.orcamentoRaw ?? '' };
    // Prévia salva (edições diretas). Sem ela é registro antigo: monta a
    // partir do recálculo, mas SEM original (voltar desabilitado, sem quebrar).
    const aberta: PreviaOrcamento =
      r.previa ?? { ...construirPrevia(result.items, result.revisaoAprovada), original: null };
    // Listas: as do registro; sem elas (antigo), reconstrói da prévia para
    // continuar editável no formato novo.
    setListaAdicional(r.listaAdicional ?? itensParaLista(aberta.itens.filter((i) => !i.excluido)));
    setAjustesManuais(r.ajustesManuais);
    setRevAprovadaInput(r.revAprovadaInput);
    setRevPecasInput(r.revPecasInput);
    setDesconto(r.desconto);
    setParcelas(r.parcelas);
    setPlaca(r.placa ?? '');
    setTelefone(r.telefone ?? '');
    setNome(r.nome ?? '');
    setChassi(r.chassi ?? '');
    setNumero(r.numeroOrcamento ?? '');
    setDataDoc(r.dataDoc ?? '');
    setAprovacao(r.aprovacao ?? null);
    setRevDesc('');
    setRevDados('');
    revNonceUsed.current = revNonce.current;
    listasSujas.current = false;
    marcarProximoNovo(false);
    fecharSobrescrita();
    setPrevia(aberta);
    // Foto do conteúdo (para a regeração só-com-chassi não mudar a data).
    registroAbertoRef.current = { id: r.id, criadoEm: r.criadoEm, base: baseDoRegistro(r, result) };
    // O documento mostra a data/hora de quando o orçamento foi criado
    // (a do histórico), não a de agora — a prévia editada vale sobre ele.
    // v0.251: a data do documento é a da última versão do conteúdo (atualizadoEm), se houver.
    const comData = { ...result, currentTime: r.atualizadoEm ?? r.criadoEm };
    setSummary(aplicarPrevia(comData, aberta));
    setDescCalc(null);
    // Restaura a marcação salva (registros da aba "Não Realizados"); linhas
    // excluídas na prévia ficam fora da marcação.
    const excluidos = new Set(aberta.itens.filter((i) => i.excluido).map((i) => i.id));
    const desmarcados = new Set(r.naoRealizados ?? []);
    setSelecionados(
      new Set(
        aplicarPrevia(comData, aberta).items
          .map((i) => i.id)
          .filter((id) => !desmarcados.has(id) && !excluidos.has(id)),
      ),
    );
    setTimeout(() => { document.getElementById('result-section')?.scrollIntoView({ behavior: 'smooth' }); }, 150);
  };

  // V/P/X do documento (sempre salvam): V aprova com a marcação atual (tudo feito
  // = Aprovados; algum desmarcado = Parcial); P marca parcial com os itens como
  // estão; X risca tudo, marca não aprovado e salva. Clicar no mesmo limpa a
  // marca (salvando também).
  // V com NADA marcado aprova tudo (degenerado "zero aprovados" ia para Não
  // Aprovados sem Parcial — igual ao V inline do histórico).
  const votarAprovacao = (v: AprovacaoVoto | undefined) => {
    if (!visivel || !summary) return;
    const nadaMarcado = v === 'aprovado' && selecionados.size === 0 && visivel.items.length > 0;
    const sel = nadaMarcado ? new Set(visivel.items.map((i) => i.id)) : selecionados;
    if (nadaMarcado) setSelecionados(sel);
    const desmarcados =
      v === 'naoAprovado'
        ? visivel.items.map((i) => i.id)
        : visivel.items.filter((i) => !sel.has(i.id)).map((i) => i.id);
    if (v === 'naoAprovado') setSelecionados(new Set());
    setAprovacao(v ?? null);
    const base = recalcularComSelecao(
      summary,
      v === 'naoAprovado' ? new Set<number>() : sel,
    );
    // v0.231: o voto marca o registro que está na tela (gerado, aberto do
    // histórico ou manual), com o conteúdo congelado da geração. Antes, sem
    // Nº (CLAUDE), qualquer campo mexido depois de gerar criava uma CÓPIA.
    const idTela = registroAbertoRef.current?.id ?? idUltimoRef.current;
    if (idTela) {
      const ok = votarNoRegistro(idTela, v, desmarcados, retratoDoResumo(base), previa ?? null, {
        telefone, nome, placa, chassi,
      });
      if (ok) return;
    }
    // Registro da tela apagado do histórico: salva como antes (novo/fundido).
    // Textos que geraram o documento (sem reconverter: preserva o registro
    // byte a byte, inclusive os ids de registros antigos).
    const textos = textosBaseRef.current ?? converterListaParaBruto(parseListaItens(listaAdicional).itens);
    const salvos = adicionarAoHistorico({
      descReparo: textos.desc,
      orcamentoRaw: textos.dados,
      listaAdicional,
      oxiLiteral: true,
      ajustesManuais,
      revAprovadaInput,
      revPecasInput,
      desconto: descontoValido,
      parcelas,
      placa: placa.trim(),
      telefone: telefone.trim(),
      numeroOrcamento: numero.trim(),
      dataDoc: dataDoc.trim(),
      nome: nome.trim(),
      chassi: chassi.trim().toUpperCase(),
      naoRealizados: desmarcados,
      ...retratoDoResumo(base),
    });
    atualizarAprovacaoHistorico(salvos[0].id, v);
    // O voto também carrega a prévia atual (edições não se perdem no V/X).
    if (previa) {
      atualizarPreviaHistorico(salvos[0].id, previa, retratoDoResumo(base));
    }
  };

  // Marca/desmarca um item: os totais refletem só os marcados.
  const alternarItem = (id: number) => {
    const s = new Set(selecionados);
    if (s.has(id)) {
      s.delete(id);
    } else {
      s.add(id);
    }
    if (previa && summary) {
      persistirPrevia(previa, summary, s);
    } else {
      setSelecionados(s);
    }
  };

  /**
   * Peças na Revisão (no RESUMO LÍQUIDO): com documento na tela, recalcula o
   * resumo na hora (mesma fórmula do gerar) e grava no registro da tela.
   * TOTAL/PNG não mudam. Sem documento, só guarda o valor para o próximo gerar.
   */
  const mudarPecasRevisao = (texto: string) => {
    setRevPecasInput(texto);
    if (!summary) return;
    const novo = trocarPecasDaRevisao(summary, parseBrazilianNumber(texto));
    setSummary(novo);
    const ret = retratoDoResumo(recalcularComSelecao(novo, selecionados));
    const totais = {
      totalPecasGeral: ret.totalPecasGeral,
      totalServicosGeral: ret.totalServicosGeral,
      valorDescontoTotal: ret.valorDescontoTotal,
      valorLiquidoFinal: ret.valorLiquidoFinal,
    };
    const aberto = registroAbertoRef.current;
    const id = aberto?.id ?? idUltimoRef.current;
    if (id) atualizarPecasRevisaoHistorico(id, texto, totais);
    if (aberto) registroAbertoRef.current = { ...aberto, base: { ...aberto.base, revPecasInput: texto, ...totais } };
  };

  /**
   * Play do RESUMO LÍQUIDO (v0.240): calcula DESC. e VALOR LÍQUIDO com o
   * percentual do campo — mesma fórmula do gerar (`recalcularComSelecao`).
   * O percentual passa a valer no resumo e no registro da tela (histórico,
   * relatório e voto ficam coerentes com o que está na tela); itens, revisão,
   * TOTAL e PNG não mudam.
   */
  const calcularDesconto = () => {
    if (!summary || !Number.isFinite(desconto)) return;
    const novo = { ...summary, descontoPercentual: desconto };
    const calc = recalcularComSelecao(novo, selecionados);
    setSummary(novo);
    setDescCalc({
      percentual: desconto,
      totalPecasGeral: calc.totalPecasGeral,
      totalServicosGeral: calc.totalServicosGeral,
      valorDescontoTotal: calc.valorDescontoTotal,
      valorLiquidoFinal: calc.valorLiquidoFinal,
    });
    const ret = retratoDoResumo(calc);
    const totais = {
      totalPecasGeral: ret.totalPecasGeral,
      totalServicosGeral: ret.totalServicosGeral,
      valorDescontoTotal: ret.valorDescontoTotal,
      valorLiquidoFinal: ret.valorLiquidoFinal,
    };
    const aberto = registroAbertoRef.current;
    const id = aberto?.id ?? idUltimoRef.current;
    if (id) atualizarDescontoHistorico(id, desconto, totais);
    if (aberto) registroAbertoRef.current = { ...aberto, base: { ...aberto.base, desconto, ...totais } };
  };

  /**
   * Grava uma edição da prévia: atualiza o estado, sincroniza o resumo (para o
   * RESUMO LÍQUIDO, o relatório e o V/X continuarem coerentes) e salva no
   * histórico SÓ o registro desse orçamento (id/data intactos + retrato novo).
   */
  const persistirPrevia = (
    nova: PreviaOrcamento,
    baseSummary: QuoteSummary,
    sel: Set<number>,
  ) => {
    const sincronizado = aplicarPrevia(baseSummary, nova);
    const calc = calcularPrevia(nova, sel);
    const retrato = {
      ...retratoDoResumo(recalcularComSelecao(sincronizado, sel)),
      totalGeral: calc.totalGeralPrevia,
      numItens: nova.itens.filter((i) => !i.excluido).length,
    };
    setPrevia(nova);
    setSummary(sincronizado);
    setSelecionados(sel);
    const id = registroAbertoRef.current?.id;
    if (id) atualizarPreviaHistorico(id, nova, retrato);
  };

  /** Edição direta na prévia (descrição, valor ou revisão): salva na hora. */
  const editarPrevia = (fn: (p: PreviaOrcamento) => PreviaOrcamento) => {
    if (!previa || !summary) return;
    const nova: PreviaOrcamento = {
      ...previa,
      itens: previa.itens.map((i) => ({ ...i })),
      original: previa.original,
    };
    persistirPrevia(fn(nova), summary, selecionados);
  };

  const editarDescricaoPrevia = (id: number, descricao: string) => {
    editarPrevia((p) => {
      const item = p.itens.find((i) => i.id === id);
      if (item) item.descricao = descricao;
      return p;
    });
  };

  const editarValorPrevia = (id: number, valor: number) => {
    editarPrevia((p) => {
      const item = p.itens.find((i) => i.id === id);
      if (item) item.valor = valor;
      return p;
    });
  };

  const editarRevisaoPrevia = (valor: number) => {
    editarPrevia((p) => ({ ...p, revisaoAprovada: valor }));
  };

  const excluirLinhaPrevia = (id: number) => {
    if (!previa || !summary) return;
    const nova: PreviaOrcamento = {
      ...previa,
      itens: previa.itens.map((i) => (i.id === id ? { ...i, excluido: true } : { ...i })),
      original: previa.original,
    };
    const sel = new Set(selecionados);
    sel.delete(id);
    persistirPrevia(nova, summary, sel);
  };

  const restaurarLinhaPrevia = (id: number) => {
    if (!previa || !summary) return;
    const nova: PreviaOrcamento = {
      ...previa,
      itens: previa.itens.map((i) => (i.id === id ? { ...i, excluido: false } : { ...i })),
      original: previa.original,
    };
    const sel = new Set(selecionados);
    sel.add(id);
    persistirPrevia(nova, summary, sel);
  };

  /** Segundo ×: apaga a linha DE VEZ (fora do array), com Desfazer ~6s. */
  const apagarLinhaDefinitiva = (id: number) => {
    if (!previa || !summary) return;
    const indice = previa.itens.findIndex((i) => i.id === id);
    if (indice < 0) return;
    const item = previa.itens[indice];
    const rotulo = item.descricao.trim() ? `Linha "${item.descricao.trim().toUpperCase()}"` : `Linha ${indice + 1}`;
    const nova: PreviaOrcamento = { ...removerItemDefinitivo(previa, id), original: previa.original };
    const sel = new Set(selecionados);
    sel.delete(id);
    persistirPrevia(nova, summary, sel);
    // Desfazer reinsere na posição original como excluída (volta ao "–").
    // v0.252: um aviso por vez no mesmo lugar — o "Desfazer" do Gerar de novo sai.
    fecharSobrescrita();
    if (timerDesfazer.current) window.clearTimeout(timerDesfazer.current);
    setDesfazerApagar({ item: { ...item }, indice, rotulo });
    timerDesfazer.current = window.setTimeout(() => setDesfazerApagar(null), 6000);
  };

  const desfazerApagarLinha = () => {
    if (!desfazerApagar || !previa || !summary) return;
    const { item, indice } = desfazerApagar;
    const itens = previa.itens.map((i) => ({ ...i }));
    itens.splice(Math.min(indice, itens.length), 0, { ...item, excluido: true });
    const nova: PreviaOrcamento = { ...previa, itens, original: previa.original };
    const sel = new Set(selecionados);
    sel.delete(item.id);
    persistirPrevia(nova, summary, sel);
    if (timerDesfazer.current) window.clearTimeout(timerDesfazer.current);
    setDesfazerApagar(null);
  };

  /** Botão "+": abre um orçamento manual limpo (só o item 1, vazio). */
  // v0.245: traz de volta o último orçamento gerado (o mais recente do histórico):
  // campos do CLAUDE, itens e prévia. Útil depois da borracha / de um novo manual.
  // Só pergunta se houver lista digitada na tela que ainda não virou orçamento.
  const voltarAoUltimo = () => {
    const mostra = (msg: string) => {
      if (timerAviso.current) window.clearTimeout(timerAviso.current);
      setAvisoRapido(msg);
      timerAviso.current = window.setTimeout(() => setAvisoRapido(null), 3500);
    };
    const historico = listarHistorico();
    const ultimoReg = historico[0];
    if (!ultimoReg) { mostra('Ainda não há orçamento no histórico'); return; }
    const idTela = registroAbertoRef.current?.id ?? idUltimoRef.current;
    const naTela = historico.find((r) => r.id === idTela);
    const digitado = listaAdicional.trim();
    if (digitado && digitado !== (naTela?.listaAdicional ?? '').trim()
      && !window.confirm('Há uma lista digitada na tela que ainda não virou orçamento. Trazer o último orçamento e descartar essa lista?')) return;
    abrirDoHistorico(ultimoReg);
    mostra('Último orçamento recuperado');
  };

  // v0.252: "Desfazer" da sobrescrita — o registro volta como estava (conteúdo, data, marcações e posição) e a
  // tela volta ao documento de antes; os campos (lista, nome…) ficam como estão, para corrigir e gerar de novo.
  const desfazerSobrescritaAgora = () => {
    const s = desfazerSobrescrita;
    if (!s) return;
    fecharSobrescrita();
    restaurarRegistroHistorico(s.registro, s.indice);
    setSummary(s.tela.summary);
    setPrevia(s.tela.previa);
    setSelecionados(s.tela.selecionados);
    setAprovacao(s.tela.aprovacao);
    setDescCalc(s.tela.descCalc);
    registroAbertoRef.current = s.tela.aberto;
    textosBaseRef.current = s.tela.textosBase;
    mostrarAviso('Orçamento voltou como estava');
  };

  // v0.252: o anterior volta como estava e o gerado vira OUTRO orçamento (data de agora; Nº de outro registro sai).
  const salvarSobrescritaComoNovo = () => {
    const s = desfazerSobrescrita;
    if (!s) return;
    fecharSobrescrita();
    const atual = listarHistorico().find((r) => r.id === s.registro.id);
    restaurarRegistroHistorico(s.registro, s.indice);
    if (!atual) return;
    const conteudo = conteudoSemMarcacoes(atual);
    const n = (conteudo.numeroOrcamento ?? '').trim();
    const semNumero = n !== '' && listarHistorico().some((r) => (r.numeroOrcamento ?? '').trim() === n);
    const final = semNumero ? { ...conteudo, numeroOrcamento: '' } : conteudo;
    const agora = new Date().toLocaleString('pt-BR');
    const salvos = adicionarAoHistorico(final, true, agora);
    const base = registroAbertoRef.current?.base ?? final;
    registroAbertoRef.current = { id: salvos[0].id, criadoEm: salvos[0].criadoEm, base: semNumero ? { ...base, numeroOrcamento: '' } : base };
    if (semNumero) setNumero('');
    setAprovacao(null);
    setSummary((d) => (d ? { ...d, currentTime: agora } : d));
    mostrarAviso(semNumero ? 'Salvo como orçamento novo — sem o Nº, que ficou com o anterior' : 'Salvo como orçamento novo — o anterior voltou como estava');
  };

  // v0.252: copia o que está no PNG (itens que valem + revisão aprovada) para a lista do CLAUDE.
  const trazerMudancasDoPng = () => {
    if (!previa) return;
    const base = registroAbertoRef.current?.base.listaAdicional;
    if (base !== undefined && listaAdicional.trim() !== '' && listaAdicional.trim() !== base.trim()
      && !window.confirm('A lista tem mudanças que ainda não foram geradas. Trocar a lista pelo que está no PNG?')) return;
    setListaAdicional(itensParaLista(previa.itens.filter((i) => !i.excluido && !ehLinhaVazia(i))));
    setRevAprovadaInput(formatCurrency(previa.revisaoAprovada || 0));
    listasSujas.current = true;
    mostrarAviso('Lista atualizada com o que está no PNG');
  };

  // v0.252: item frequente do histórico → acrescenta no fim da lista.
  const adicionarItemFrequente = (i: ItemFrequente) => {
    const linha = `${i.descricao}\tR$ ${formatCurrency(i.valor)}`;
    setListaAdicional((t) => (t.trim() ? `${t.replace(/\s+$/, '')}\n${linha}` : linha));
    listasSujas.current = true;
  };

  /** "+" do CLAUDE (Alt+N). */
  const novoOrcamento = () => {
    fecharSobrescrita();
    // v0.249: começa um orçamento NOVO — limpa tudo do cliente/orçamento
    // anterior: lista, revisão (aprovada + peças), ajuste, nome, WhatsApp,
    // placa, chassi, Nº e data (Nº/chassi/placa/nome que sobravam faziam o
    // novo orçamento SOBRESCREVER o anterior no histórico, que junta por Nº).
    // Também zera a extração pendente do PDF (senão o Gerar com a lista vazia
    // refazia o orçamento antigo). Desconto e parcelas ficam (ajuste do usuário).
    setListaAdicional('');
    setRevAprovadaInput('');
    setRevPecasInput('');
    setAjustesManuais('');
    setNome('');
    setTelefone('');
    setPlaca('');
    setChassi('');
    setNumero('');
    setDataDoc('');
    setRevDesc('');
    setRevDados('');
    revNonceUsed.current = revNonce.current;
    listasSujas.current = false;
    // O próximo Gerar cria registro NOVO (não atualiza o anterior, que segue
    // em tela com o voto V/X apontando para ele).
    marcarProximoNovo(true);
  };

  const novoOrcamentoManual = () => {
    // Tudo já está salvo (histórico + último + rascunho): abre direto. Só
    // avisa quando havia documento com conteúdo em tela; vazio não avisa.
    if (previa && !previaVazia(previa)) {
      if (timerAviso.current) window.clearTimeout(timerAviso.current);
      setAvisoRapido('Orçamento anterior salvo no histórico');
      timerAviso.current = window.setTimeout(() => setAvisoRapido(null), 3500);
    }
    marcarProximoNovo(false);
    fecharSobrescrita();
    const fresca = previaComOriginal(criarPreviaManual());
    const agora = new Date().toLocaleString('pt-BR');
    const doc: QuoteSummary = {
      items: [{ id: 1, description: '', pecasValue: 0, servicosValue: 0, value: 0 }],
      totalOrcamento: 0,
      revisaoAprovada: 0,
      totalGeral: 0,
      numParcelas: 6,
      valorParcela: 0,
      currentTime: agora,
      totalPecasGeral: 0,
      totalServicosGeral: 0,
      valorDescontoTotal: 0,
      valorLiquidoFinal: 0,
      descontoPercentual: 5,
    };
    // Contato zerado (nome/telefone digitados vão ao doc/histórico, não ao PNG).
    setDesconto(5);
    setParcelas(6);
    setRevAprovadaInput('0,00');
    setRevPecasInput('0,00');
    setListaAdicional('');
    setNumero('');
    setDataDoc('');
    setPlaca('');
    setNome('');
    setChassi('');
    setTelefone('');
    setAprovacao(null);
    setSummary(doc);
    setDescCalc(null);
    setSelecionados(new Set([1]));
    setPrevia(fresca);
    // Registro próprio no histórico (sempre novo, mesmo vazio) + prévia.
    const novo: Omit<OrcamentoSalvo, 'id' | 'criadoEm'> = {
      descReparo: '',
      orcamentoRaw: '',
      listaAdicional: '',
      oxiLiteral: true,
      ajustesManuais: '',
      revAprovadaInput: '0,00',
      revPecasInput: '0,00',
      desconto: 5,
      parcelas: 6,
      placa: '',
      telefone: '',
      numeroOrcamento: '',
      dataDoc: '',
      nome: '',
      chassi: '',
      manual: true,
      ...retratoDoResumo(doc),
    };
    const salvos = adicionarAoHistorico(novo, true);
    registroAbertoRef.current = { id: salvos[0].id, criadoEm: salvos[0].criadoEm, base: { ...novo } };
    atualizarPreviaHistorico(salvos[0].id, fresca, retratoDoResumo(doc));
    setTimeout(() => { document.getElementById('result-section')?.scrollIntoView({ behavior: 'smooth' }); }, 150);
  };

  const adicionarLinhaPrevia = () => {
    if (!previa || !summary) return;
    const proximoId = previa.itens.reduce((m, i) => Math.max(m, i.id), 0) + 1;
    const nova: PreviaOrcamento = {
      ...previa,
      itens: [...previa.itens.map((i) => ({ ...i })), { id: proximoId, descricao: '', valor: 0, excluido: false }],
      original: previa.original,
    };
    const sel = new Set(selecionados);
    sel.add(proximoId);
    persistirPrevia(nova, summary, sel);
  };

  /** Volta à 1ª versão gerada do PDF (textos, valores, linhas, caixinhas, revisão). */
  const voltarOriginalPrevia = () => {
    if (!previa?.original || !summary) return;
    if (!window.confirm('Desfazer todas as edições manuais desse orçamento e voltar à versão gerada do PDF?')) return;
    const orig = previa.original;
    const ids = new Set(orig.itens.map((i) => i.id));
    const nova: PreviaOrcamento = {
      itens: orig.itens.map((i) => ({ ...i })),
      revisaoAprovada: orig.revisaoAprovada,
      original: previa.original,
    };
    // Linhas adicionadas pelo "+" saem junto (não existiam no PDF).
    const sincronizado = {
      ...aplicarPrevia(summary, nova),
      items: aplicarPrevia(summary, nova).items.filter((i) => ids.has(i.id)),
    };
    const sel = new Set(orig.itens.map((i) => i.id));
    persistirPrevia(nova, sincronizado, sel);
  };

  // v0.252: atalhos da aba (ligados só com a aba na tela e sem cadeado; com janela por cima, quietos).
  const atalhoRef = useRef<(e: KeyboardEvent) => void>(() => {});
  useEffect(() => {
    atalhoRef.current = (e: KeyboardEvent) => {
      if (e.repeat || e.defaultPrevented) return;
      if (soAlt(e) && e.code === 'KeyH') {
        e.preventDefault();
        if (historicoAberto) onFecharHistorico();
        else onAbrirHistorico();
        return;
      }
      if (historicoAberto || janelaAberta()) return;
      const alvo = e.target as HTMLElement | null;
      if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key === 'Enter') {
        // Editando uma célula do PNG: o Enter é dela.
        if (alvo && typeof alvo.closest === 'function' && alvo.closest('#printable-quote')) return;
        e.preventDefault();
        gerarDasListas(e.shiftKey ? { comoNovo: true } : {});
      } else if (soAlt(e) && e.code === 'KeyN') {
        e.preventDefault();
        novoOrcamento();
      } else if (soAlt(e) && e.code === 'KeyV') {
        e.preventDefault();
        voltarAoUltimo();
      }
    };
  });
  useEffect(() => {
    if (!ativa) return;
    const aoTeclar = (e: KeyboardEvent) => atalhoRef.current(e);
    document.addEventListener('keydown', aoTeclar);
    return () => document.removeEventListener('keydown', aoTeclar);
  }, [ativa]);

  const visivel = summary ? recalcularComSelecao(summary, selecionados) : null;
  // Desconto calculado no play, mas peças/serviços ou o percentual mudaram depois.
  const descDesatualizado =
    descCalc !== null &&
    visivel !== null &&
    (descCalc.percentual !== desconto ||
      descCalc.totalPecasGeral !== visivel.totalPecasGeral ||
      descCalc.totalServicosGeral !== visivel.totalServicosGeral);
  // Resumo vivo do campo (conta, soma, inválidas) — parse puro, barato.
  const resumoA = parseListaItens(listaAdicional);
  // v0.252: o PNG tem edições feitas direto nele que a lista não tem? (some quando a lista já reflete o PNG)
  const pngTemMudancas =
    summary !== null &&
    previa !== null &&
    previa.original !== null &&
    !previasIguais(previa, previa.original) &&
    !previasIguais(previa, {
      itens: resumoA.itens.map((it, i) => ({ id: i + 1, descricao: it.descricao, valor: it.valor, excluido: false })),
      revisaoAprovada: parseBrazilianNumber(revAprovadaInput),
    });

  // Cabeçalho extraído do PDF/print: nº e data preenchem os próprios campos;
  // PLACA, NOME, CHASSI e TELEFONE são escritos/sobrescritos (só quando veio conteúdo).
  const aplicarCabecalho = (c: CabecalhoOrcamento) => {
    if (c.numero.trim()) setNumero(c.numero.trim());
    if (c.data.trim()) setDataDoc(c.data.trim());
    if (c.placa.trim()) setPlaca(c.placa.trim());
    if (c.nome.trim()) setNome(c.nome.trim());
    if (c.chassi.trim()) setChassi(c.chassi.trim().toUpperCase());
    if (c.telefone.trim()) setTelefone(c.telefone.trim());
  };

  return (
    <>
      <div id="grade-orcamentos" className="grid grid-cols-1 xl:grid-cols-[124px_minmax(0,.85fr)_404px] xl:justify-center gap-8">
          {/* MENU DADOS: lateral esquerda, fixo no topo ao rolar. */}
          <aside className="min-w-0 xl:sticky xl:top-24 self-start print:hidden ui-compacta">
            <MenuDados onIr={onIrParaSubAba} onBuscar={onBuscarNosDados} />
          </aside>
          <div className="min-w-0 space-y-6 print:hidden ui-compacta-centro">
            {/* v0.242: coluna do centro a 90% do tamanho anterior (zoom .675 = .75 × .9). CLAUDE no topo da coluna (acima do sistema). */}
            <NeonCard
              title="CLAUDE"
              borderColor="blue-600"
              compact
              collapsible
              defaultOpen={true}
              actions={
                // data-botao-escuro: no tema Colheita os 5 botões do cabeçalho do
                // CLAUDE usam o escuro do tema (pedido de 10/12/2026; index.css).
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={novoOrcamento}
                    aria-label="Limpar tudo para novo orçamento"
                    title="Novo orçamento: limpa lista, revisão, nome, WhatsApp, placa, chassi, Nº e data (desconto e parcelas ficam) — Alt+N"
                    data-botao-escuro
                    className="flex items-center justify-center p-3 bg-violet-600 hover:bg-violet-500 text-white rounded-xl transition-all shadow-2xl cursor-pointer active:scale-95"
                  >
                    <Plus size={18} />
                  </button>
                  <button
                    type="button"
                    onClick={novoOrcamentoManual}
                    aria-label="Novo orçamento manual"
                    title="Novo orçamento manual (limpo, só com o item 1)"
                    data-botao-escuro
                    className="flex items-center justify-center p-3 bg-violet-600 hover:bg-violet-500 text-white rounded-xl transition-all shadow-2xl cursor-pointer active:scale-95"
                  >
                    <FilePlus size={18} />
                  </button>
                  {/* v0.235: mesmo botão/ação do Histórico do SISTEMA. */}
                  <BotaoHistorico onClick={onAbrirHistorico} escuro />
                  <button
                    type="button"
                    onClick={voltarAoUltimo}
                    aria-label="Voltar ao último orçamento"
                    title="Voltar ao último orçamento (traz de volta os dados e o documento do último gerado) — Alt+V"
                    data-botao-escuro
                    className="flex items-center justify-center p-3 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl transition-all border border-slate-700 cursor-pointer active:scale-95"
                  >
                    <Undo2 size={18} />
                  </button>
                  <ClearButton
                    onClick={() => {
                      // Zera revisão, peças e ajuste; desconto, parcelas, placa,
                      // telefone e nome ficam (mesmo comportamento da borracha
                      // do antigo card APROVADO E DESCONTO).
                      setRevAprovadaInput('');
                      setRevPecasInput('');
                      setAjustesManuais('');
                    }}
                    label="Limpar revisão, peças e ajuste"
                    escuro
                  />
                </div>
              }
            >
              <div className="space-y-4">
                {/* v0.236: WhatsApp + Revisão aprovada + Parcelas numa fileira só
                    (card mais baixo). WhatsApp com largura para 11 dígitos —
                    "(51) 99999-0000" pede 209px; Revisão "12.345,67" pede 161px;
                    Parcelas na largura do rótulo (70px → 88px). v0.240: o Desconto
                    em Peças (%) foi para o RESUMO LÍQUIDO (era a 3ª coluna, 172px).
                    Em tela pequena volta a 2 por linha. WhatsApp não sai no PNG. */}
                <div className="grid grid-cols-2 md:grid-cols-[minmax(150px,1.3fr)_minmax(212px,1.3fr)_minmax(164px,1fr)_88px] gap-2">
                  <div className="space-y-1 col-span-2 md:col-span-1">
                    <label className="block whitespace-nowrap text-[11px] font-black uppercase text-slate-500 tracking-widest">Nome do cliente</label>
                    <input
                      type="text"
                      value={nome}
                      onChange={(e) => setNome(e.target.value.toUpperCase())}
                      placeholder="NOME"
                      maxLength={60}
                      aria-label="Nome do cliente"
                      className="w-full campo-tema border border-slate-800 rounded-xl px-4 py-2.5 text-xl font-black text-white focus:border-emerald-500 outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block whitespace-nowrap text-[11px] font-black uppercase text-slate-500 tracking-widest">WhatsApp do cliente</label>
                    <input
                      type="tel"
                      inputMode="numeric"
                      value={telefone}
                      onChange={(e) => setTelefone(e.target.value)}
                      placeholder="51 99999-9999"
                      maxLength={20}
                      aria-label="Telefone do cliente (WhatsApp)"
                      className="w-full campo-tema border border-slate-800 rounded-xl px-4 py-2.5 text-xl font-black text-white focus:border-emerald-500 outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block whitespace-nowrap text-[11px] font-black uppercase text-slate-500 tracking-widest">Revisão aprovada</label>
                    <div className="relative">
                      <input
                        type="text"
                        className="w-full campo-tema border border-slate-800 rounded-xl px-4 py-2.5 pr-10 text-xl font-black text-white focus:border-emerald-500 outline-none"
                        value={revAprovadaInput}
                        onChange={(e) => setRevAprovadaInput(e.target.value)}
                        onPaste={(e) => {
                          const colado = e.clipboardData.getData('text');
                          if (colado) {
                            e.preventDefault();
                            setRevAprovadaInput(formatarValorInput(colado));
                          }
                        }}
                        onBlur={(e) => setRevAprovadaInput(formatarValorInput(e.target.value))}
                        placeholder="0,00"
                        aria-label="Revisão aprovada (R$)"
                      />
                      <button
                        type="button"
                        onClick={() => setRevAprovadaInput('')}
                        aria-label="Limpar Revisão aprovada"
                        title="Limpar Revisão aprovada"
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-slate-600 hover:text-red-400 transition-colors cursor-pointer"
                      >
                        <Eraser size={16} />
                      </button>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="block whitespace-nowrap text-[11px] font-black uppercase text-slate-500 tracking-widest">Parcelas</label>
                    <select aria-label="Parcelas" className="w-full campo-tema border border-slate-800 rounded-xl px-4 py-2.5 text-xl font-black text-white focus:border-blue-500 outline-none appearance-none" value={parcelas} onChange={(e) => setParcelas(parseInt(e.target.value))}>
                      {[1, 2, 3, 4, 5, 6, 8, 10, 12].map(n => <option key={n} value={n} className="bg-slate-900">{n}x</option>)}
                    </select>
                  </div>
                </div>
                {telefone.trim() !== '' && !temTelefoneValido(telefone) && (
                  <p className="-mt-2 text-sm font-bold text-red-400">
                    Telefone incompleto — use DDD + número (ex.: 51 99999-9999).
                  </p>
                )}
                <div className="space-y-1">
                  <label className="text-[11px] font-black uppercase text-slate-500 tracking-widest">Itens do adicional (nº ⇥ descrição ⇥ valor)</label>
                  <textarea
                    aria-label="Itens do adicional"
                    className="w-full h-[216px] campo-tema border border-slate-800 rounded-2xl p-6 text-lg font-mono leading-relaxed focus:border-blue-600 outline-none resize-none overflow-x-auto whitespace-pre scrollbar-hide"
                    value={listaAdicional}
                    onChange={(e) => { setListaAdicional(e.target.value); listasSujas.current = true; }}
                    placeholder={EXEMPLO_LISTA}
                    wrap="off"
                  />
                  <ResumoLista res={resumoA} texto={listaAdicional} />
                  {pngTemMudancas && (
                    <div data-png-editado className="flex flex-wrap items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2">
                      <span className="text-sm font-bold text-amber-300">O PNG tem mudanças que a lista não tem.</span>
                      <button
                        type="button"
                        onClick={trazerMudancasDoPng}
                        className="rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-black uppercase tracking-wider text-black hover:bg-amber-400 cursor-pointer active:scale-95"
                      >
                        Trazer as mudanças do PNG para a lista
                      </button>
                    </div>
                  )}
                  <ItensFrequentes onAdicionar={adicionarItemFrequente} />
                </div>
                <button
                  onClick={() => gerarDasListas()}
                  type="button"
                  aria-label="Gerar orçamento"
                  title="Gerar orçamento da lista — Ctrl+Enter (Ctrl+Shift+Enter = salvar como orçamento novo)"
                  className={`w-full ${ALTURA_BOTAO_GERAR} bg-blue-600 hover:bg-blue-500 text-white font-black rounded-xl shadow-2xl transition-all flex items-center justify-center active:scale-[0.98] cursor-pointer`}
                >
                  GERAR ORÇAMENTO
                </button>
              </div>
            </NeonCard>

            {/* RESUMO LÍQUIDO (v0.241): na coluna do centro, entre o CLAUDE e o SISTEMA;
                TOTAL PEÇAS, TOTAL SERVIÇOS, DESC. e VALOR LÍQUIDO numa linha só
                (2 por linha só em tela pequena). */}
            {visivel && (
              <NeonCard
                title="RESUMO LÍQUIDO"
                borderColor="#10b981"
                compact
                collapsible
                aberto={!colapsados.resumo}
                onAlternar={() => setColapsados((c) => ({ ...c, resumo: !c.resumo }))}
              >
                <div className="space-y-2">
                  {/* v0.232: Peças na Revisão mora aqui (1º item do resumo);
                      editar recalcula os valores abaixo na hora (sem regerar). */}
                  {/* v0.240: Peças na Revisão ocupa a linha; o Desconto em Peças (%) fica
                      estreito à direita (172px = largura do rótulo). Só vale no play. */}
                  <div className="grid grid-cols-[minmax(0,1fr)_172px] gap-2">
                  <div className="space-y-1 min-w-0">
                    <label className="block whitespace-nowrap text-[11px] font-black uppercase text-slate-500 tracking-widest">Peças na Revisão (R$)</label>
                    <div className="relative">
                      <input
                        type="text"
                        className="w-full campo-tema border border-slate-800 rounded-xl px-4 py-2 pr-10 text-xl font-black text-white focus:border-emerald-500 outline-none"
                        value={revPecasInput}
                        aria-label="Peças na Revisão (R$)"
                        onChange={(e) => mudarPecasRevisao(e.target.value)}
                        onPaste={(e) => {
                          const colado = e.clipboardData.getData('text');
                          if (colado) {
                            e.preventDefault();
                            mudarPecasRevisao(formatarValorInput(colado));
                          }
                        }}
                        onBlur={(e) => mudarPecasRevisao(formatarValorInput(e.target.value))}
                        placeholder="0,00"
                      />
                      <button
                        type="button"
                        onClick={() => mudarPecasRevisao('')}
                        aria-label="Limpar Peças na Revisão"
                        title="Limpar Peças na Revisão"
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-slate-600 hover:text-red-400 transition-colors cursor-pointer"
                      >
                        <Eraser size={16} />
                      </button>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="block whitespace-nowrap text-[11px] font-black uppercase text-slate-500 tracking-widest">Desconto em Peças (%)</label>
                    <div className="relative">
                      <input
                        type="number"
                        aria-label="Desconto em Peças (%)"
                        className="w-full campo-tema border border-slate-800 rounded-xl px-4 py-2 pr-10 text-xl font-black text-amber-500 focus:border-amber-500 outline-none"
                        value={Number.isFinite(desconto) ? desconto : ''}
                        onChange={(e) => setDesconto(parseFloat(e.target.value))}
                      />
                      <Percent size={18} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-700" />
                    </div>
                  </div>
                  </div>
                  {/* v0.237: números na fonte de CONTEÚDO do tema (sem serifa), com
                      algarismos alinhados e tabulares. A fonte de título (Fraunces nos
                      temas serifados) desenha dígitos old-style e a versão embutida não
                      tem lnum/tnum — trocar a fonte é o único jeito de alinhar. */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <div className="px-3 py-2 bg-slate-950 rounded-2xl border border-slate-800 text-center">
                      <span className="text-[10px] font-black text-slate-500 uppercase block mb-0.5">Total Peças</span>
                      <span className="font-[family-name:var(--tema-fonte-conteudo)] lining-nums tabular-nums text-xl font-black text-slate-100">{formatCurrency(visivel.totalPecasGeral)}</span>
                    </div>
                    <div className="px-3 py-2 bg-slate-950 rounded-2xl border border-slate-800 text-center">
                      <span className="text-[10px] font-black text-slate-500 uppercase block mb-0.5">Total Serviços</span>
                      <span className="font-[family-name:var(--tema-fonte-conteudo)] lining-nums tabular-nums text-xl font-black text-slate-100">{formatCurrency(visivel.totalServicosGeral)}</span>
                    </div>
                    {/* v0.240: DESC. e VALOR LÍQUIDO só depois do play (traço antes);
                        esmaecidos + "recalcular" quando peças, itens, revisão ou o % mudam. */}
                    <div className={`px-3 py-2 bg-slate-950 rounded-2xl border border-emerald-900/40 text-center ${descDesatualizado ? 'opacity-50' : ''}`} data-desatualizado={descDesatualizado ? 'sim' : undefined}>
                      <span className="text-[10px] font-black text-emerald-500 uppercase block mb-0.5">Desc. ({descCalc ? descCalc.percentual : Number.isFinite(desconto) ? desconto : '—'}%)</span>
                      <span className="font-[family-name:var(--tema-fonte-conteudo)] lining-nums tabular-nums text-xl font-black text-emerald-400">{descCalc ? `- ${formatCurrency(descCalc.valorDescontoTotal)}` : '—'}</span>
                    </div>
                    <div className={`px-3 py-2 bg-blue-600/10 rounded-2xl border border-blue-500/30 text-center ${descDesatualizado ? 'opacity-50' : ''}`} data-desatualizado={descDesatualizado ? 'sim' : undefined}>
                      <span className="text-[10px] font-black text-blue-400 uppercase block mb-0.5 underline">Valor Líquido</span>
                      <span className="font-[family-name:var(--tema-fonte-conteudo)] lining-nums tabular-nums text-xl font-black text-blue-400">{descCalc ? formatCurrency(descCalc.valorLiquidoFinal) : '—'}</span>
                    </div>
                  </div>
                  {descDesatualizado && (
                    <p className="text-[11px] font-black uppercase tracking-widest text-amber-400 text-center">
                      Desatualizado — recalcular (play)
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={calcularDesconto}
                    disabled={!Number.isFinite(desconto)}
                    aria-label="Calcular desconto"
                    title={Number.isFinite(desconto) ? 'Calcular desconto e valor líquido' : 'Digite o percentual do desconto'}
                    className={`w-full ${ALTURA_BOTAO_GERAR} bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-xl shadow-2xl transition-all flex items-center justify-center active:scale-[0.98] cursor-pointer`}
                  >
                    <Play size={28} fill="currentColor" />
                  </button>
                </div>
              </NeonCard>
            )}

            <SistemaCard
              numero={numero}
              dataDoc={dataDoc}
              onNumero={setNumero}
              onDataDoc={setDataDoc}
              onCabecalho={aplicarCabecalho}
              telefone={telefone}
              nome={nome}
              placa={placa}
              onTelefone={setTelefone}
              onNome={setNome}
              onPlaca={setPlaca}
              chassi={chassi}
              onChassi={setChassi}
              onLimparContato={() => {
                setPlaca('');
                setTelefone('');
                setNome('');
                setChassi('');
              }}
              onLimparValores={() => {
                setRevAprovadaInput('');
                setRevPecasInput('');
                setAjustesManuais('');
                setListaAdicional('');
              }}
              onAbrirHistorico={onAbrirHistorico}
              revDesc={revDesc}
              revDados={revDados}
              onRevDesc={setRevDesc}
              onRevDados={setRevDados}
              onRevisaoInicial={(v) => setRevAprovadaInput(formatarValorInput(v))}
              onExtraido={() => {
                // Extração nova: revisão fresca e listas intactas de novo.
                revNonce.current += 1;
                listasSujas.current = false;
                // PDF/print novo = outro orçamento: o próximo Gerar cria registro novo.
                marcarProximoNovo(true);
              }}
              onUsarLista={(lista) => {
                if (lista.trim()) setListaAdicional(lista);
                revNonceUsed.current = revNonce.current;
                listasSujas.current = false;
              }}
              descRecolhido={colapsados.descricao}
              dadosRecolhido={colapsados.dados}
              onAlternarDesc={() => setColapsados((c) => ({ ...c, descricao: !c.descricao }))}
              onAlternarDados={() => setColapsados((c) => ({ ...c, dados: !c.dados }))}
              sistemaRecolhido={colapsados.sistema}
              onAlternarSistema={() => setColapsados((c) => ({ ...c, sistema: !c.sistema }))}
            />

          </div>

          {/* Coluna da direita: pilha com largura única. */}
          <div className="min-w-0">
            {/* Pilha com largura única (prévia = AJUSTES = RESUMO). v0.236:
                386 → 404px (18px tirados da coluna do CLAUDE). v0.238 subiu para
                457px e o usuário pediu de volta os 404px (v0.239); o MENU DADOS
                ficou em 124px e o centro (CLAUDE) ganhou a sobra. */}
            <div className="flex flex-col gap-4 min-w-0 xl:w-[404px]">
            {/* Saída (botões + prévia) no topo da coluna direita. O id mantém
                o scroll pós-gerar e as regras de impressão. */}
            <div id="result-section" className="min-w-0">
              {!visivel && (
                // Sem documento em tela (perfil novo): atalho para o manual limpo.
                // Só tela (print:hidden) — nunca entra no PNG.
                <div className="w-full flex flex-col items-center gap-3 py-10 print:hidden">
                  <p className="text-sm font-bold uppercase tracking-widest text-slate-500">
                    Nenhum orçamento em tela — processe um ou comece um manual
                  </p>
                  <button
                    type="button"
                    onClick={novoOrcamentoManual}
                    aria-label="Novo orçamento manual"
                    title="Novo orçamento manual (limpo, só com o item 1)"
                    className="flex items-center justify-center bg-violet-600 hover:bg-violet-500 text-white p-4 rounded-xl transition-all shadow-lg active:scale-95 group cursor-pointer"
                  >
                    <Plus size={24} className="group-hover:scale-110 transition-transform" />
                  </button>
                </div>
              )}
              {visivel && (
                <div className="w-full">
                  <QuoteTable
                    summary={visivel}
                    previa={previa}
                    numParcelas={parcelas}
                    selecionados={selecionados}
                    onToggleItem={alternarItem}
                    onEditarDescricao={editarDescricaoPrevia}
                    onEditarValor={editarValorPrevia}
                    onEditarRevisao={editarRevisaoPrevia}
                    onExcluirItem={excluirLinhaPrevia}
                    onRestaurarItem={restaurarLinhaPrevia}
                    onApagarItem={apagarLinhaDefinitiva}
                    onAdicionarItem={adicionarLinhaPrevia}
                    onVoltarOriginal={voltarOriginalPrevia}
                    aprovacao={aprovacao}
                    onMarcarAprovacao={votarAprovacao}
                    telefone={telefone}
                    atalhos={ativa && !historicoAberto}
                  />
                </div>
              )}
            </div>

            {/* Demais cards da pilha (fora da impressão e do zoom da prévia). */}
            <div className="flex flex-col gap-4 min-w-0 print:hidden ui-compacta">
            {/* Ajustes Manuais abaixo da prévia (mesma largura);
                o campo mostra só 3 linhas (rows=3). */}
            <NeonCard
              title="AJUSTE (ID VALOR)"
              borderColor="#f59e0b"
              compact
              collapsible
              aberto={!colapsados.ajuste}
              onAlternar={() => setColapsados((c) => ({ ...c, ajuste: !c.ajuste }))}
              actions={<ClearButton onClick={() => setAjustesManuais('')} />}
            >
              <textarea
                rows={2}
                aria-label="Ajuste manual"
                className="w-full campo-tema border border-slate-800 rounded-2xl p-4 text-amber-500 font-mono text-lg focus:border-amber-500 outline-none resize-none"
                placeholder="Ex: 1 50,00"
                value={ajustesManuais}
                onChange={(e) => setAjustesManuais(e.target.value)}
              />
            </NeonCard>
            </div>

            </div>
          </div>
        </div>

      <HistoryModal
        aberto={historicoAberto}
        onFechar={onFecharHistorico}
        onAbrir={abrirDoHistorico}
        destaqueId={destaqueHistoricoId}
        destaqueVez={destaqueHistoricoVez}
      />

      {/* Toasts fora do `ui-compacta` (zoom não encolhe o fixo). */}
      {desfazerSobrescrita && (
        <div className="fixed left-1/2 bottom-6 -translate-x-1/2 z-[200] flex items-center gap-4 bg-slate-900 border border-slate-700 rounded-2xl px-5 py-3 shadow-2xl max-w-[92vw]">
          <span className="text-sm font-bold text-slate-200 truncate">{desfazerSobrescrita.rotulo}</span>
          <button type="button" onClick={desfazerSobrescritaAgora} className="shrink-0 text-sm font-black uppercase tracking-widest text-blue-400 hover:text-blue-300 cursor-pointer">
            Desfazer
          </button>
          <button type="button" onClick={salvarSobrescritaComoNovo} className="shrink-0 text-sm font-black uppercase tracking-widest text-emerald-400 hover:text-emerald-300 cursor-pointer">
            Salvar como novo
          </button>
        </div>
      )}
      {desfazerApagar && (
        <div className="fixed left-1/2 bottom-6 -translate-x-1/2 z-[200] flex items-center gap-4 bg-slate-900 border border-slate-700 rounded-2xl px-5 py-3 shadow-2xl max-w-[92vw]">
          <span className="text-sm font-bold text-slate-200 truncate">
            {desfazerApagar.rotulo} apagada
          </span>
          <button
            type="button"
            onClick={desfazerApagarLinha}
            className="shrink-0 text-sm font-black uppercase tracking-widest text-blue-400 hover:text-blue-300 cursor-pointer"
          >
            Desfazer
          </button>
        </div>
      )}
      {avisoRapido && (
        <div className="fixed left-1/2 bottom-20 -translate-x-1/2 z-[200] flex items-center gap-4 bg-slate-900 border border-slate-700 rounded-2xl px-5 py-3 shadow-2xl max-w-[92vw]">
          <span className="text-sm font-bold text-slate-200 truncate">
            {avisoRapido}
          </span>
        </div>
      )}
    </>
  );
};

export default OrcamentosApp;
