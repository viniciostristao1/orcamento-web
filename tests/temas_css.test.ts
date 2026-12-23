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

  it.each([...TEMAS_VALIDOS])('tema %s define todas as variáveis', (tema) => {
    const bloco = tokensDoBloco(`[data-tema='${tema}']`);
    const faltando = [...base].filter((t) => !bloco.has(t));
    expect(faltando).toEqual([]);
  });

  it('as saídas (#printable-quote e flyer) resetam todas as variáveis', () => {
    const reset = tokensDoBloco("#printable-quote,\n[data-saida='flyer']");
    const faltando = [...base].filter((t) => !reset.has(t));
    expect(faltando).toEqual([]);
  });

  it('só Duna e Noite: nenhum outro tema sobrou no CSS', () => {
    const slugs = new Set([...css.matchAll(/data-tema='([a-z]+)'/g)].map((m) => m[1]));
    expect([...slugs].sort()).toEqual(['duna', 'noite']);
    expect([...TEMAS_VALIDOS]).toEqual(['duna', 'noite']);
  });

  it('células da aba Dados sem negrito nos dois temas (campo + grifo juntos)', () => {
    expect(css).toContain(":is([data-tema='duna'], [data-tema='noite']) [data-dados-tabela] tbody :is(input[type='text'], [data-grifo])");
  });

  it('impressão: esconde a prévia reduzida e não pinta a folha de preto no Noite', () => {
    expect(css).toContain("[data-impressao='imagem'] .previa-mesa,");
    expect(css).toMatch(/html\[data-tema\] \{\s*color-scheme: light;/);
  });

  it.each([
    ['duna', 'duna'], ['noite', 'noite'],
    ['azul', 'noite'], ['meianoite', 'noite'], ['cobre', 'noite'], ['dark', 'noite'], ['claude', 'noite'],
    ['colheita', 'duna'], ['latte', 'duna'], ['', 'duna'], ['qualquer', 'duna'],
  ])('tema salvo "%s" abre como %s', (salvo, esperado) => {
    localStorage.setItem(TEMA_KEY, salvo);
    expect(lerTemaSalvo()).toBe(esperado);
    localStorage.removeItem(TEMA_KEY);
  });
});
