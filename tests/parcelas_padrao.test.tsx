// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import App from '../src/App';
import { RASCUNHO_KEY, lerRascunho, salvarRascunho } from '../src/utils/rascunho';
import { VERSAO } from '../src/utils/versao';

Element.prototype.scrollIntoView = Element.prototype.scrollIntoView ?? (() => {});
afterEach(() => {
  cleanup();
  localStorage.clear();
});

const rascunho = (extra: Record<string, unknown>) =>
  localStorage.setItem(RASCUNHO_KEY, JSON.stringify({ listaAdicional: '', parcelas: 10, desconto: 7, ...extra }));
const parcelas = () => (screen.getByLabelText('Parcelas') as HTMLSelectElement).value;

// Pedido de 01/12/2026: versão nova do app sempre abre em 6x.
describe('parcelas voltam a 6x em versão nova', () => {
  it('rascunho de versão anterior (ou sem versão) com 10x: abre em 6x', () => {
    rascunho({ versao: '0.0.1' });
    render(<App />);
    expect(parcelas()).toBe('6');
    cleanup();
    rascunho({});
    render(<App />);
    expect(parcelas()).toBe('6');
  });

  it('mesma versão: mantém a escolha do rascunho (10x); o resto do rascunho não muda', () => {
    rascunho({ versao: VERSAO });
    render(<App />);
    expect(parcelas()).toBe('10');
    // v0.240: o campo de desconto mora no RESUMO (aparece depois de gerar); o 7 do rascunho vale.
    fireEvent.change(screen.getByLabelText('Itens do adicional'), { target: { value: 'Filtro\tR$ 50,00' } });
    fireEvent.change(screen.getByLabelText('Revisão aprovada (R$)'), { target: { value: '1000,00' } });
    fireEvent.click(screen.getByRole('button', { name: 'Gerar orçamento' }));
    expect((screen.getByLabelText('Desconto em Peças (%)') as HTMLInputElement).value).toBe('7');
  });

  it('salvar grava a versão atual', () => {
    salvarRascunho({
      listaAdicional: '', ajustesManuais: '', revAprovadaInput: '', revPecasInput: '', desconto: 5,
      parcelas: 3, placa: '', telefone: '', numero: '', dataDoc: '', nome: '', chassi: '',
    });
    expect(JSON.parse(localStorage.getItem(RASCUNHO_KEY) ?? '{}').versao).toBe(VERSAO);
    expect(lerRascunho()?.parcelas).toBe(3);
  });
});
