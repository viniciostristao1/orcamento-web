import { converterBrutoParaLista } from './quoteLogic';
import { VERSAO } from './versao';

export interface RascunhoOrcamento {
  listaAdicional: string;
  /**
   * Campo antigo da revisão (v0.218.0): sem UI desde a v0.219.0 — só passa
   * pelo rascunho para não perder o dado se ele existir.
   */
  listaRevisao?: string;
  ajustesManuais: string;
  revAprovadaInput: string;
  revPecasInput: string;
  desconto: number;
  parcelas: number;
  placa: string;
  telefone: string;
  numero: string;
  dataDoc: string;
  nome: string;
  chassi: string;
}

export const RASCUNHO_KEY = 'orcamento_rascunho_v1';

/**
 * Último orçamento em edição (fica no localStorage do navegador, local).
 * Serve para reabrir o app com o que o usuário estava fazendo, em vez de
 * começar do zero. Não substitui o histórico (que guarda os processados).
 * Formato antigo (`descReparo`/`orcamentoRaw` crus) migra uma vez para listas.
 */
export const lerRascunho = (): RascunhoOrcamento | null => {
  try {
    const bruto = localStorage.getItem(RASCUNHO_KEY);
    if (!bruto) return null;
    const d = JSON.parse(bruto);
    const base = {
      ajustesManuais: typeof d?.ajustesManuais === 'string' ? d.ajustesManuais : '',
      revAprovadaInput: typeof d?.revAprovadaInput === 'string' ? d.revAprovadaInput : '1766,23',
      revPecasInput: typeof d?.revPecasInput === 'string' ? d.revPecasInput : '1000,00',
      desconto: typeof d?.desconto === 'number' ? d.desconto : 5,
      // Parcelas: versão nova do app abre SEMPRE em 6x (padrão, pedido de
      // 01/12/2026); dentro da mesma versão o rascunho mantém a escolha.
      parcelas: d?.versao === VERSAO && typeof d?.parcelas === 'number' ? d.parcelas : 6,
      placa: typeof d?.placa === 'string' ? d.placa : '',
      telefone: typeof d?.telefone === 'string' ? d.telefone : '',
      numero: typeof d?.numero === 'string' ? d.numero : '',
      dataDoc: typeof d?.dataDoc === 'string' ? d.dataDoc : '',
      nome: typeof d?.nome === 'string' ? d.nome : '',
      chassi: typeof d?.chassi === 'string' ? d.chassi : '',
    };
    if (typeof d?.listaAdicional === 'string') {
      const rasc: RascunhoOrcamento = { listaAdicional: d.listaAdicional, ...base };
      if (typeof d?.listaRevisao === 'string') rasc.listaRevisao = d.listaRevisao;
      return rasc;
    }
    // Rascunho do formato antigo: converte o bruto uma vez para a lista.
    if (typeof d?.descReparo === 'string' && typeof d?.orcamentoRaw === 'string') {
      return {
        listaAdicional: converterBrutoParaLista(d.descReparo, d.orcamentoRaw),
        ...base
      };
    }
    return null;
  } catch {
    return null;
  }
};

export const salvarRascunho = (dados: RascunhoOrcamento): void => {
  try {
    // `versao`: marca de qual versão gravou (para as parcelas voltarem a 6x na nova).
    localStorage.setItem(RASCUNHO_KEY, JSON.stringify({ ...dados, versao: VERSAO }));
  } catch {
    // localStorage indisponível — o rascunho vale só nesta sessão
  }
};
