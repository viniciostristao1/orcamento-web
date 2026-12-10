// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
// @ts-ignore: fs só existe no runtime de teste (vitest roda em node)
import { readFileSync } from 'node:fs';
import App from '../src/App';

declare const process: { cwd(): string };

// Ajustes do tema Colheita pedidos em 10/12/2026: o CSS mira em ganchos `data-*`
// (tabela da aba Dados, campos do CLAUDE, setas e "Hoje" do Calendário). Se um
// gancho sumir num refactor, a regra do tema para de valer em silêncio.
const css = readFileSync(`${process.cwd()}/src/index.css`, 'utf8') as unknown as string;

afterEach(() => {
  cleanup();
  localStorage.clear();
});

describe('Colheita: ganchos dos ajustes de 10/12/2026', () => {
  it('o CSS do Colheita usa os três ganchos', () => {
    expect(css).toContain("[data-tema='colheita'] [data-dados-tabela] tbody :is(input[type='text'], [data-grifo])");
    expect(css).toContain("[data-tema='colheita'] [data-claude-campos] :is(input, select)");
    expect(css).toContain("[data-tema='colheita'] [data-cal-nav] {");
  });

  it('os ganchos existem nas telas (Calendário, CLAUDE e Dados)', () => {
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

    // Calendário: anterior, próximo e Hoje.
    const nav = [...document.querySelectorAll('[data-cal-nav]')].map((b) => b.getAttribute('aria-label'));
    expect(nav).toEqual(['Mês anterior', 'Próximo mês', 'Voltar ao mês atual']);

    // CLAUDE: nome, WhatsApp, revisão aprovada e parcelas — e só eles.
    const campos = document.querySelector('[data-claude-campos]') as HTMLElement;
    expect(campos).not.toBeNull();
    const rotulos = [...campos.querySelectorAll('input, select')].map((c) => c.getAttribute('aria-label'));
    expect(rotulos).toEqual(['Nome do cliente', 'Telefone do cliente (WhatsApp)', 'Revisão aprovada (R$)', 'Parcelas']);

    // Dados: a tabela tem o gancho e as células são campos de texto.
    fireEvent.click(screen.getByRole('button', { name: 'Dados' }));
    const tabela = document.querySelector('table[data-dados-tabela]') as HTMLElement;
    expect(tabela).not.toBeNull();
    expect((tabela.querySelector('tbody input[type="text"]') as HTMLInputElement).value).toBe('TST0001');
  });
});
