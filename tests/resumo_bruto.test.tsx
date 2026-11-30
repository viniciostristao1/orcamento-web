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
    fireEvent.change(campo('Peças na Revisão (R$)'), { target: { value: '1000,00' } });
    fireEvent.click(screen.getByRole('button', { name: 'Gerar orçamento' }));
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
  });
});
