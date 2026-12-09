// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  type OrcamentoSalvo,
  MAX_HISTORICO,
  adicionarAoHistorico,
  atualizarConteudoHistorico,
  limparHistorico,
  listarHistorico,
} from '../src/utils/historico';
import { adicionarAoFlyerHistorico, limparFlyerHistorico, listarFlyerHistorico, type FlyerSalvo } from '../src/tire/utils/historicoFlyer';
import { aplicarLimite, EVENTO_HISTORICO_CORTADO, EVENTO_HISTORICO_FALHOU } from '../src/utils/limiteHistorico';

// v0.251: históricos de 100 → 500, com proteção (lembrete/aprovação/cor) e aviso. Dados fictícios.
const base = {
  descReparo: '1 X',
  orcamentoRaw: '1 Peça X 1 10,00',
  ajustesManuais: '',
  revAprovadaInput: '100,00',
  revPecasInput: '50,00',
  desconto: 5,
  parcelas: 3,
  totalPecasGeral: 60,
  totalServicosGeral: 50,
  valorDescontoTotal: 3,
  valorLiquidoFinal: 107,
  totalGeral: 110,
};

const eventos: { tipo: string; detail: unknown }[] = [];
const ouvir = (e: Event) => eventos.push({ tipo: e.type, detail: (e as CustomEvent).detail });

beforeEach(() => {
  limparHistorico();
  limparFlyerHistorico();
  eventos.length = 0;
  window.addEventListener(EVENTO_HISTORICO_CORTADO, ouvir);
  window.addEventListener(EVENTO_HISTORICO_FALHOU, ouvir);
});
afterEach(() => {
  window.removeEventListener(EVENTO_HISTORICO_CORTADO, ouvir);
  window.removeEventListener(EVENTO_HISTORICO_FALHOU, ouvir);
  vi.restoreAllMocks();
});

describe('aplicarLimite (regra pura)', () => {
  const prot = (n: number) => n % 2 === 0; // pares = protegidos

  it('abaixo do limite não mexe', () => {
    expect(aplicarLimite([1, 2, 3], 3, prot, 5)).toEqual({ mantidos: [1, 2, 3], removidos: 0 });
  });

  it('tira os mais antigos (fim da lista) sem proteção', () => {
    // [recente … antigo] = [1,2,3,4,5,6]; limite 4 → saem 5 e 3 (ímpares do fim), ficam os pares
    expect(aplicarLimite([1, 2, 3, 4, 5, 6], 4, prot, 10)).toEqual({ mantidos: [1, 2, 4, 6], removidos: 2 });
  });

  it('só protegidos acima do teto: saem os mais antigos mesmo protegidos', () => {
    expect(aplicarLimite([2, 4, 6, 8, 10], 2, prot, 3)).toEqual({ mantidos: [2, 4, 6], removidos: 2 });
  });
});

describe('histórico de orçamentos', () => {
  const semear = (n: number, marcar: (r: OrcamentoSalvo, i: number) => OrcamentoSalvo = (r) => r) => {
    const lista: OrcamentoSalvo[] = Array.from({ length: n }, (_, i) =>
      marcar({ ...base, id: `r${i}`, criadoEm: '01/11/2026 10:00:00', descReparo: `1 ITEM ${i}` }, i),
    );
    localStorage.setItem('orcamentos_historico_v1', JSON.stringify(lista));
  };

  it('guarda 500 (antes 100) sem aviso', () => {
    semear(MAX_HISTORICO - 1);
    adicionarAoHistorico({ ...base, descReparo: '1 NOVO' });
    expect(listarHistorico()).toHaveLength(MAX_HISTORICO);
    expect(eventos).toEqual([]);
  });

  it('passou de 500: sai o mais antigo SEM marca; o com lembrete/aprovação/cor fica — e avisa', () => {
    semear(MAX_HISTORICO, (r, i) =>
      i === MAX_HISTORICO - 1 ? { ...r, lembreteEm: '2027-01-10T09:00' }
        : i === MAX_HISTORICO - 2 ? { ...r, aprovacao: 'aprovado' }
          : i === MAX_HISTORICO - 3 ? { ...r, cor: 'verde' }
            : r,
    );
    adicionarAoHistorico({ ...base, descReparo: '1 NOVO' });
    const ids = listarHistorico().map((r) => r.id);
    expect(ids).toHaveLength(MAX_HISTORICO);
    expect(ids[0]).not.toMatch(/^r/); // o novo no topo
    expect(ids).toContain(`r${MAX_HISTORICO - 1}`);
    expect(ids).toContain(`r${MAX_HISTORICO - 2}`);
    expect(ids).toContain(`r${MAX_HISTORICO - 3}`);
    expect(ids).not.toContain(`r${MAX_HISTORICO - 4}`); // o mais antigo sem marca saiu
    expect(eventos).toEqual([{ tipo: EVENTO_HISTORICO_CORTADO, detail: { qual: 'orçamentos', removidos: 1, max: MAX_HISTORICO } }]);
  });

  it('memória do navegador cheia: avisa que NÃO salvou (antes era silêncio)', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('cheio', 'QuotaExceededError');
    });
    adicionarAoHistorico({ ...base, descReparo: '1 NOVO' });
    expect(eventos).toEqual([{ tipo: EVENTO_HISTORICO_FALHOU, detail: { qual: 'orçamentos' } }]);
  });

  it('versão nova do conteúdo (Gerar de novo) sobe para o topo', () => {
    semear(3);
    atualizarConteudoHistorico('r2', { ...base, descReparo: '1 MUDOU' }, { paraOTopo: true });
    const lista = listarHistorico();
    expect(lista.map((r) => r.id)).toEqual(['r2', 'r0', 'r1']);
    expect(lista[0].descReparo).toBe('1 MUDOU');
    // sem a opção, fica no lugar
    atualizarConteudoHistorico('r1', { ...base, descReparo: '1 DE NOVO' });
    expect(listarHistorico().map((r) => r.id)).toEqual(['r2', 'r0', 'r1']);
  });
});

describe('histórico do Tire Flyer', () => {
  it('500 com proteção de lembrete/cor', () => {
    const lista: FlyerSalvo[] = Array.from({ length: 500 }, (_, i) => ({
      id: `f${i}`,
      criadoEm: '01/11/2026 10:00:00',
      contato: `CLIENTE TESTE ${i}`,
      medida: '205/55R16',
      inputText: `MARCA ${i}\tR$ 500,00`,
      numMarcas: 1,
      ...(i === 499 ? { cor: 'vermelho' as const } : {}),
    }));
    localStorage.setItem('flyer_historico_v1', JSON.stringify(lista));
    adicionarAoFlyerHistorico({ contato: 'CLIENTE NOVO', medida: '205/55R16', inputText: 'NOVA\tR$ 1,00', numMarcas: 1 });
    const ids = listarFlyerHistorico().map((r) => r.id);
    expect(ids).toHaveLength(500);
    expect(ids).toContain('f499');
    expect(ids).not.toContain('f498');
    expect(eventos).toEqual([{ tipo: EVENTO_HISTORICO_CORTADO, detail: { qual: 'Tire Flyer', removidos: 1, max: 500 } }]);
  });
});
