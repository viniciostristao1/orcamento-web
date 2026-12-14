// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
// @ts-ignore: fs só existe no runtime de teste (vitest roda em node)
import { readFileSync } from 'node:fs';
import { lerTemaSalvo, TEMA_KEY, TEMAS_VALIDOS } from '../src/utils/tema';

declare const process: { cwd(): string };

// Trava dos temas: todo tema da lista define TODAS as variáveis da paleta (senão
// herda o azul do :root no meio de um tema claro) e o bloco das saídas (PNG e
// flyer) reseta todas elas — o tema nunca vaza para o que o cliente recebe.
const css = readFileSync(`${process.cwd()}/src/index.css`, 'utf8') as unknown as string;

const tokensDoBloco = (seletor: string): Set<string> => {
  const ini = css.indexOf(`${seletor} {`);
  expect(ini, `bloco ${seletor} existe`).toBeGreaterThanOrEqual(0);
  const fim = css.indexOf('}', ini);
  return new Set([...css.slice(ini, fim).matchAll(/(--tema-[a-z0-9-]+)\s*:/g)].map((m) => m[1]));
};

describe('temas (index.css)', () => {
  const base = tokensDoBloco(':root');

  it('o :root tem a paleta completa (cores + fontes)', () => {
    expect(base.size).toBeGreaterThanOrEqual(27);
    expect(base.has('--tema-fonte-titulo')).toBe(true);
    expect(base.has('--tema-fonte-conteudo')).toBe(true);
  });

  it.each(TEMAS_VALIDOS.filter((t) => t !== 'azul'))('tema %s define todas as variáveis', (tema) => {
    const bloco = tokensDoBloco(`[data-tema='${tema}']`);
    const faltando = [...base].filter((t) => !bloco.has(t));
    expect(faltando).toEqual([]);
  });

  it('as saídas (#printable-quote e flyer) resetam todas as variáveis', () => {
    const reset = tokensDoBloco("#printable-quote,\n[data-saida='flyer']");
    const faltando = [...base].filter((t) => !reset.has(t));
    expect(faltando).toEqual([]);
  });

  it('Colheita: laranja da marca, fundo creme e regras novas fora das saídas', () => {
    const ini = css.indexOf("[data-tema='colheita'] {");
    const bloco = css.slice(ini, css.indexOf('}', ini));
    expect(bloco).toContain('--tema-fundo: #FFF8F1');
    expect(bloco).toContain('--tema-acento: #FA5D00');
    expect(bloco).toContain('--tema-painel: #FFFFFF');
    // Regra GLOBAL de cor do Colheita (fora de [data-historico]/relatório/lembrete)
    // precisa excluir as saídas — o PNG do cliente não muda.
    const globais = css
      .split('\n')
      .filter((l) => l.startsWith("[data-tema='colheita'] .text-") || l.startsWith("[data-tema='colheita'] :is(.text-"));
    expect(globais.length).toBeGreaterThan(0);
    for (const l of globais) expect(l).toContain(':not(#printable-quote *');
  });

  it('Dados sem negrito nas células em Cobre, Dark e WhatsApp (input + grifo juntos)', () => {
    const regra = css.indexOf(":is([data-tema='cobre'], [data-tema='dark'], [data-tema='whatsapp']) tbody td input[type='text']");
    expect(regra).toBeGreaterThanOrEqual(0);
    const trecho = css.slice(regra, css.indexOf('}', regra));
    expect(trecho).toContain('tbody td [data-grifo]');
    expect(trecho).toContain('font-weight: 400');
  });

  it('Colheita salvo é lido de volta (não cai no Azul)', () => {
    localStorage.setItem(TEMA_KEY, 'colheita');
    expect(lerTemaSalvo()).toBe('colheita');
    localStorage.removeItem(TEMA_KEY);
  });
});
