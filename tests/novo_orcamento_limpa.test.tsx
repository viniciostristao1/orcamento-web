// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import App from '../src/App';
import { RASCUNHO_KEY } from '../src/utils/rascunho';
import { ULTIMO_KEY } from '../src/utils/ultimoOrcamento';

Element.prototype.scrollIntoView = Element.prototype.scrollIntoView ?? (() => {});

afterEach(() => {
  cleanup();
  localStorage.removeItem(RASCUNHO_KEY);
  localStorage.removeItem(ULTIMO_KEY);
  localStorage.removeItem('orcamentos_historico_v1');
});

const campo = (n: string) => screen.getByLabelText(n) as HTMLInputElement;
const ph = (t: RegExp) => screen.getAllByPlaceholderText(t)[0] as HTMLInputElement;
const hist = () => JSON.parse(localStorage.getItem('orcamentos_historico_v1') ?? '[]');
const preencher = (lista: string) => {
  fireEvent.change(ph(/Ex\.: 4471/), { target: { value: '1111' } });
  fireEvent.change(campo('Nome do cliente'), { target: { value: 'CLIENTE TESTE' } });
  fireEvent.change(campo('Telefone do cliente (WhatsApp)'), { target: { value: '(51) 99999-0000' } });
  fireEvent.change(ph(/Ex\.: ABC1D23/), { target: { value: 'ABC1D23' } });
  fireEvent.change(ph(/Ex\.: 9BRKC/), { target: { value: '9BRKC3F33R8269071' } });
  fireEvent.change(campo('Itens do adicional'), { target: { value: lista } });
  fireEvent.change(campo('Revisão aprovada (R$)'), { target: { value: '500,00' } });
};

describe('botão + do CLAUDE começa um orçamento novo de verdade (v0.249)', () => {
  it('limpa nome, WhatsApp, valor, lista, placa, chassi, Nº e data', () => {
    render(<App />);
    preencher('1 Filtro R$ 10,00\n2 Oleo R$ 20,00');
    fireEvent.click(screen.getByRole('button', { name: 'Gerar orçamento' }));
    fireEvent.click(screen.getByRole('button', { name: 'Limpar tudo para novo orçamento' }));
    expect(campo('Nome do cliente').value).toBe('');
    expect(campo('Telefone do cliente (WhatsApp)').value).toBe('');
    expect(campo('Revisão aprovada (R$)').value).toBe('');
    expect(campo('Itens do adicional').value).toBe('');
    expect(ph(/Ex\.: 4471/).value).toBe('');
    expect(ph(/Ex\.: ABC1D23/).value).toBe('');
    expect(ph(/Ex\.: 9BRKC/).value).toBe('');
    expect(ph(/Ex\.: 24\/09\/2026/).value).toBe('');
  });

  it('o orçamento novo NÃO sobrescreve o anterior no histórico (mesmo Nº antigo)', () => {
    render(<App />);
    preencher('1 Filtro R$ 10,00\n2 Oleo R$ 20,00');
    fireEvent.click(screen.getByRole('button', { name: 'Gerar orçamento' }));
    fireEvent.click(screen.getByRole('button', { name: 'Limpar tudo para novo orçamento' }));
    fireEvent.change(campo('Itens do adicional'), { target: { value: '1 Pastilha R$ 99,00' } });
    fireEvent.click(screen.getByRole('button', { name: 'Gerar orçamento' }));
    const h = hist();
    expect(h.length).toBe(2);
    expect(h.some((r: { listaAdicional: string }) => r.listaAdicional.includes('Filtro'))).toBe(true);
    expect(h[0].nome).toBe('');
  });

  it('+ e Gerar com a lista vazia avisa (não refaz o orçamento antigo)', () => {
    render(<App />);
    preencher('1 Filtro R$ 10,00');
    fireEvent.click(screen.getByRole('button', { name: 'Gerar orçamento' }));
    fireEvent.click(screen.getByRole('button', { name: 'Limpar tudo para novo orçamento' }));
    const antes = hist().length;
    const orig = window.alert;
    let avisou = '';
    window.alert = (m: string) => { avisou = String(m); };
    fireEvent.click(screen.getByRole('button', { name: 'Gerar orçamento' }));
    window.alert = orig;
    expect(avisou).toMatch(/Cole a lista/);
    expect(hist().length).toBe(antes);
  });

  it('desconto e parcelas ficam como estavam', () => {
    render(<App />);
    fireEvent.change(campo('Itens do adicional'), { target: { value: '1 Filtro R$ 10,00' } });
    fireEvent.change(screen.getByLabelText('Parcelas'), { target: { value: '10' } });
    fireEvent.click(screen.getByRole('button', { name: 'Gerar orçamento' }));
    fireEvent.click(screen.getByRole('button', { name: 'Limpar tudo para novo orçamento' }));
    expect((screen.getByLabelText('Parcelas') as HTMLSelectElement).value).toBe('10');
  });
});
