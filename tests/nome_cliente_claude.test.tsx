// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import App from '../src/App';

Element.prototype.scrollIntoView = Element.prototype.scrollIntoView ?? (() => {});
afterEach(() => {
  cleanup();
  localStorage.clear();
});

const campo = (n: string) => screen.getByLabelText(n) as HTMLInputElement;
type Reg = { nome?: string };
const hist = (): Reg[] => JSON.parse(localStorage.getItem('orcamentos_historico_v1') ?? '[]');

// v0.242: o card CLAUDE ganhou o campo "Nome do cliente" (antes do WhatsApp);
// o nome vai ao histórico, onde antes aparecia "(sem nome)".
describe('Nome do cliente no card CLAUDE', () => {
  it('digitar o nome e gerar: o histórico guarda o nome (em maiúsculas) e mostra no cartão', () => {
    render(<App />);
    const nome = campo('Nome do cliente');
    const zap = campo('Telefone do cliente (WhatsApp)');
    // O nome vem ANTES do WhatsApp na tela.
    expect(nome.compareDocumentPosition(zap) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    fireEvent.change(nome, { target: { value: 'maria teste' } });
    fireEvent.change(campo('Itens do adicional'), { target: { value: 'Filtro\tR$ 50,00' } });
    fireEvent.change(campo('Revisão aprovada (R$)'), { target: { value: '1000,00' } });
    fireEvent.click(screen.getByRole('button', { name: 'Gerar orçamento' }));
    expect(hist()[0].nome).toBe('MARIA TESTE');
    fireEvent.click(screen.getAllByRole('button', { name: 'Histórico' })[0]);
    expect(screen.getAllByText('MARIA TESTE').length).toBeGreaterThan(0);
    expect(screen.queryByText('(sem nome)')).toBeNull();
  });
});
