// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import App from '../src/App';

Element.prototype.scrollIntoView = Element.prototype.scrollIntoView ?? (() => {});
afterEach(() => {
  cleanup();
  localStorage.clear();
});

const CHAVE_HIST = 'flyer_historico_v1';
const tabela = () => screen.getByPlaceholderText('Cole aqui a tabela de pneus...') as HTMLTextAreaElement;
const contato = () => screen.getByPlaceholderText(/Nome, placa/) as HTMLInputElement;
const telefone = () => screen.getByPlaceholderText(/Telefone \(DDD \+ número\)/) as HTMLInputElement;

// v0.236: a borracha do DADOS DA TABELA limpa também o CONTATO, sem tocar no histórico.
describe('borracha do DADOS DA TABELA (Tire Flyer)', () => {
  it('limpa tabela, contato e telefone; o histórico salvo continua igual', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Tire Flyer' }));
    fireEvent.change(contato(), { target: { value: 'FULANO TESTE / ABC1D23' } });
    fireEvent.change(telefone(), { target: { value: '51 90000-0000' } });
    fireEvent.click(screen.getByRole('button', { name: 'Processar e Atualizar Flyer' }));
    const antes = localStorage.getItem(CHAVE_HIST);
    expect(JSON.parse(antes ?? '[]')).toHaveLength(1);

    fireEvent.click(screen.getByRole('button', { name: 'Limpar tabela e contato' }));
    expect(tabela().value).toBe('');
    expect(contato().value).toBe('');
    expect(telefone().value).toBe('');
    expect(localStorage.getItem(CHAVE_HIST)).toBe(antes);
  });

  it('as borrachas de cada campo do CONTATO continuam limpando só o seu campo', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Tire Flyer' }));
    fireEvent.change(contato(), { target: { value: 'FULANO TESTE' } });
    fireEvent.change(telefone(), { target: { value: '51 90000-0000' } });
    fireEvent.click(screen.getByRole('button', { name: 'Limpar Contato' }));
    expect(contato().value).toBe('');
    expect(telefone().value).toBe('51 90000-0000');
    expect(tabela().value).not.toBe('');
    fireEvent.click(screen.getByRole('button', { name: 'Limpar Telefone' }));
    expect(telefone().value).toBe('');
  });
});
