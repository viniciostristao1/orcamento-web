// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from '../src/App';

Element.prototype.scrollIntoView = Element.prototype.scrollIntoView ?? (() => {});
afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.restoreAllMocks();
});

// v0.248: o aviso de linha com problema mostra QUAL linha é (trecho do texto), não só o número.
describe('aviso de linha com problema no CLAUDE', () => {
  it('mostra o trecho da linha no resumo e no confirm do Gerar', () => {
    const conf = vi.spyOn(window, 'confirm').mockReturnValue(false);
    render(<App />);
    fireEvent.change(screen.getByLabelText('Itens do adicional'), { target: { value: 'Filtro\tR$ 50,00\n4\tR$ 713,00' } });
    expect(screen.getByText(/Linha 2: sem descrição \(só número e valor\) — “4 R\$ 713,00”/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Gerar orçamento' }));
    expect(conf).toHaveBeenCalledTimes(1);
    expect(String(conf.mock.calls[0][0])).toContain('Linha 2: sem descrição (só número e valor) — “4 R$ 713,00”');
  });
});

// v0.251: linha de total não some em silêncio (aparece como ignorada, com o trecho) e desconto na lista vira aviso.
describe('total e desconto colados na lista do CLAUDE', () => {
  it('mostra a linha de total ignorada e pede confirmação para a de desconto', () => {
    const conf = vi.spyOn(window, 'confirm').mockReturnValue(false);
    render(<App />);
    fireEvent.change(screen.getByLabelText('Itens do adicional'), {
      target: { value: '1 Filtro R$ 50,00\nValor total R$ 50,00\nDesconto especial -R$ 5,00' },
    });
    expect(screen.getByText(/Linha 2 ignorada \(é total, não item\) — “Valor total R\$ 50,00”/)).toBeTruthy();
    expect(screen.getByText(/Linha 3: desconto não entra pela lista/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Gerar orçamento' }));
    expect(conf).toHaveBeenCalledTimes(1);
    expect(String(conf.mock.calls[0][0])).toContain('Linha 3: desconto não entra pela lista');
  });
});
