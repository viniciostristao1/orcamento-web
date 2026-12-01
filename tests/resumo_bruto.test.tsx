// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import App from '../src/App';
import { RASCUNHO_KEY } from '../src/utils/rascunho';
import { ULTIMO_KEY } from '../src/utils/ultimoOrcamento';

// O jsdom não implementa scrollIntoView, mas o app chama num setTimeout.
Element.prototype.scrollIntoView = Element.prototype.scrollIntoView ?? (() => {});

afterEach(() => {
  cleanup();
  localStorage.removeItem(RASCUNHO_KEY);
  localStorage.removeItem(ULTIMO_KEY);
  localStorage.removeItem('orcamentos_historico_v1');
});

const campo = (nome: string) => screen.getByLabelText(nome) as HTMLInputElement;

// Trava de desenho: PEÇAS NA REVISÃO alimenta só a margem interna
// (RESUMO LÍQUIDO da tela). O PNG mostra o bruto: sem linha de peças,
// sem desconto, TOTAL = revisão + adicional.
describe('PNG mostra o bruto (peças só na margem interna)', () => {
  it('revisão 1838,52 + peças 1000 + item 50, desconto 5%: PNG sem peças/desconto, TOTAL 1888,52', () => {
    render(<App />);
    fireEvent.change(campo('Itens do adicional'), { target: { value: 'Filtro\tR$ 50,00' } });
    fireEvent.change(campo('Revisão aprovada (R$)'), { target: { value: '1838,52' } });
    fireEvent.click(screen.getByRole('button', { name: 'Gerar orçamento' }));
    // v0.232: peças digitadas no RESUMO LÍQUIDO depois de gerar (recalcula na hora).
    fireEvent.change(campo('Peças na Revisão (R$)'), { target: { value: '1000,00' } });
    const png = document.querySelector('#printable-quote');
    expect(png).not.toBeNull();
    expect(png!.textContent).not.toMatch(/peças/i);
    expect(png!.textContent).not.toMatch(/desconto/i);
    // TOTAL bruto = 1838,52 + 50,00 (parcela sobre o bruto: 1888,52 / 6).
    const rotuloTotal = screen.getByText('Total:');
    expect(rotuloTotal.closest('div')?.parentElement?.textContent).toContain('1.888,52');
    expect(png!.textContent).toContain('314,76');
    // ...enquanto a tela mostra a margem interna (peças 1000, desc. 50, líquido 1838,52).
    expect(within(png as HTMLElement).getByText('1.838,52')).toBeTruthy();
    expect(screen.getByText('Total Peças')).toBeTruthy();
    expect(screen.getByText('Desc. (5%)')).toBeTruthy();
    expect(screen.getByText('Valor Líquido')).toBeTruthy();
    // v0.237: números do RESUMO LÍQUIDO na fonte de conteúdo (sem serifa),
    // alinhados e tabulares; o título do card continua na fonte de título.
    for (const r of ['Total Peças', 'Total Serviços', 'Desc. (5%)', 'Valor Líquido']) {
      const num = screen.getByText(r).parentElement!.querySelectorAll('span')[1];
      expect(num.className).toContain('font-[family-name:var(--tema-fonte-conteudo)]');
      expect(num.className).toContain('lining-nums');
      expect(num.className).toContain('tabular-nums');
      expect(num.className).not.toContain('titulo-tema');
    }
    expect(screen.getByText('RESUMO LÍQUIDO').className).toContain('titulo-tema');
  });
});

// v0.232: Peças na Revisão dentro do RESUMO LÍQUIDO, 1º item; mexer recalcula
// os valores na hora (mesma fórmula do gerar), grava no registro e NÃO muda o PNG.
describe('Peças na Revisão no RESUMO LÍQUIDO', () => {
  const valor = (rotulo: string) =>
    screen.getByText(rotulo).parentElement!.querySelectorAll('span')[1].textContent;
  it('fica no resumo antes dos valores; editar recalcula igual a gerar de novo', () => {
    render(<App />);
    expect(screen.queryByLabelText('Peças na Revisão (R$)')).toBeNull(); // sem documento, sem resumo
    fireEvent.change(campo('Itens do adicional'), { target: { value: 'Filtro\tR$ 50,00' } });
    fireEvent.change(campo('Revisão aprovada (R$)'), { target: { value: '1838,52' } });
    fireEvent.click(screen.getByRole('button', { name: 'Gerar orçamento' }));
    const pecas = campo('Peças na Revisão (R$)');
    // 1º item do resumo: vem antes de "Total Peças"
    expect(pecas.compareDocumentPosition(screen.getByText('Total Peças')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    // colar formata e recalcula: peças 1000 → desconto 5% de 1000 = 50
    fireEvent.paste(pecas, { clipboardData: { getData: () => '1000' } });
    expect(pecas.value).toBe('1.000,00');
    expect(valor('Desc. (5%)')).toBe('- 50,00');
    expect(valor('Valor Líquido')).toBe('1.838,52');
    const totalAntes = screen.getByText('Total:').closest('div')?.parentElement?.textContent;
    // gerar de novo com o mesmo valor dá o MESMO resumo (fórmula igual)
    fireEvent.click(screen.getByRole('button', { name: 'Gerar orçamento' }));
    expect(valor('Valor Líquido')).toBe('1.838,52');
    // trocar para 200: desconto 10,00, líquido 1878,52; TOTAL do PNG igual
    fireEvent.change(pecas, { target: { value: '200,00' } });
    expect(valor('Desc. (5%)')).toBe('- 10,00');
    expect(valor('Valor Líquido')).toBe('1.878,52');
    expect(screen.getByText('Total:').closest('div')?.parentElement?.textContent).toBe(totalAntes);
    // gravado no registro da tela (sem cópia)
    const h = JSON.parse(localStorage.getItem('orcamentos_historico_v1') ?? '[]');
    expect(h).toHaveLength(1);
    expect(h[0].revPecasInput).toBe('200,00');
    expect(h[0].valorLiquidoFinal).toBeCloseTo(1878.52, 2);
    // borracha do campo zera as peças: sem desconto na revisão
    fireEvent.click(screen.getByRole('button', { name: 'Limpar Peças na Revisão' }));
    expect(pecas.value).toBe('');
    expect(valor('Valor Líquido')).toBe('1.888,52');
  });
});
