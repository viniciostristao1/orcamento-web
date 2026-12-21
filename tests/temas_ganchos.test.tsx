// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
// @ts-ignore: fs só existe no runtime de teste (vitest roda em node)
import { readFileSync } from 'node:fs';
import App from '../src/App';

declare const process: { cwd(): string };

// Ajustes do tema Colheita pedidos em 10/12/2026: o CSS mira em ganchos `data-*`
// (tabela da aba Dados e os botões escuros: Calendário, topo e cabeçalho do CLAUDE).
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

describe('Colheita: ganchos dos ajustes de 10/12/2026', () => {
  it('o CSS do Colheita usa os ganchos e só troca a cor NORMAL dos botões', () => {
    expect(css).toContain("[data-tema='colheita'] [data-dados-tabela] tbody :is(input[type='text'], [data-grifo])");
    // Só bege/roxo viram escuros: aberto (laranja) e notas abertas (dourado) continuam.
    expect(css).toContain("[data-tema='colheita'] [data-botao-escuro]:is(.bg-slate-800, .bg-violet-600) {");
    // A borracha continua vermelha ao passar o mouse.
    expect(css).toContain("[data-tema='colheita'] [data-botao-escuro].hover\\:bg-red-600:hover {");
  });

  it('os ganchos existem nas telas (topo, CLAUDE, Calendário e Dados)', () => {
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

    // Botões escuros: os 4 do topo, os 5 do cabeçalho do CLAUDE e os 3 do Calendário.
    const escuros = [...document.querySelectorAll('[data-botao-escuro]')].map((b) => b.getAttribute('aria-label'));
    expect(escuros.sort()).toEqual(
      [
        'Sair',
        'Lembretes',
        'Notas gerais',
        'Configurações',
        'Limpar tudo para novo orçamento',
        'Novo orçamento manual',
        'Histórico',
        'Voltar ao último orçamento',
        'Limpar revisão, peças e ajuste',
        'Mês anterior',
        'Próximo mês',
        'Voltar ao mês atual',
      ].sort(),
    );
    // O Histórico do SISTEMA (mesmo componente) fica como estava: só o do CLAUDE escurece.
    const historicos = [...document.querySelectorAll('button[aria-label="Histórico"]')];
    expect(historicos.length).toBeGreaterThanOrEqual(2);
    expect(historicos.filter((b) => b.hasAttribute('data-botao-escuro'))).toHaveLength(1);

    // Dados: a tabela tem o gancho e as células são campos de texto.
    fireEvent.click(screen.getByRole('button', { name: 'Dados' }));
    const tabela = document.querySelector('table[data-dados-tabela]') as HTMLElement;
    expect(tabela).not.toBeNull();
    expect((tabela.querySelector('tbody input[type="text"]') as HTMLInputElement).value).toBe('TST0001');
  });
});
