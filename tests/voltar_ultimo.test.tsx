// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from '../src/App';

Element.prototype.scrollIntoView = Element.prototype.scrollIntoView ?? (() => {});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  localStorage.clear();
});

const campo = (n: string) => screen.getByLabelText(n) as HTMLInputElement;
const botaoVoltar = () => screen.getByRole('button', { name: 'Voltar ao último orçamento' });
const gerar = (lista: string, nome: string, tel: string) => {
  fireEvent.change(campo('Nome do cliente'), { target: { value: nome } });
  fireEvent.change(campo('Telefone do cliente (WhatsApp)'), { target: { value: tel } });
  fireEvent.change(campo('Itens do adicional'), { target: { value: lista } });
  fireEvent.change(campo('Revisão aprovada (R$)'), { target: { value: '2.314,42' } });
  fireEvent.click(screen.getByRole('button', { name: 'Gerar orçamento' }));
};

// v0.245: botão "Voltar ao último orçamento" (ícone voltar) no card CLAUDE.
describe('Voltar ao último orçamento', () => {
  it('sem histórico: avisa e não muda nada', () => {
    render(<App />);
    fireEvent.click(botaoVoltar());
    expect(screen.getByText('Ainda não há orçamento no histórico')).toBeTruthy();
  });

  it('depois da borracha, traz de volta nome, WhatsApp, revisão e itens do último gerado', () => {
    render(<App />);
    gerar('Filtro\tR$ 50,00', 'MARIA TESTE', '51988887777');
    fireEvent.click(screen.getByRole('button', { name: 'Limpar lista, revisão e WhatsApp' }));
    expect(campo('Itens do adicional').value).toBe('');
    expect(campo('Telefone do cliente (WhatsApp)').value).toBe('');
    fireEvent.click(botaoVoltar());
    expect(campo('Itens do adicional').value).toBe('Filtro\tR$ 50,00');
    expect(campo('Telefone do cliente (WhatsApp)').value).toBe('51988887777');
    expect(campo('Nome do cliente').value).toBe('MARIA TESTE');
    expect(campo('Revisão aprovada (R$)').value).toBe('2.314,42');
    expect(screen.getByText('Último orçamento recuperado')).toBeTruthy();
    // não cria registro novo
    expect(JSON.parse(localStorage.getItem('orcamentos_historico_v1') ?? '[]')).toHaveLength(1);
  });

  it('com 2 orçamentos, volta o MAIS RECENTE', async () => {
    render(<App />);
    gerar('Filtro\tR$ 50,00', 'ANA', '51911112222');
    await new Promise((r) => setTimeout(r, 5));
    gerar('Pneu\tR$ 900,00', 'BIA', '51933334444');
    fireEvent.click(screen.getByRole('button', { name: 'Limpar lista, revisão e WhatsApp' }));
    fireEvent.click(botaoVoltar());
    expect(campo('Nome do cliente').value).toBe('BIA');
    expect(campo('Itens do adicional').value).toBe('Pneu\tR$ 900,00');
  });

  it('lista digitada e ainda não gerada: pergunta; "cancelar" mantém o que está na tela', () => {
    render(<App />);
    gerar('Filtro\tR$ 50,00', 'ANA', '51911112222');
    fireEvent.change(campo('Itens do adicional'), { target: { value: 'Coisa nova\tR$ 7,00' } });
    const conf = vi.spyOn(window, 'confirm').mockReturnValue(false);
    fireEvent.click(botaoVoltar());
    expect(conf).toHaveBeenCalledTimes(1);
    expect(campo('Itens do adicional').value).toBe('Coisa nova\tR$ 7,00');
    conf.mockReturnValue(true);
    fireEvent.click(botaoVoltar());
    expect(campo('Itens do adicional').value).toBe('Filtro\tR$ 50,00');
  });
});
