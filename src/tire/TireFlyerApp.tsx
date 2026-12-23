import React, { useEffect, useState, useRef } from 'react';
import { PromoInfo } from './types';
import { parseInput } from './utils/parser';
import { Flyer } from './components/Flyer';
import { dataUrlParaBlob, exportarPng } from '../utils/exportImage';
import NeonCard from '../components/NeonCard';
import ClearButton from '../components/ClearButton';
import { Play, Image as ImageIcon, History, Eraser, Copy, Check, Images, Printer } from 'lucide-react';
import { montarDescricaoWhats } from './utils/descricaoWhats';
import { abrirWhats, temTelefoneValido } from '../utils/telefone';
import { IconeWhatsApp } from '../components/BotaoWhats';
import FlyerHistoryModal from './components/FlyerHistoryModal';
import { adicionarAoFlyerHistorico, type FlyerSalvo } from './utils/historicoFlyer';
import { lerLayoutFlyer, salvarLayoutFlyer, type LayoutFlyer } from './utils/layoutFlyer';
import { lerCopiarPneusRecolhido, salvarCopiarPneusRecolhido } from './utils/copiarPneus';
import SeletorLayoutFlyer from './components/SeletorLayoutFlyer';
import { ALTURA_BOTAO_GERAR } from '../components/alturaBotoes';

const DEFAULT_INPUT = `265/60R18	MARCA/MODELO	À PRAZO 10x	À VISTA (10%)	ESTOQUE
4265292105	Firestone	R$ 1.115,48	R$ 1.004,28	0
4265292105	Bridgestone Dueler HT	R$ 1.146,72	R$ 1.032,40	12
4265262205	Michelin SUV HT	R$ 1.488,20	R$ 1.339,73	5
4265262115	Michelin LTX Trail	R$ 1.488,56	R$ 1.340,05	16
4265262025	BF Goodrich	R$ 2.855,64	R$ 2.570,43	0
4265252005	Dunlop	R$ 1.383,02	R$ 1.245,07	0`;

const ESCALA_PREVIEW = 0.5;

/** Mesma imagem ao baixar, copiar e imprimir (1500px de largura). */
const OPCOES_PNG = { quality: 1, pixelRatio: 2, backgroundColor: '#ffffff' };

const TireFlyerApp: React.FC<{
  /** Vindo do clique no aviso: abre o histórico destacando o cartão. */
  abrirHistorico?: { vez: number } | null;
  destaqueId?: string | null;
  /** Vez do destaque (re-clique no mesmo id rola de novo). */
  destaqueVez?: number;
}> = ({ abrirHistorico = null, destaqueId = null, destaqueVez = 0 }) => {
  const [inputText, setInputText] = useState(DEFAULT_INPUT);
  const [promoData, setPromoData] = useState<PromoInfo>(parseInput(DEFAULT_INPUT));
  const [contato, setContato] = useState('');
  const [telefone, setTelefone] = useState('');
  const [historicoAberto, setHistoricoAberto] = useState(false);
  const [layout, setLayout] = useState<LayoutFlyer>(lerLayoutFlyer);
  const [alturaFlyer, setAlturaFlyer] = useState(0);
  const [copiadoDescricao, setCopiadoDescricao] = useState(false);
  // COPIAR PNEUS recolhido (seta no cabeçalho); lembrado ao reabrir o app.
  const [copiarRecolhido, setCopiarRecolhido] = useState(lerCopiarPneusRecolhido);
  const alternarCopiar = () => {
    const novo = !copiarRecolhido;
    setCopiarRecolhido(novo);
    salvarCopiarPneusRecolhido(novo);
  };
  const flyerRef = useRef<HTMLDivElement>(null);
  // Impressão: gera a MESMA imagem do PNG (pixelRatio 2, 1500px) e imprime
  // ela a 100% da área útil — proporções e cores idênticas às do cliente.
  const [imagemImpressao, setImagemImpressao] = useState<string | null>(null);
  const printImgRef = useRef<HTMLImageElement>(null);

  // O layout escolhido vale para o PNG exportado e fica salvo no navegador.
  useEffect(() => {
    salvarLayoutFlyer(layout);
  }, [layout]);

  // Clique no aviso de lembrete: abre o histórico no cartão em questão.
  useEffect(() => {
    if (abrirHistorico) setHistoricoAberto(true);
  }, [abrirHistorico]);

  // Mede a altura real do flyer para o container do preview (reduzido pela
  // metade). Usa transform (não zoom): o zoom aninhado arredondava o
  // clientHeight e mudava 2px no PNG; transform não afeta a captura.
  useEffect(() => {
    const el = flyerRef.current;
    if (!el) return;
    const medir = () => setAlturaFlyer(el.offsetHeight);
    medir();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(medir);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const handleProcess = () => {
    if (!inputText.trim()) {
      alert("Por favor, insira os dados dos pneus.");
      return;
    }
    const parsed = parseInput(inputText);
    setPromoData(parsed);
    // Histórico do Tire Flyer: guarda data/hora + contato/telefone para consulta.
    adicionarAoFlyerHistorico({
      contato: contato.trim(),
      telefone: telefone.trim(),
      medida: parsed.measure,
      inputText,
      numMarcas: parsed.tires.length,
    });
  };

  // Reabre um flyer do histórico (não re-salva para não duplicar).
  const abrirDoHistorico = (r: FlyerSalvo) => {
    setInputText(r.inputText);
    setContato(r.contato ?? '');
    setTelefone(r.telefone ?? '');
    setPromoData(parseInput(r.inputText));
    setHistoricoAberto(false);
  };

  // Igual à aba de orçamentos: limpa os campos da tela; o flyer só muda no
  // "Processar e Atualizar Flyer" (não perde o último preview por engano).
  // v0.236: limpa também o CONTATO (nome/placa e telefone). O histórico do
  // Tire Flyer não é tocado — só o que está digitado na tela.
  const handleClear = () => {
    setInputText("");
    setContato('');
    setTelefone('');
  };

  const handleDownload = async () => {
    if (flyerRef.current) {
      try {
        const dataUrl = await exportarPng(flyerRef.current, OPCOES_PNG);
        const link = document.createElement('a');
        link.download = `Promocao-${promoData.measure.replace(/\//g, '-') || 'Pneus'}.png`;
        link.href = dataUrl;
        link.click();
      } catch (error) {
        console.error('Erro ao gerar imagem:', error);
        alert('Erro ao gerar imagem. Tente novamente.');
      }
    }
  };

  // Copia a IMAGEM do flyer (o mesmo PNG do baixar) para colar no WhatsApp Web
  // com Ctrl+V — mesmo comportamento do botão da aba ORÇAMENTOS.
  const [imagemCopiada, setImagemCopiada] = useState(false);
  const copiarImagem = async () => {
    const no = flyerRef.current;
    if (!no) return;
    if (promoData.tires.length === 0) {
      alert('O flyer está vazio: cole a tabela de pneus e clique em processar antes de copiar a imagem.');
      return;
    }
    const Item = (window as unknown as { ClipboardItem?: typeof ClipboardItem }).ClipboardItem;
    if (!Item || !navigator.clipboard?.write) {
      alert('Este navegador não deixa copiar imagem. Use "Confirmar e Baixar Imagem".');
      return;
    }
    try {
      // A promessa vai direto para o ClipboardItem: o navegador mantém a permissão
      // do clique enquanto a imagem é gerada (~1 s).
      const blob = exportarPng(no, OPCOES_PNG).then(dataUrlParaBlob);
      await navigator.clipboard.write([new Item({ 'image/png': blob })]);
      setImagemCopiada(true);
      window.setTimeout(() => setImagemCopiada(false), 2000);
    } catch (error) {
      console.error('Erro ao copiar imagem:', error);
      alert('Não deu para copiar a imagem. Use "Confirmar e Baixar Imagem".');
    }
  };

  // Só chama a impressão depois que a imagem está pronta para renderizar.
  useEffect(() => {
    if (!imagemImpressao) return;
    const img = printImgRef.current;
    const imprimir = () => window.print();
    if (img && typeof img.decode === 'function') {
      img.decode().then(imprimir).catch(imprimir);
    } else {
      window.setTimeout(imprimir, 150);
    }
  }, [imagemImpressao]);

  // Depois de fechar a janela de impressão, descarta a imagem.
  useEffect(() => {
    const limpar = () => setImagemImpressao(null);
    window.addEventListener('afterprint', limpar);
    return () => window.removeEventListener('afterprint', limpar);
  }, []);

  const handlePrint = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!flyerRef.current) return;
    // Sem pneus o flyer é só o "Aguardando dados": avisa em vez de imprimir.
    if (promoData.tires.length === 0) {
      alert('O flyer está vazio: cole a tabela de pneus e clique em processar antes de imprimir.');
      return;
    }
    try {
      const dataUrl = await exportarPng(flyerRef.current, OPCOES_PNG);
      setImagemImpressao(dataUrl);
    } catch (error) {
      console.error('Erro ao preparar impressão:', error);
      window.print(); // fallback: imprime a tela (o CSS esconde o resto)
    }
  };

  // Descrição pronta para o WhatsApp (medida + uma linha por marca), montada a
  // partir do flyer em preview — com botão de copiar.
  const descricaoWhats = montarDescricaoWhats(promoData);
  const copiarDescricao = () => {
    navigator.clipboard.writeText(descricaoWhats);
    setCopiadoDescricao(true);
    window.setTimeout(() => setCopiadoDescricao(false), 2000);
  };

  // O modal fica FORA do container com zoom: ele já tem o seu próprio
  // `ui-compacta` — dentro ficaria com zoom duplo (fonte menor).
  return (
    <>
    <div className="ui-compacta pt-1 pb-12 text-slate-200" data-impressao-flyer={imagemImpressao ? 'imagem' : undefined}>
      {/* Conteúdo mais estreito e centralizado: margens laterais no painel
          "DADOS DA TABELA" e no flyer (a largura útil cai ~pela metade). */}
      <div className="max-w-[1150px] mx-auto tela-flyer">

      <div className="grid lg:grid-cols-[1fr_auto] gap-10 items-start">
        {/* Seção de Entrada */}
        <div className="space-y-8">
          <NeonCard
            title="DADOS DA TABELA"
            borderColor="blue-600"
            compact
            actions={
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setHistoricoAberto(true)}
                  aria-label="Histórico do Tire Flyer"
                  title="Histórico do Tire Flyer"
                  className="relative z-50 flex items-center justify-center p-3 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl transition-all border border-slate-700 cursor-pointer active:scale-95"
                >
                  <History size={18} />
                </button>
                <ClearButton onClick={handleClear} label="Limpar tabela e contato" />
              </div>
            }
          >
            <textarea
              className="campo-tema w-full h-[250px] p-6 text-lg font-mono leading-relaxed border border-slate-800 rounded-2xl focus:border-blue-500 outline-none transition-colors resize-none text-emerald-50 placeholder-slate-700 overflow-x-auto whitespace-pre scrollbar-hide"
              placeholder="Cole aqui a tabela de pneus..."
              value={inputText}
              wrap="off"
              onChange={(e) => setInputText(e.target.value)}
            />

            <button
              onClick={handleProcess}
              type="button"
              aria-label="Processar e Atualizar Flyer"
              title="Processar e Atualizar Flyer"
              className={`w-full mt-4 ${ALTURA_BOTAO_GERAR} bg-blue-600 hover:bg-blue-500 text-white rounded-xl shadow-2xl transition-all flex items-center justify-center active:scale-[0.98] cursor-pointer`}
            >
              <Play size={28} fill="currentColor" />
            </button>
          </NeonCard>

          <NeonCard title="CONTATO" borderColor="blue-500" compact>
            <div className="relative">
              <input
                type="text"
                value={contato}
                onChange={(e) => setContato(e.target.value)}
                placeholder="Nome, placa… (ex.: JOÃO / ABC1D23)"
                className="w-full campo-tema border border-slate-800 rounded-xl px-4 py-2.5 pr-10 text-lg font-bold text-white uppercase tracking-wide focus:border-blue-500 outline-none"
              />
              <button
                type="button"
                onClick={() => setContato('')}
                aria-label="Limpar Contato"
                title="Limpar Contato"
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-slate-600 hover:text-red-400 transition-colors cursor-pointer"
              >
                <Eraser size={16} />
              </button>
            </div>
            <div className="relative mt-2">
              <input
                type="tel"
                inputMode="numeric"
                value={telefone}
                onChange={(e) => setTelefone(e.target.value)}
                placeholder="Telefone (DDD + número) — ex.: 51 99999-9999"
                maxLength={20}
                className="w-full campo-tema border border-slate-800 rounded-xl px-4 py-2.5 pr-10 text-lg font-bold text-white tracking-wide focus:border-blue-500 outline-none"
              />
              <button
                type="button"
                onClick={() => setTelefone('')}
                aria-label="Limpar Telefone"
                title="Limpar Telefone"
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-slate-600 hover:text-red-400 transition-colors cursor-pointer"
              >
                <Eraser size={16} />
              </button>
            </div>
            <p className="text-[10px] text-slate-500 leading-relaxed font-bold uppercase mt-2">
              Fica só no histórico do Tire Flyer (não sai no flyer enviado ao cliente).
            </p>
          </NeonCard>

          {/* Descrição pronta para o WhatsApp — mesma janela dos demais
              (NeonCard) e logo abaixo do CONTATO. Recolhível pela seta
              (10/12/2026): recolhido, o botão de copiar continua no cabeçalho. */}
          <NeonCard
            title="COPIAR PNEUS"
            borderColor="blue-600"
            compact
            collapsible
            aberto={!copiarRecolhido}
            onAlternar={alternarCopiar}
            actions={
              <button
                type="button"
                onClick={copiarDescricao}
                aria-label={copiadoDescricao ? 'Pneus copiados' : 'Copiar pneus'}
                title={copiadoDescricao ? 'Pneus copiados' : 'Copiar pneus'}
                className={`flex items-center justify-center p-3 rounded-xl border transition-all cursor-pointer active:scale-95 ${
                  copiadoDescricao
                    ? 'bg-green-600 border-green-700 text-white'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                }`}
              >
                {copiadoDescricao ? <Check size={18} strokeWidth={3} /> : <Copy size={18} />}
              </button>
            }
          >
            {/* Mesma fonte do conteúdo de DADOS DA TABELA (`--tema-fonte-conteudo`,
                que o CSS global aplica em textarea/input/select). */}
            <pre
              className="text-lg leading-relaxed text-slate-200 whitespace-pre-wrap"
              style={{ fontFamily: 'var(--tema-fonte-conteudo)' }}
            >
              {descricaoWhats}
            </pre>
          </NeonCard>
        </div>

        {/* Visualização do Flyer */}
        <div className="flex flex-col items-center">
          <div className="sticky top-24 flex flex-col items-center w-[375px]">
            {/* WhatsApp do cliente: abre só a conversa (sem texto), com o
                telefone do CONTATO — mesmo estilo e comportamento do botão da
                aba ORÇAMENTOS. Fora do nó do flyer: não sai no PNG. */}
            {/* Imprimir + copiar imagem + WhatsApp acima do flyer: mesma fileira, mesmo
                tamanho. A impressão usa a MESMA imagem do PNG (só o flyer,
                sem CONTATO) — fora do nó, não sai no PNG. */}
            <div className="mb-4 print:hidden flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={handlePrint}
                aria-label="Imprimir"
                title="Imprimir o flyer em A4"
                className="flex items-center justify-center bg-blue-600 hover:bg-blue-500 text-white p-4 rounded-xl transition-all shadow-lg active:scale-95 group cursor-pointer"
              >
                <span className="group-hover:scale-110 transition-transform inline-flex">
                  <Printer size={24} />
                </span>
              </button>
              <button
                type="button"
                onClick={copiarImagem}
                aria-label="Copiar imagem do flyer"
                title={imagemCopiada ? 'Imagem copiada!' : 'Copiar a imagem do flyer (para colar no WhatsApp com Ctrl+V)'}
                className="flex items-center justify-center bg-teal-600 hover:bg-teal-500 text-white p-4 rounded-xl transition-all shadow-lg active:scale-95 group cursor-pointer"
              >
                <span className="group-hover:scale-110 transition-transform inline-flex">
                  {imagemCopiada ? <Check size={24} strokeWidth={3} /> : <Images size={24} />}
                </span>
              </button>
              <button
                type="button"
                onClick={() => abrirWhats(telefone)}
                disabled={!temTelefoneValido(telefone)}
                aria-label="Conversar no WhatsApp (flyer)"
                title={temTelefoneValido(telefone) ? `Conversar no WhatsApp (${telefone})` : 'Conversar no WhatsApp (digite o telefone no CONTATO)'}
                className="flex items-center justify-center bg-green-600 hover:bg-green-500 disabled:opacity-40 text-white p-4 rounded-xl transition-all shadow-lg active:scale-95 group cursor-pointer disabled:cursor-not-allowed"
              >
                <span className="group-hover:scale-110 transition-transform inline-flex">
                  <IconeWhatsApp size={24} />
                </span>
              </button>
            </div>
            {/* Preview na metade do tamanho — só o visual. O PNG continua 750px
                (a captura usa o tamanho do nó; transform não interfere). */}
            <div
              className="relative group mb-8 w-[375px]"
              style={alturaFlyer ? { height: alturaFlyer * ESCALA_PREVIEW } : undefined}
            >
              <div style={{ transform: `scale(${ESCALA_PREVIEW})`, transformOrigin: 'top left', width: 750 }}>
                <div className="absolute -inset-4 bg-blue-600/10 rounded-[3rem] blur-2xl opacity-0 group-hover:opacity-100 transition duration-700"></div>
                <div className="relative overflow-hidden rounded-2xl border border-slate-200 shadow-2xl">
                  <Flyer data={promoData} flyerRef={flyerRef} layout={layout} />
                </div>
              </div>
            </div>

            {/* Escolhe o layout da saída (clássico + os dois novos) e baixa o PNG. */}
            <div className="flex gap-3 w-full">
              <SeletorLayoutFlyer layout={layout} onChange={setLayout} />
              <button
                onClick={handleDownload}
                type="button"
                aria-label="Confirmar e Baixar Imagem"
                title="Confirmar e Baixar Imagem"
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-5 rounded-xl shadow-2xl transition-all flex items-center justify-center active:scale-[0.98] cursor-pointer"
              >
                <ImageIcon size={28} />
              </button>
            </div>

            <p className="mt-6 text-[10px] text-slate-600 font-black uppercase tracking-[0.4em] text-center">
              Wide Pro Flyer v4.2 - Otimizado para 750px
            </p>
          </div>
        </div>
      </div>

      <footer className="mt-32 text-center text-slate-700 text-[9px] font-black uppercase tracking-[0.5em] border-t border-slate-800 pt-12">
        AutoCenter Cloud System &bull; {new Date().getFullYear()}
      </footer>
      </div>

      {/* Área só da impressão: a imagem do PNG (mesmas proporções e cores),
          ocupando a área útil da folha A4. Na tela fica escondida. */}
      {imagemImpressao && (
        <div className="area-impressao-flyer">
          <img ref={printImgRef} src={imagemImpressao} alt="Flyer de pneus" />
        </div>
      )}

    </div>

    <FlyerHistoryModal
      aberto={historicoAberto}
      onFechar={() => setHistoricoAberto(false)}
      onAbrir={abrirDoHistorico}
      destaqueId={destaqueId}
      destaqueVez={destaqueVez}
    />
    </>
  );
};

export default TireFlyerApp;
