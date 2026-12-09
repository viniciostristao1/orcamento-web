// @ts-ignore: fs só existe no runtime de teste (vitest roda em node) — mesmo padrão do docs_padrao.test
import { readFileSync, writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { ResultadoLista } from '../src/utils/quoteLogic';

declare const process: { env: Record<string, string | undefined> };

// Diagnóstico SOB DEMANDA da lista do CLAUDE (skill reproduzir-relato). Na suíte normal fica PULADO.
//   LISTA_ARQ=/tmp/relato/lista.txt npx vitest run tests/diagnostico_lista.test.ts
//   → grava /tmp/relato/lista.txt.leitura.txt (itens, soma, linhas com problema/ignoradas, linhas cruas).
// Versão antiga (a que o usuário tem): LISTA_MODULO=<caminho absoluto de uma cópia do quoteLogic.ts>.
// A lista é sempre FICTÍCIA e fica fora do repo (repo público).
const arq = process.env.LISTA_ARQ;
const modulo = process.env.LISTA_MODULO;

describe('diagnóstico da lista do CLAUDE (sob demanda)', () => {
  it.skipIf(!arq)('lê LISTA_ARQ e grava a leitura linha a linha', async () => {
    const mod = modulo ? await import(/* @vite-ignore */ modulo) : await import('../src/utils/quoteLogic');
    const texto: string = String(readFileSync(arq as string, 'utf8')).replace(/\r\n?/g, '\n');
    const r: ResultadoLista = mod.parseListaItens(texto);
    const brl = (v: number): string => mod.formatCurrency(v);
    const cruas: string[] = texto.split('\n');
    const trecho = (n: number) => (cruas[n - 1] ?? '').replace(/\t/g, '⇥').trim();
    const saida = [
      `Leitor: ${modulo ?? 'versão atual (src/utils/quoteLogic.ts)'}`,
      `Itens lidos: ${r.itens.length} · soma R$ ${brl(r.soma)}`,
      ...r.itens.map((i, n) => `  ${n + 1}. ${i.descricao} = R$ ${brl(i.valor)}`),
      `Linhas com problema: ${r.invalidas.length}`,
      ...r.invalidas.map((p) => `  linha ${p.linha}: ${p.motivo} — “${trecho(p.linha)}”`),
      `Linhas ignoradas: ${r.ignoradas}`,
      // `ignoradasLinhas` existe desde a v0.251 (versões antigas só contam).
      ...(r.ignoradasLinhas ?? []).map((p) => `  linha ${p.linha} (${p.motivo}) — “${trecho(p.linha)}”`),
      'Linhas cruas (⇥ = TAB, · = espaço no fim):',
      ...cruas.map((l, i) => `  ${String(i + 1).padStart(2)}: ${l.replace(/\t/g, '⇥').replace(/ +$/, (m) => '·'.repeat(m.length))}`),
    ];
    writeFileSync(`${arq}.leitura.txt`, `${saida.join('\n')}\n`);
    expect(Array.isArray(r.itens)).toBe(true);
  });
});
