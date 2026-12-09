import { describe, expect, it } from 'vitest';
import {
  converterListaParaBruto,
  formatarValorInput,
  formatCurrency,
  parseBrazilianNumber,
  parseListaItens,
  processQuote,
} from '../src/utils/quoteLogic';

// Teste-guarda do DINHEIRO (v0.251). Casos fixos, conferidos à mão: qualquer mudança na leitura de
// valores ou nas contas tem de passar aqui. Se um número abaixo precisar mudar, é mudança de cálculo de
// dinheiro — avisar o usuário ANTES (AGENTS §1), nunca só "ajustar o teste".

describe('leitura de valores (parseBrazilianNumber)', () => {
  const casos: [string, number][] = [
    ['1.600', 1600], // v0.251: milhar com ponto SEM centavos (era lido 1,60)
    ['1.600,00', 1600],
    ['1600', 1600],
    ['1600,5', 1600.5],
    ['1.234,56', 1234.56],
    ['12.345.678', 12345678],
    ['45,90', 45.9],
    ['45.90', 45.9], // ponto com 2 casas = decimal
    ['1.5', 1.5],
    ['0.500', 0.5], // começa em 0 = decimal
    ['1,799.75', 1799.75], // formato US com milhar
    ['R$ 1.766,23', 1766.23], // v0.251: "R$" colado no campo virava 0
    ['R$ 1.766,23', 1766.23], // espaço fixo
    ['-50,00', -50],
    ['', 0],
    ['abc', 0],
  ];
  it.each(casos)('"%s" → %d', (texto, esperado) => {
    expect(parseBrazilianNumber(texto)).toBeCloseTo(esperado, 6);
  });
});

describe('campo de valor (formatarValorInput — Revisão aprovada, Peças)', () => {
  const casos: [string, string][] = [
    ['1.766', '1.766,00'], // v0.251: virava "1,77"
    ['1.766,23', '1.766,23'],
    ['1766', '1.766,00'],
    ['1766,23', '1.766,23'],
    ['45.90', '45,90'],
    ['R$ 1.766,23', '1.766,23'], // v0.251: virava "0,00"
    ['abc', 'abc'], // sem dígito: devolve como veio
  ];
  it.each(casos)('"%s" → "%s"', (texto, esperado) => {
    expect(formatarValorInput(texto)).toBe(esperado);
  });
});

describe('lista do CLAUDE: valores e totais', () => {
  it('"R$ 1.600" sem centavos vale 1.600,00 (antes 1,60)', () => {
    const r = parseListaItens('1 Jogo de pneus R$ 1.600\n2 Alinhamento R$ 120,00');
    expect(r.itens.map((i) => i.valor)).toEqual([1600, 120]);
    expect(r.soma).toBeCloseTo(1720, 2);
  });

  it('linhas de total/soma NUNCA entram como item (antes o total dobrava)', () => {
    const r = parseListaItens(
      ['1 Filtro R$ 45,90', '2 Alinhamento R$ 120,00', 'Valor total R$ 165,90', 'Soma R$ 165,90', 'Total: R$ 165,90', 'Subtotal R$ 165,90', 'Valor final R$ 165,90'].join('\n'),
    );
    expect(r.itens).toHaveLength(2);
    expect(r.soma).toBeCloseTo(165.9, 2);
    expect(r.ignoradasLinhas.map((l) => l.motivo)).toEqual(['total', 'total', 'total', 'total', 'total']);
  });

  it('desconto e valor negativo viram aviso (não somem nem somam a mais)', () => {
    const r = parseListaItens(['1 Filtro R$ 45,90', '2 Desconto especial -R$ 5,00', 'Desconto 5%', 'Cortesia -R$ 50,00', 'Brinde -10,00'].join('\n'));
    expect(r.itens.map((i) => i.descricao)).toEqual(['FILTRO']);
    expect(r.soma).toBeCloseTo(45.9, 2);
    expect(r.invalidas.map((p) => p.linha)).toEqual([2, 3, 4, 5]);
    expect(r.invalidas[0].motivo).toMatch(/^desconto não entra pela lista/);
    expect(r.invalidas[1].motivo).toMatch(/^desconto não entra pela lista/);
    expect(r.invalidas[2].motivo).toMatch(/^valor negativo/);
    expect(r.invalidas[3].motivo).toMatch(/^valor negativo/);
  });

  it('traço com espaços antes do R$ é separador (valor positivo, descrição limpa)', () => {
    const r = parseListaItens('Filtro de óleo - R$ 45,90');
    expect(r.invalidas).toEqual([]);
    expect(r.itens).toEqual([{ descricao: 'FILTRO DE ÓLEO', valor: 45.9 }]);
  });
});

describe('contas do orçamento (caso fixo conferido à mão)', () => {
  // Itens 195,90 + 1.600 + 120,00 = 1.915,90; revisão 1.000 (600 em peças); desconto 5% em peças; 6x.
  const lista = '1\tFiltro de ar\tR$ 195,90\n2\tJogo de pneus\tR$ 1.600\n3\tAlinhamento\tR$ 120,00';
  const { desc, dados } = converterListaParaBruto(parseListaItens(lista).itens);
  const s = processQuote(desc, dados, parseBrazilianNumber('1.000'), parseBrazilianNumber('600,00'), 5, 6, '', {
    manterVerbos: true,
    oxiLiteral: true,
  });

  it('adicional, total geral e parcela', () => {
    expect(s.items.map((i) => i.value)).toEqual([195.9, 1600, 120]);
    expect(s.totalOrcamento).toBeCloseTo(1915.9, 2);
    expect(s.revisaoAprovada).toBeCloseTo(1000, 2);
    expect(s.totalGeral).toBeCloseTo(2915.9, 2);
    expect(formatCurrency(s.valorParcela)).toBe('485,98');
  });

  it('margem interna: peças, serviços, líquido e desconto', () => {
    expect(s.totalPecasGeral).toBeCloseTo(600, 2);
    expect(s.totalServicosGeral).toBeCloseTo(2315.9, 2);
    expect(s.valorLiquidoFinal).toBeCloseTo(2885.9, 2);
    expect(s.valorDescontoTotal).toBeCloseTo(30, 2);
  });
});
