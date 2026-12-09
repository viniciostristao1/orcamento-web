import type { QuoteSummary } from '../types';
import type { PreviaOrcamento } from './quoteLogic';

export interface UltimoOrcamento {
  summary: QuoteSummary;
  selecionados: number[];
  previa?: PreviaOrcamento;
  /** Id do registro do histórico deste documento (v0.231: o voto marca ele). */
  registroId?: string;
  /** v0.252: o "+" foi apertado e o próximo Gerar cria registro NOVO (sobrevive a fechar o app). */
  novoPendente?: boolean;
}

export const ULTIMO_KEY = 'orcamento_ultimo_v1';

/**
 * Último documento gerado (resumo + itens marcados). Fica no localStorage local
 * para o visual do orçamento não sumir ao reabrir o app — não substitui o
 * histórico (aquele guarda todos os processados).
 */
export const lerUltimoOrcamento = (): UltimoOrcamento | null => {
  try {
    const bruto = localStorage.getItem(ULTIMO_KEY);
    if (!bruto) return null;
    const d = JSON.parse(bruto);
    if (!d?.summary || !Array.isArray(d.summary.items)) return null;
    return {
      summary: d.summary,
      selecionados: Array.isArray(d.selecionados) ? d.selecionados : d.summary.items.map((i: { id: number }) => i.id),
      // v0.252: a prévia salva volta também (antes era gravada e nunca lida: ao reabrir, linhas excluídas sumiam
      // e o "Voltar à versão original" apontava para a versão editada).
      ...(d.previa && Array.isArray(d.previa.itens) ? { previa: d.previa as PreviaOrcamento } : {}),
      ...(typeof d.registroId === 'string' ? { registroId: d.registroId } : {}),
      ...(d.novoPendente === true ? { novoPendente: true } : {}),
    };
  } catch {
    return null;
  }
};

export const salvarUltimoOrcamento = (dados: UltimoOrcamento): void => {
  try {
    localStorage.setItem(ULTIMO_KEY, JSON.stringify(dados));
  } catch {
    // localStorage indisponível — o último orçamento vale só nesta sessão
  }
};
