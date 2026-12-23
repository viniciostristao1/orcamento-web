import React, { useRef, useState } from 'react';
import { ChevronDown, ChevronRight, ClipboardPaste, FilePlus, FileUp } from 'lucide-react';
import ClearButton from '../components/ClearButton';
import {
  ehLayoutComplementar,
  extrairCabecalho,
  extrairComplementar,
  extrairSistemaToyota,
  normalizarTextoExtraido,
  type CabecalhoOrcamento,
} from './extracao';
import { converterBrutoParaLista } from '../utils/quoteLogic';
import { extrairTextoPdf } from './pdf';
import { lerPrints } from './ocr';

interface SistemaCardProps {
  numero: string;
  dataDoc: string;
  telefone: string;
  nome: string;
  placa: string;
  chassi: string;
  onNumero: (v: string) => void;
  onDataDoc: (v: string) => void;
  onTelefone: (v: string) => void;
  onNome: (v: string) => void;
  onPlaca: (v: string) => void;
  onChassi: (v: string) => void;
  /** Preenche placa (se vazia) com placa/nome extraídos. */
  onCabecalho: (c: CabecalhoOrcamento) => void;
  /** Limpa PLACA, NOME, CHASSI e TELEFONE (borracha do card). */
  onLimparContato: () => void;
  /** Limpa revisão, ajustes, DADOS e DESCRIÇÃO (borracha do card). */
  onLimparValores: () => void;
  /** Texto em revisão (controlado pelo app: o play usa quando os campos vazios). */
  revDesc: string;
  revDados: string;
  onRevDesc: (v: string) => void;
  onRevDados: (v: string) => void;
  /** Avisa que chegou extração nova (revisão fresca de novo). */
  onExtraido: () => void;
  /** Preenche o Total Revisão com o "orçamento inicial" do complementar. */
  onRevisaoInicial?: (v: string) => void;
  /** Preenche a lista do CLAUDE com a extração convertida. */
  onUsarLista: (lista: string) => void;
  /** Recolhido = só o cabeçalho aparece (conteúdo preservado). */
  descRecolhido?: boolean;
  dadosRecolhido?: boolean;
  onAlternarDesc?: () => void;
  onAlternarDados?: () => void;
}

const ehPdf = (f: File) => /\.pdf$/i.test(f.name) || f.type === 'application/pdf';

/**
 * ORÇAMENTO DO SISTEMA (PDF/PRINT): fluxo alternativo aos demais campos.
 * Anexar já extrai sozinho (PDF via pdf.js, imagens via OCR) e o resultado
 * SUBSTITUI o anterior — nunca soma com outro orçamento. Separa por seção
 * (itens → DADOS, reclamações → DESCRIÇÃO, resto ignorado), mostra para revisão
 * com o cabeçalho detectado (número, data, telefone, nome) e, no clique,
 * preenche DESCRIÇÃO e DADOS. A soma continua a mesma lógica.
 */
const SistemaCard: React.FC<SistemaCardProps> = ({
  numero,
  dataDoc,
  telefone,
  nome,
  placa,
  chassi,
  onNumero,
  onDataDoc,
  onTelefone,
  onNome,
  onPlaca,
  onChassi,
  onCabecalho,
  onLimparContato,
  onLimparValores,
  revDesc,
  revDados,
  onRevDesc,
  onRevDados,
  onExtraido,
  onRevisaoInicial,
  onUsarLista,
  descRecolhido = false,
  dadosRecolhido = false,
  onAlternarDesc,
  onAlternarDados,
}: SistemaCardProps) => {
  const [estado, setEstado] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const [msg, setMsg] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const fileRefCompl = useRef<HTMLInputElement>(null);

  const temTexto = revDesc.trim() || revDados.trim();

  const limpar = () => {
    onRevDesc('');
    onRevDados('');
    onNumero('');
    onDataDoc('');
    onLimparContato();
    onLimparValores();
    setMsg('');
  };

  /** Separa por seção, preenche as revisões e o cabeçalho. */
  const aplicarTexto = (texto: string) => {
    const limpo = normalizarTextoExtraido(texto);
    const sis = extrairSistemaToyota(limpo);
    const cab = extrairCabecalho(limpo);
    // Novo anexo substitui o anterior: limpa o contato antes de preencher —
    // senão telefone/placa do orçamento passado vazam para o novo registro.
    onLimparContato();
    if (sis.dados || sis.descReparo) {
      onRevDados(sis.dados);
      onRevDesc(sis.descReparo);
    } else {
      // Layout desconhecido: tudo vai para DADOS revisar.
      onRevDados(limpo);
      onRevDesc('');
    }
    const numeroDoc = sis.numero || cab.numero;
    onNumero(numeroDoc.trim());
    onDataDoc(sis.data.trim());
    onCabecalho({ numero: numeroDoc, placa: cab.placa, nome: sis.cliente || cab.nome, data: sis.data, telefone: cab.telefone, chassi: cab.chassi });
    onExtraido();
  };

  /** Layout complementar: 1 Serviço por item + inicial aprovado + cabeçalho. */
  const aplicarTextoComplementar = (texto: string) => {
    const limpo = normalizarTextoExtraido(texto);
    if (!ehLayoutComplementar(limpo)) {
      aplicarTexto(texto);
      setMsg('Não parecia o complementar — li como orçamento normal. Confira.');
      return;
    }
    const comp = extrairComplementar(limpo);
    const cab = extrairCabecalho(limpo);
    // Novo anexo substitui o anterior: limpa o contato antes de preencher —
    // senão telefone/placa do orçamento passado vazam para o novo registro.
    onLimparContato();
    if (comp.dados || comp.descReparo) {
      onRevDados(comp.dados);
      onRevDesc(comp.descReparo);
    } else {
      onRevDados(limpo);
      onRevDesc('');
    }
    const numeroDoc = comp.numero || cab.numero;
    onNumero(numeroDoc.trim());
    onDataDoc(comp.data.trim());
    onCabecalho({ numero: numeroDoc, placa: comp.placa || cab.placa, nome: comp.cliente || cab.nome, data: comp.data, telefone: cab.telefone, chassi: cab.chassi });
    // Sem a linha do inicial, limpa o Total Revisão (não herda o anterior).
    onRevisaoInicial?.(comp.revisaoInicial.trim());
    onExtraido();
  };

  const extrairArquivos = async (arquivos: File[], complementar = false) => {
    if (arquivos.length === 0 || ocupado) return;
    setOcupado(true);
    setMsg('');
    try {
      const pdfs = arquivos.filter(ehPdf);
      const imagens = arquivos.filter((f) => !ehPdf(f));
      const partes: string[] = [];
      for (let i = 0; i < pdfs.length; i++) {
        setEstado(`Lendo PDF ${i + 1} de ${pdfs.length}…`);
        const r = await extrairTextoPdf(pdfs[i]);
        partes.push(r.texto);
      }
      if (imagens.length > 0) {
        const texto = await lerPrints(imagens, (etapa, fracao) =>
          setEstado(`OCR: ${etapa} (${Math.round(fracao * 100)}%)`),
        );
        partes.push(texto);
      }
      if (complementar) aplicarTextoComplementar(partes.join('\n'));
      else aplicarTexto(partes.join('\n'));
      setMsg(
        imagens.length > 0
          ? 'Texto lido e separado — confira com atenção (OCR pode errar).'
          : '',
      );
    } catch {
      setMsg('Não consegui ler. Tente de novo ou cole o texto à mão no campo 2.');
    } finally {
      setEstado('');
      setOcupado(false);
    }
  };

  const escolher = (e: React.ChangeEvent<HTMLInputElement>) => {
    const arquivos = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (arquivos.length === 0) return;
    void extrairArquivos(arquivos, false);
  };

  const escolherCompl = (e: React.ChangeEvent<HTMLInputElement>) => {
    const arquivos = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (arquivos.length === 0) return;
    void extrairArquivos(arquivos, true);
  };

  return (
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => fileRefCompl.current?.click()}
            disabled={ocupado}
            aria-label="Anexar complementar (novo layout)"
            title="Abrir o PDF de serviços complementares (layout novo)"
            className="bt bt-principal"
          >
            <FilePlus size={18} />
            PDF complementar
          </button>
          <input
            ref={fileRefCompl}
            type="file"
            accept=".pdf,.png,.jpg,.jpeg"
            multiple
            className="hidden"
            onChange={escolherCompl}
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={ocupado}
            aria-label="Novo arquivo"
            title="Abrir PDF ou print do orçamento do sistema (lê na hora)"
            className="bt"
          >
            <FileUp size={18} />
            Outro PDF ou print
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".pdf,.png,.jpg,.jpeg"
            multiple
            className="hidden"
            onChange={escolher}
          />
          <ClearButton onClick={limpar} label="Limpar extração" />
        </div>
        {(estado || msg) && (
          <p className="text-sm font-bold text-slate-400">
            {estado || msg}
          </p>
        )}

        {/* Cabeçalho detectado (editável; vai para o histórico na hora de processar) */}
        <div className="grid grid-cols-[.7fr_1fr_1.25fr] gap-2.5">
          <label className="caixa min-w-0">
            <span>Nº orçamento</span>
            <input
              type="text"
              value={numero}
              onChange={(e) => onNumero(e.target.value)}
              placeholder="Ex.: 4471"
              maxLength={20}
            />
          </label>
          <label className="caixa min-w-0">
            <span>Data</span>
            <input
              type="text"
              value={dataDoc}
              onChange={(e) => onDataDoc(e.target.value)}
              placeholder="Ex.: 24/09/2026"
              maxLength={10}
            />
          </label>
          <label className="caixa min-w-0">
            <span>Telefone</span>
            <input
              type="tel"
              inputMode="numeric"
              value={telefone}
              onChange={(e) => onTelefone(e.target.value)}
              placeholder="Ex.: 51 99999-9999"
              maxLength={20}
            />
          </label>
        </div>

        {/* Placa | Nome | Chassi nas MESMAS larguras da fileira de cima
            (Placa = Nº, Nome = Data, Chassi = Telefone). */}
        <div className="grid grid-cols-[.7fr_1fr_1.25fr] gap-2.5">
          <label className="caixa min-w-0">
            <span>Placa</span>
            <input
              type="text"
              value={placa}
              onChange={(e) => onPlaca(e.target.value.toUpperCase())}
              placeholder="Ex.: ABC1D23"
              maxLength={10}
            />
          </label>
          <label className="caixa min-w-0">
            <span>Nome</span>
            <input
              type="text"
              value={nome}
              onChange={(e) => onNome(e.target.value.toUpperCase())}
              placeholder="Ex.: JOÃO DA SILVA"
              maxLength={60}
            />
          </label>
          <label className="caixa min-w-0">
            <span>Chassi</span>
            <input
              type="text"
              value={chassi}
              onChange={(e) => onChassi(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
              placeholder="Ex.: 9BRKC3F33R8269071"
              maxLength={17}
            />
          </label>
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <span className="rotulo-campo text-slate-500">Descrição</span>
            <button
              type="button"
              onClick={onAlternarDesc}
              aria-label={descRecolhido ? 'Mostrar DESCRIÇÃO' : 'Ocultar DESCRIÇÃO'}
              aria-expanded={!descRecolhido}
              title={descRecolhido ? 'Mostrar DESCRIÇÃO' : 'Ocultar DESCRIÇÃO'}
              className="flex items-center justify-center p-1 text-slate-500 hover:text-slate-500 focus:text-slate-500 focus:outline-none focus-visible:ring-1 focus-visible:ring-slate-500 rounded transition-all cursor-pointer active:scale-95"
            >
              {descRecolhido ? <ChevronRight size={16} /> : <ChevronDown size={16} />}
            </button>
          </div>
          {!descRecolhido && (
            <textarea
              value={revDesc}
              onChange={(e) => onRevDesc(e.target.value)}
              placeholder="As reclamações do cliente aparecem aqui para revisão…"
              aria-label="Descrição extraída para revisão"
              wrap="off"
              className="w-full h-[84px] campo-tema border border-slate-800 rounded-xl px-4 py-3 text-sm leading-relaxed focus:border-blue-500 outline-none resize-none overflow-x-auto whitespace-pre scrollbar-hide"
            />
          )}
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <span className="rotulo-campo text-slate-500">Peças e serviços</span>
            <button
              type="button"
              onClick={onAlternarDados}
              aria-label={dadosRecolhido ? 'Mostrar DADOS' : 'Ocultar DADOS'}
              aria-expanded={!dadosRecolhido}
              title={dadosRecolhido ? 'Mostrar DADOS' : 'Ocultar DADOS'}
              className="flex items-center justify-center p-1 text-slate-500 hover:text-slate-500 focus:text-slate-500 focus:outline-none focus-visible:ring-1 focus-visible:ring-slate-500 rounded transition-all cursor-pointer active:scale-95"
            >
              {dadosRecolhido ? <ChevronRight size={16} /> : <ChevronDown size={16} />}
            </button>
          </div>
          {!dadosRecolhido && (
            <textarea
              value={revDados}
              onChange={(e) => onRevDados(e.target.value)}
              placeholder="Os itens (peças/serviços) aparecem aqui para revisão…"
              aria-label="Dados extraídos para revisão"
              wrap="off"
              className="w-full h-[150px] campo-tema border border-slate-800 rounded-xl px-4 py-3 text-sm leading-relaxed focus:border-blue-500 outline-none resize-none overflow-x-auto whitespace-pre scrollbar-hide"
            />
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            if (!temTexto) return;
            onUsarLista(converterBrutoParaLista(revDesc, revDados));
            setMsg('Preenchido na lista — confira e clique em Gerar orçamento.');
          }}
          disabled={!temTexto || ocupado}
          aria-label="Usar no orçamento manual"
          title="Usar no orçamento manual"
          className="bt w-full"
        >
          <ClipboardPaste size={18} />
          Passar para a lista
        </button>
      </div>
  );
};

export default SistemaCard;
