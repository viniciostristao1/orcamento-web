import { describe, expect, it } from 'vitest';
import { montarTextoOrcamento } from '../src/utils/textoOrcamento';
import type { PreviaOrcamento } from '../src/utils/quoteLogic';

const previa = (extra: Partial<PreviaOrcamento> = {}): PreviaOrcamento => ({
  itens: [
    { id: 1, descricao: 'Filtro de ar', valor: 312.9, excluido: false },
    { id: 2, descricao: 'Pastilhas', valor: 1000, excluido: false },
    { id: 3, descricao: 'Item excluído', valor: 50, excluido: true },
    { id: 4, descricao: '', valor: 0, excluido: false }, // linha vazia: não sai
    { id: 5, descricao: 'Limpeza dos bicos', valor: 805.95, excluido: false },
  ],
  revisaoAprovada: 2314.42,
  original: null,
  ...extra,
});

describe('montarTextoOrcamento', () => {
  it('tudo aprovado: itens numerados, total adicional, resumo e sem bloco de não aprovados', () => {
    const t = montarTextoOrcamento(previa(), new Set([1, 2, 5]), 6, '03/12/2026 10:00:00');
    expect(t).toContain('ORÇAMENTO ADICIONAL');
    expect(t).toContain('1 · Filtro de ar — R$ 312,90');
    expect(t).toContain('2 · Pastilhas — R$ 1.000,00');
    expect(t).toContain('4 · Limpeza dos bicos — R$ 805,95'); // numeração pula a linha excluída (como na tela)
    expect(t).not.toContain('Item excluído');
    expect(t).toContain('Valor total adicional: R$ 2.118,85');
    expect(t).toContain('Revisão aprovada: R$ 2.314,42');
    expect(t).toContain('TOTAL (revisão + adicional): R$ 4.433,27');
    expect(t).toContain('Parcelamento (6x): 6 × R$ 738,88');
    expect(t).not.toContain('NÃO APROVADOS');
    expect(t).toContain('Data: 03/12/2026 10:00:00');
    expect(t).toContain('Validade: 10 dias');
  });

  it('com item desmarcado: bloco de não aprovados, total não aprovado e total geral', () => {
    const t = montarTextoOrcamento(previa(), new Set([1, 5]), 3, 'hoje');
    expect(t).toContain('Valor total adicional: R$ 1.118,85');
    expect(t).toContain('ITENS NÃO APROVADOS');
    expect(t).toContain('2 · Pastilhas — R$ 1.000,00');
    expect(t).toContain('Total não aprovado: R$ 1.000,00');
    expect(t).toContain('TOTAL GERAL: R$ 4.433,27');
    // o item não aprovado NÃO aparece na lista principal (só no bloco)
    const principal = t.split('Valor total adicional')[0];
    expect(principal).not.toContain('Pastilhas');
  });

  it('não leva dados do cliente (a função nem recebe nome/telefone/placa)', () => {
    expect(montarTextoOrcamento.length).toBe(4);
  });
});
