// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { lembreteRapido } from '../src/utils/lembretes';
import { itensFrequentes } from '../src/utils/frequentes';
import { parseListaItens, previasIguais, type PreviaOrcamentoSemOriginal } from '../src/utils/quoteLogic';
import { dataUrlParaBlob } from '../src/utils/exportImage';
import { conteudoSemMarcacoes, listarHistorico, restaurarRegistroHistorico, type OrcamentoSalvo } from '../src/utils/historico';
import { lerUltimoOrcamento, salvarUltimoOrcamento, ULTIMO_KEY } from '../src/utils/ultimoOrcamento';

afterEach(() => {
  localStorage.removeItem('orcamentos_historico_v1');
  localStorage.removeItem(ULTIMO_KEY);
});

describe('lembrete em 1 clique (v0.252)', () => {
  it('amanhã/+3/+7 dias às 9h, virando mês e ano, no formato do campo de data', () => {
    expect(lembreteRapido(1, new Date(2026, 11, 31, 15, 30))).toBe('2027-01-01T09:00');
    expect(lembreteRapido(3, new Date(2026, 1, 27, 8, 0))).toBe('2026-03-02T09:00');
    expect(lembreteRapido(7, new Date(2026, 11, 9, 23, 59))).toBe('2026-12-16T09:00');
  });
});

describe('itens frequentes (v0.252)', () => {
  const reg = (listaAdicional: string) => ({ listaAdicional });
  // A leitura da lista põe a descrição em maiúsculas (como sempre).
  it('conta 1 vez por orçamento, pega o preço do mais recente e só entra quem aparece em 2+', () => {
    const r = itensFrequentes([
      reg('1\tFiltro de ar\tR$ 210,00\n2\tFiltro de ar\tR$ 210,00\n3\tVela\tR$ 50,00'), // mais recente
      reg('1\tFiltro de ar\tR$ 195,90\n2\tPalheta\tR$ 80,00'),
      reg('1\tVela\tR$ 45,00\n2\tFiltro de ar\tR$ 190,00'),
      reg(''),
      reg('1\tSó uma vez\tR$ 1,00'),
    ]);
    expect(r).toEqual([
      { descricao: 'FILTRO DE AR', valor: 210, vezes: 3 },
      { descricao: 'VELA', valor: 50, vezes: 2 },
    ]);
  });

  it('respeita o máximo e desempata pelo nome', () => {
    const lista = '1\tB item\tR$ 1,00\n2\tA item\tR$ 2,00\n3\tC item\tR$ 3,00';
    const r = itensFrequentes([reg(lista), reg(lista)], 2);
    expect(r.map((i) => i.descricao)).toEqual(['A ITEM', 'B ITEM']);
  });

  it('linha acrescentada sem número no fim de uma lista numerada é lida certo', () => {
    const r = parseListaItens('1\tFiltro\tR$ 10,00\n2\tVela\tR$ 20,00\nPalheta dianteira\tR$ 1.300,00');
    expect(r.invalidas).toEqual([]);
    expect(r.itens).toEqual([
      { descricao: 'FILTRO', valor: 10 },
      { descricao: 'VELA', valor: 20 },
      { descricao: 'PALHETA DIANTEIRA', valor: 1300 },
    ]);
  });
});

describe('previasIguais (v0.252: o PNG tem mudança que a lista não tem?)', () => {
  const p = (itens: [string, number, boolean?][], revisaoAprovada = 0): PreviaOrcamentoSemOriginal => ({
    itens: itens.map(([descricao, valor, excluido = false], i) => ({ id: i + 1, descricao, valor, excluido })),
    revisaoAprovada,
  });
  it('ignora linha excluída, linha vazia, maiúsculas e espaços; olha valor e revisão', () => {
    expect(previasIguais(p([['Filtro  de ar', 10]]), p([['FILTRO DE AR', 10], ['', 0], ['Vela', 5, true]]))).toBe(true);
    expect(previasIguais(p([['Filtro', 10]]), p([['Filtro', 10.01]]))).toBe(false);
    expect(previasIguais(p([['Filtro', 10]], 100), p([['Filtro', 10]], 0))).toBe(false);
    expect(previasIguais(p([['Filtro', 10], ['Vela', 5]]), p([['Vela', 5], ['Filtro', 10]]))).toBe(false);
  });
});

describe('copiar imagem: data URL → Blob (v0.252)', () => {
  it('decodifica o PNG com o tipo certo', () => {
    const b = dataUrlParaBlob('data:image/png;base64,iVBORw0KGgo=');
    expect(b.type).toBe('image/png');
    expect(b.size).toBe(8);
  });
});

describe('Desfazer / Salvar como novo no histórico (v0.252)', () => {
  const r = (id: string, extra: Partial<OrcamentoSalvo> = {}): OrcamentoSalvo => ({
    id,
    criadoEm: '01/12/2026, 10:00:00',
    descReparo: '',
    orcamentoRaw: '',
    ajustesManuais: '',
    revAprovadaInput: '0,00',
    revPecasInput: '0,00',
    desconto: 5,
    parcelas: 6,
    totalPecasGeral: 0,
    totalServicosGeral: 0,
    valorDescontoTotal: 0,
    valorLiquidoFinal: 0,
    totalGeral: 0,
    ...extra,
  });

  it('restaurarRegistroHistorico devolve o registro como estava e na posição de antes', () => {
    localStorage.setItem('orcamentos_historico_v1', JSON.stringify([r('b', { nome: 'NOVO' }), r('a'), r('c')]));
    restaurarRegistroHistorico(r('b', { nome: 'ANTIGO' }), 2);
    expect(listarHistorico().map((x) => `${x.id}${x.nome ?? ''}`)).toEqual(['a', 'c', 'bANTIGO']);
    restaurarRegistroHistorico(r('a', { nome: 'X' }), 99); // índice fora da lista: vai para o fim
    expect(listarHistorico().map((x) => x.id)).toEqual(['c', 'b', 'a']);
  });

  it('conteudoSemMarcacoes tira cor, chamado, lembrete, aprovação e data da versão', () => {
    const c = conteudoSemMarcacoes(r('z', {
      nome: 'CLIENTE TESTE',
      listaAdicional: '1\tFiltro\tR$ 10,00',
      cor: 'verde',
      chamado: true,
      lembreteEm: '2026-12-10T09:00',
      observacao: 'ligar',
      aprovacao: 'aprovado',
      naoRealizados: [2],
      atualizadoEm: '09/12/2026, 10:00:00',
    }));
    expect(c).not.toHaveProperty('id');
    expect(c).not.toHaveProperty('criadoEm');
    for (const k of ['cor', 'chamado', 'lembreteEm', 'observacao', 'aprovacao', 'naoRealizados', 'atualizadoEm']) {
      expect(c).not.toHaveProperty(k);
    }
    expect(c.nome).toBe('CLIENTE TESTE');
    expect(c.listaAdicional).toBe('1\tFiltro\tR$ 10,00');
  });
});

describe('último documento ao reabrir (v0.252)', () => {
  it('a prévia salva e o "+" pendente voltam (antes a prévia era gravada e nunca lida)', () => {
    const previa = {
      itens: [{ id: 1, descricao: 'FILTRO', valor: 150, excluido: false }, { id: 2, descricao: 'VELA', valor: 5, excluido: true }],
      revisaoAprovada: 0,
      original: { itens: [{ id: 1, descricao: 'FILTRO', valor: 10, excluido: false }, { id: 2, descricao: 'VELA', valor: 5, excluido: false }], revisaoAprovada: 0 },
    };
    const summary = {
      items: [{ id: 1, description: 'FILTRO', pecasValue: 150, servicosValue: 0, value: 150 }],
      totalOrcamento: 150, revisaoAprovada: 0, totalGeral: 150, numParcelas: 6, valorParcela: 25,
      currentTime: '09/12/2026, 10:00:00', totalPecasGeral: 150, totalServicosGeral: 0,
      valorDescontoTotal: 0, valorLiquidoFinal: 150, descontoPercentual: 5,
    };
    salvarUltimoOrcamento({ summary, selecionados: [1], previa, registroId: 'r1', novoPendente: true });
    const u = lerUltimoOrcamento();
    expect(u?.previa).toEqual(previa);
    expect(u?.novoPendente).toBe(true);
    expect(u?.registroId).toBe('r1');
    salvarUltimoOrcamento({ summary, selecionados: [1] });
    expect(lerUltimoOrcamento()).not.toHaveProperty('novoPendente');
    expect(lerUltimoOrcamento()).not.toHaveProperty('previa');
  });
});
