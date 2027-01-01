import React, { useEffect, useRef, useState } from 'react';
import { CalendarDays, CircleDot, FileText, Lock, Plus, Table2, Wrench, type LucideIcon } from 'lucide-react';
import MenuDados from './components/MenuDados';
import OrcamentosApp, { type AcoesOrcamento } from './components/OrcamentosApp';
import TireFlyerApp from './tire/TireFlyerApp';
import DadosApp from './dados/DadosApp';
import RevisoesApp from './revisoes/RevisoesApp';
import CalendarioApp from './calendario/CalendarioApp';
import ConfiguracoesTema from './components/ConfiguracoesTema';
import Bloqueio from './components/Bloqueio';
import SinoLembretes from './components/SinoLembretes';
import AvisosArmazenamento from './components/AvisosArmazenamento';
import NotasGerais from './components/NotasGerais';
import LembreteHistorico from './components/LembreteHistorico';
import { atualizarLembreteHistorico } from './utils/historico';
import { atualizarLembreteFlyer } from './tire/utils/historicoFlyer';
import {
  LEMBRETES_EVENTO,
  avisarLembretesMudaram,
  listarLembretesVencidos,
  type LembreteVencido,
  type OrigemLembrete,
} from './utils/lembretes';
import { RotulosProvider, useRotulos } from './components/RotulosContext';
import { aplicarTema, lerTemaSalvo, TEMA_KEY, type Tema } from './utils/tema';
import { iniciarPonte } from './utils/ponte';
import { VERSAO } from './utils/versao';
import logoToyota from './assets/logo_toyota.png';

type Aba = 'orcamentos' | 'pneus' | 'dados' | 'revisoes' | 'calendario';

const ABAS: { id: Aba; label: string; icone: LucideIcon }[] = [
  { id: 'orcamentos', label: 'Orçamentos', icone: FileText },
  { id: 'pneus', label: 'Tire Flyer', icone: CircleDot },
  { id: 'dados', label: 'Dados', icone: Table2 },
  { id: 'revisoes', label: 'Revisões', icone: Wrench },
  { id: 'calendario', label: 'Calendário', icone: CalendarDays },
];

const AppInterno: React.FC = () => {
  const [aba, setAba] = useState<Aba>('orcamentos');
  const [historicoAberto, setHistoricoAberto] = useState(false);
  const [tema, setTema] = useState<Tema>(lerTemaSalvo);
  const { rotulos, renomearAba } = useRotulos();
  const [abaEditando, setAbaEditando] = useState<string | null>(null);
  const [nomeAba, setNomeAba] = useState('');
  // Lembretes vencidos dos históricos (orçamentos + flyer + revisões) e
  // rápidos: uma caixinha por vencido, numa faixa no alto da página.
  const [lembretes, setLembretes] = useState<LembreteVencido[]>(() => listarLembretesVencidos());
  // Caixinhas dispensadas no X (só escondem; voltam se a lista mudar).
  const [dispensados, setDispensados] = useState<string[]>([]);
  // Clique no aviso: abre o histórico no cartão em questão (não gera na tela).
  const [irParaHistorico, setIrParaHistorico] = useState<{ origem: OrigemLembrete; id: string; vez: number } | null>(null);
  // Pedido de abertura do sino vindo das caixinhas (rápido = ver; relógio = reprogramar).
  const [sinoAbertura, setSinoAbertura] = useState<{ vez: number; chave: string; modo: 'ver' | 'reprogramar' } | null>(null);

  useEffect(() => {
    const recarregar = () => {
      const atual = listarLembretesVencidos();
      setLembretes((antes) =>
        JSON.stringify(antes) === JSON.stringify(atual) ? antes : atual,
      );
    };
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

  // Ponte com o chat do Claude: parada até o usuário colar o código em Configurações.
  useEffect(iniciarPonte, []);

  const chaveLembrete = (l: LembreteVencido): string => `${l.origem}:${l.id}:${l.quando}`;
  const lembretesVisiveis = lembretes.filter((l) => !dispensados.includes(chaveLembrete(l)));
  const mostrarLembretes = lembretesVisiveis.length > 0;

  const dispensarLembrete = (item: LembreteVencido): void => {
    const chave = chaveLembrete(item);
    setDispensados((antes) => (antes.includes(chave) ? antes : [...antes, chave]));
  };

  // Relógio da caixinha: abre o sino com a reprogramação (sem concluir).
  const reprogramarViaSino = (item: LembreteVencido): void => {
    setSinoAbertura((s) => ({
      vez: (s?.vez ?? 0) + 1,
      chave: `${item.origem}:${item.id}`,
      modo: 'reprogramar',
    }));
  };

  // Clique no botão principal da caixinha: históricos trocam para a aba certa,
  // abrem o histórico no cartão e concluem o lembrete; Revisão só leva à lista
  // (quem conclui é o OK de lá). Rápido não tem cartão:
  // abre o sino no item (sem concluir, para poder reprogramar/vê-lo).
  const [flyerHistVez, setFlyerHistVez] = useState(0);
  const irParaLembrete = (item: LembreteVencido) => {
    if (item.origem === 'rapido') {
      setSinoAbertura((s) => ({
        vez: (s?.vez ?? 0) + 1,
        chave: `${item.origem}:${item.id}`,
        modo: 'ver',
      }));
      return;
    } else if (item.origem === 'revisao') {
      setAba('revisoes');
      setIrParaHistorico((d) => ({
        origem: item.origem,
        id: item.id,
        vez: (d?.vez ?? 0) + 1,
      }));
    } else {
      setAba(item.origem === 'flyer' ? 'pneus' : 'orcamentos');
      setIrParaHistorico((d) => ({
        origem: item.origem,
        id: item.id,
        vez: (d?.vez ?? 0) + 1,
      }));
      if (item.origem === 'flyer') {
        setFlyerHistVez((v) => v + 1);
        atualizarLembreteFlyer(item.id, null);
      } else {
        setHistoricoAberto(true);
        atualizarLembreteHistorico(item.id, null);
      }
    }
    setLembretes(listarLembretesVencidos());
    avisarLembretesMudaram();
  };
  // Cadeado: cobre a tela com a senha, sem desmontar o app.
  const [bloqueado, setBloqueado] = useState(false);

  // Atalho MENU DADOS: vai para a aba Dados com a sub-aba aberta.
  const [subAbaDados, setSubAbaDados] = useState<{ id: string; vez: number } | null>(null);
  const irParaSubAbaDados = (id: string) => {
    setAba('dados');
    setSubAbaDados((d) => ({ id, vez: (d?.vez ?? 0) + 1 }));
  };

  // Lupa do MENU DADOS: pesquisa o termo na aba Dados (igual a digitar no
  // "Pesquisar nas tabelas" de lá — abre a sub-aba do 1º resultado).
  // `repor` (digitando) sempre recomeça do 1º; Enter repetido no mesmo termo
  // avança (Shift+Enter volta), como lá.
  const [buscaDados, setBuscaDados] = useState<{ termo: string; passo: 1 | -1; repor: boolean; vez: number } | null>(null);
  const buscarNosDados = (termo: string, passo: 1 | -1 = 1, repor = false) => {
    setAba('dados');
    setBuscaDados((d) => ({ termo, passo, repor, vez: (d?.vez ?? 0) + 1 }));
  };

  useEffect(() => {
    aplicarTema(tema);
    try {
      localStorage.setItem(TEMA_KEY, tema);
    } catch {
      // localStorage indisponível (modo privado) — o tema vale só nesta sessão
    }
  }, [tema]);

  // A rolagem é da página inteira: aba nova começa do alto.
  useEffect(() => {
    document.documentElement.scrollTop = 0;
  }, [aba]);

  const confirmarNomeAba = () => {
    if (abaEditando) renomearAba(abaEditando, nomeAba);
    setAbaEditando(null);
  };

  // Botão "Novo orçamento" do menu: vai para a aba e chama a ação de lá.
  const acoesOrcamento = useRef<AcoesOrcamento | null>(null);
  const novoOrcamento = () => {
    setAba('orcamentos');
    acoesOrcamento.current?.novo();
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 lg:flex print:block">
      {/* Menu lateral (23/12/2026): abas, atalhos da aba Dados e, no pé, lembretes,
          notas, configurações e cadeado. Em tela estreita vira um bloco no topo. */}
      <header
        className="z-[100] shrink-0 flex flex-col border-slate-800 border-b lg:border-b-0 lg:border-r p-3 lg:sticky lg:top-0 lg:h-screen lg:w-[204px] print:hidden"
        style={{ backgroundColor: 'var(--tema-lateral)' }}
      >
        <div className="flex items-end justify-between px-2 pt-1 pb-3">
          <img src={logoToyota} alt="Toyota" className="logo-toyota h-9 w-auto" />
          <span className="text-xs text-slate-500 whitespace-nowrap" title="Versão do arquivo">v{VERSAO}</span>
        </div>
        <button
          type="button"
          onClick={novoOrcamento}
          aria-label="Limpar tudo para novo orçamento"
          title="Novo orçamento: limpa lista, revisão, nome, WhatsApp, placa, chassi, Nº e data (desconto e parcelas ficam) — Alt+N"
          className="bt bt-principal w-full mb-3 shrink-0"
        >
          <Plus size={19} />
          Novo orçamento
        </button>

        <nav aria-label="Abas" className="flex flex-col gap-0.5 min-h-0 lg:flex-1 lg:overflow-y-auto scrollbar-hide">
          {ABAS.map((t) => (
            <React.Fragment key={t.id}>
              {abaEditando === t.id ? (
                <input
                  autoFocus
                  value={nomeAba}
                  onChange={(e) => setNomeAba(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') confirmarNomeAba();
                    if (e.key === 'Escape') setAbaEditando(null);
                  }}
                  onBlur={confirmarNomeAba}
                  aria-label="Renomear aba"
                  className="h-10 px-3 rounded-xl text-[15px] campo-tema border border-blue-500 outline-none w-full"
                />
              ) : (
                <button
                  type="button"
                  onClick={() => setAba(t.id)}
                  onDoubleClick={() => {
                    setAbaEditando(t.id);
                    setNomeAba(rotulos.abas[t.id] ?? t.label);
                  }}
                  title="Duplo clique para renomear"
                  aria-current={aba === t.id ? 'page' : undefined}
                  className="item-lateral"
                >
                  <t.icone size={20} />
                  <span className="truncate">{rotulos.abas[t.id] ?? t.label}</span>
                </button>
              )}
              {t.id === 'dados' && <MenuDados onIr={irParaSubAbaDados} onBuscar={buscarNosDados} />}
            </React.Fragment>
          ))}
        </nav>

        <div className="flex flex-col gap-0.5 pt-2 mt-2 border-t border-slate-800">
          <SinoLembretes aberturaExterna={sinoAbertura} />
          <NotasGerais />
          <ConfiguracoesTema tema={tema} onChange={setTema} />
          <button
            type="button"
            onClick={() => setBloqueado(true)}
            aria-label="Sair"
            title="Bloquear a tela com senha"
            className="item-lateral"
          >
            <Lock size={20} />
            Bloquear
          </button>
        </div>
      </header>

      <main className="flex-1 min-w-0 px-4 xl:px-5 pt-4 pb-16">
        <div
          className="mx-auto max-w-[1400px]"
          // Altura da faixa de lembretes: as colunas "enviar" descontam para caber na janela.
          style={{ '--faixa': mostrarLembretes ? '64px' : '0px' } as React.CSSProperties}
        >
        {/* Lembretes vencidos (todas as abas): uma faixa no alto, uma caixinha por vencido.
            Antes flutuavam embaixo à direita e cobriam os botões de enviar. */}
        {mostrarLembretes && (
          <div role="group" aria-label="Lembretes vencidos" className="flex gap-2 mb-4 overflow-x-auto print:hidden" style={{ scrollbarWidth: 'thin' }}>
            {lembretesVisiveis.map((item) => (
              <LembreteHistorico
                key={chaveLembrete(item)}
                item={item}
                onIrPara={irParaLembrete}
                onReprogramar={reprogramarViaSino}
                onDispensar={dispensarLembrete}
              />
            ))}
          </div>
        )}
        <div className={aba === 'orcamentos' ? '' : 'hidden'}>
          <OrcamentosApp
            ativa={aba === 'orcamentos' && !bloqueado}
            onChegouAtria={() => setAba('orcamentos')}
            historicoAberto={historicoAberto}
            onFecharHistorico={() => setHistoricoAberto(false)}
            onAbrirHistorico={() => setHistoricoAberto(true)}
            acoes={acoesOrcamento}
            destaqueHistoricoId={irParaHistorico?.origem === 'orcamento' ? irParaHistorico.id : null}
            destaqueHistoricoVez={irParaHistorico?.origem === 'orcamento' ? irParaHistorico.vez : 0}
          />
        </div>
        <div className={aba === 'pneus' ? '' : 'hidden'}>
          <TireFlyerApp
            abrirHistorico={flyerHistVez > 0 ? { vez: flyerHistVez } : null}
            destaqueId={irParaHistorico?.origem === 'flyer' ? irParaHistorico.id : null}
            destaqueVez={irParaHistorico?.origem === 'flyer' ? irParaHistorico.vez : 0}
          />
        </div>
        <div className={aba === 'dados' ? '' : 'hidden'}>
          <DadosApp subAba={subAbaDados} buscaDados={buscaDados} />
        </div>
        <div className={aba === 'revisoes' ? '' : 'hidden'}>
          <RevisoesApp
            destaqueId={irParaHistorico?.origem === 'revisao' ? irParaHistorico.id : null}
            destaqueVez={irParaHistorico?.origem === 'revisao' ? irParaHistorico.vez : 0}
          />
        </div>
        <div className={aba === 'calendario' ? '' : 'hidden'}>
          <CalendarioApp />
        </div>
        </div>
      </main>

      {/* v0.251: histórico cheio (cortou antigos) ou memória cheia (não salvou). */}
      <AvisosArmazenamento />

      {/* Cadeado: cobre tudo (inclusive header e modais) sem desmontar o app. */}
      {bloqueado && <Bloqueio onDesbloquear={() => setBloqueado(false)} />}
    </div>
  );
};

const App: React.FC = () => (
  <RotulosProvider>
    <AppInterno />
  </RotulosProvider>
);

export default App;
