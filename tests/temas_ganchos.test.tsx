// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
// @ts-ignore: fs só existe no runtime de teste (vitest roda em node)
import { readFileSync } from 'node:fs';
import App from '../src/App';

declare const process: { cwd(): string };

// O CSS dos temas mira em ganchos `data-*` (tabela da aba Dados, botões do Calendário).
// Se um gancho sumir num refactor, a regra do tema para de valer em silêncio.
const css = readFileSync(`${process.cwd()}/src/index.css`, 'utf8') as unknown as string;

afterEach(() => {
  cleanup();
  localStorage.clear();
});

describe('Duna: amarelo legível nas Revisões', () => {
  it('o CSS do Duna escurece o veículo e os avisos âmbar, e o JSX mantém os ganchos', () => {
    expect(css).toContain("[data-tema='duna'] [data-veiculo-previsao] { color: #7A4F00; }");
    expect(css).toContain("[data-tema='duna'] [data-aviso-ambar] { color: #5C3B00; }");
    expect(css).toContain("[data-tema='duna'] [data-chassi-repetido] {");
    const jsx = readFileSync(`${process.cwd()}/src/revisoes/RevisoesApp.tsx`, 'utf8') as unknown as string;
    expect(jsx).toContain('data-veiculo-previsao');
    expect(jsx.match(/data-aviso-ambar/g)?.length).toBe(2);
  });
});

describe('ganchos dos temas nas telas', () => {
  it('os ganchos existem (Calendário e Dados)', () => {
    localStorage.setItem(
      'dados_tabelas_v1',
      JSON.stringify({
        abas: [
          {
            id: 'pecas',
            rotulo: 'PEÇAS',
            tabelas: [
              {
                id: 't1',
                criadoEm: '',
                colunas: 2,
                titulos: ['CODIGO', 'DESCRICAO'],
                linhas: [['TST0001', 'ITEM TESTE']],
                larguras: [170, 170],
                comCaixas: false,
                marcados: [false],
              },
            ],
            notas: [],
            ordem: ['t1'],
          },
        ],
      }),
    );
    render(<App />);

    // Botões escuros: só os 3 do Calendário (os do topo viraram menu lateral).
    const escuros = [...document.querySelectorAll('[data-botao-escuro]')].map((b) => b.getAttribute('aria-label'));
    expect(escuros.sort()).toEqual(
      [
        'Mês anterior',
        'Próximo mês',
        'Voltar ao mês atual',
      ].sort(),
    );

    // Dados: a tabela tem o gancho e as células são campos de texto.
    fireEvent.click(screen.getByRole('button', { name: 'Dados' }));
    const tabela = document.querySelector('table[data-dados-tabela]') as HTMLElement;
    expect(tabela).not.toBeNull();
    expect((tabela.querySelector('tbody input[type="text"]') as HTMLInputElement).value).toBe('TST0001');
  });
});
