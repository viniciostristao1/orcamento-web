// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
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

// Trava de desenho: campo único — revisão sem desconto (100% serviço).
// PNG mostra o bruto: sem linha de peças, sem desconto, TOTAL = revisão + adicional.
describe('PNG mostra o bruto (campo único, sem desconto na revisão)', () => {
  it('revisão 1838,52 + item 50, desconto 5%: PNG TOTAL 1888,52, RESUMO sem desconto na revisão', () => {
    render(<App />);
    fireEvent.change(campo('Itens do adicional'), { target: { value: 'Filtro\tR$ 50,00' } });
    fireEvent.change(campo('Revisão aprovada (R$)'), { target: { value: '1838,52' } });
    fireEvent.click(screen.getByRole('button', { name: 'Gerar orçamento' }));
    const png = document.querySelector('#printable-quote');
    expect(png).not.toBeNull();
    expect(png!.textContent).not.toMatch(/peças/i);
    expect(png!.textContent).not.toMatch(/desconto/i);
    // TOTAL bruto = 1838,52 + 50,00 (parcela sobre o bruto: 1888,52 / 6).
    const rotuloTotal = screen.getByText('Total:');
    expect(rotuloTotal.closest('div')?.parentElement?.textContent).toContain('1.888,52');
    expect(png!.textContent).toContain('314,76');
    // ...enquanto a tela mostra a margem interna (peças 0, sem desconto na revisão).
    expect(screen.getByText('Total Peças')).toBeTruthy();
    expect(screen.getByText('Desc. (5%)')).toBeTruthy();
    expect(screen.getByText('Valor Líquido')).toBeTruthy();
  });
});

// Migração A1: registro antigo (revisão 0, peças 1000) abre SEM puxar peças
// para a revisão — o campo e o PNG ficam como eram.
describe('registro antigo com peças abre igual (campo único)', () => {
  it('revisão 0,00 + peças 1000,00: campo fica 0,00 e TOTAL do PNG não ganha os 1000', () => {
    localStorage.setItem('orcamentos_historico_v1', JSON.stringify([{
      id: 'r1', criadoEm: '01/08/2026 09:00:00', descReparo: '01 FILTRO', orcamentoRaw: '01 Servico 1 50,00',
      ajustesManuais: '', revAprovadaInput: '0,00', revPecasInput: '1000,00', desconto: 5, parcelas: 2,
      placa: 'TST0A00', numItens: 1, totalPecasGeral: 1000, totalServicosGeral: -950,
      valorDescontoTotal: 50, valorLiquidoFinal: 0, totalGeral: 50,
    }]));
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Histórico' }));
    fireEvent.click(screen.getByRole('button', { name: 'Abrir orçamento' }));
    expect(campo('Revisão aprovada (R$)').value).toBe('0,00');
    const rotuloTotal = screen.getByText('Total:');
    const total = rotuloTotal.closest('div')?.parentElement?.textContent ?? '';
    expect(total).toContain('50,00');
    expect(total).not.toContain('1.050,00');
  });
});
