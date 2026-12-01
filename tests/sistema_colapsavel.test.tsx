// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import App from '../src/App';
import { COLAPSADOS_KEY } from '../src/utils/colapsados';
import { RASCUNHO_KEY } from '../src/utils/rascunho';
import { ULTIMO_KEY } from '../src/utils/ultimoOrcamento';

// O jsdom não implementa scrollIntoView, mas o app chama num setTimeout.
Element.prototype.scrollIntoView = Element.prototype.scrollIntoView ?? (() => {});

afterEach(() => {
  cleanup();
  localStorage.removeItem(RASCUNHO_KEY);
  localStorage.removeItem(ULTIMO_KEY);
  localStorage.removeItem('orcamentos_historico_v1');
  localStorage.removeItem(COLAPSADOS_KEY);
});

const NUMERO = 'Ex.: 4471';

describe('ORÇAMENTO DO SISTEMA minimizável', () => {
  it('setinha minimiza/expande; minimizado mostra só o cabeçalho', () => {
    render(<App />);
    expect(screen.getByRole('button', { name: 'Ocultar ORÇAMENTO DO SISTEMA' })).toBeTruthy();
    expect(screen.getByPlaceholderText(NUMERO)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Ocultar ORÇAMENTO DO SISTEMA' }));
    expect(screen.getByRole('button', { name: 'Mostrar ORÇAMENTO DO SISTEMA' })).toBeTruthy();
    // Campos somem; botões do cabeçalho ficam.
    expect(screen.queryByPlaceholderText(NUMERO)).toBeNull();
    expect(screen.queryByPlaceholderText('Ex.: 24/09/2026')).toBeNull();
    expect(screen.queryByText('Usar no orçamento manual')).toBeNull();
    expect(screen.getAllByRole('button', { name: 'Histórico' })).toHaveLength(2); // CLAUDE + SISTEMA (v0.235)
    expect(screen.getByRole('button', { name: 'Limpar extração' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Novo arquivo' })).toBeTruthy();
    // Expandir mostra tudo de novo.
    fireEvent.click(screen.getByRole('button', { name: 'Mostrar ORÇAMENTO DO SISTEMA' }));
    expect(screen.getByPlaceholderText(NUMERO)).toBeTruthy();
  });

  it('minimizar não apaga o digitado', () => {
    render(<App />);
    fireEvent.change(screen.getByPlaceholderText(NUMERO), { target: { value: '4471' } });
    fireEvent.click(screen.getByRole('button', { name: 'Ocultar ORÇAMENTO DO SISTEMA' }));
    fireEvent.click(screen.getByRole('button', { name: 'Mostrar ORÇAMENTO DO SISTEMA' }));
    expect((screen.getByPlaceholderText(NUMERO) as HTMLInputElement).value).toBe('4471');
  });

  it('estado persiste ao recarregar (mesma regra de AJUSTE/RESUMO)', () => {
    const { unmount } = render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Ocultar ORÇAMENTO DO SISTEMA' }));
    expect(JSON.parse(localStorage.getItem(COLAPSADOS_KEY) ?? '{}').sistema).toBe(true);
    unmount();
    cleanup();
    render(<App />);
    expect(screen.getByRole('button', { name: 'Mostrar ORÇAMENTO DO SISTEMA' })).toBeTruthy();
    expect(screen.queryByPlaceholderText(NUMERO)).toBeNull();
  });

  it('save antigo de 4 chaves vale: mantém o que tinha + sistema aberto', () => {
    localStorage.setItem(
      COLAPSADOS_KEY,
      JSON.stringify({ descricao: false, dados: false, ajuste: true, resumo: false }),
    );
    render(<App />);
    // AJUSTE continua fechado (conteúdo some)...
    expect(screen.queryByPlaceholderText('Ex: 1 50,00')).toBeNull();
    // ...e o SISTEMA abre (sem resetar nada).
    expect(screen.getByRole('button', { name: 'Ocultar ORÇAMENTO DO SISTEMA' })).toBeTruthy();
    expect(screen.getByPlaceholderText(NUMERO)).toBeTruthy();
  });

  it('formato realmente inválido volta ao padrão (tudo aberto)', () => {
    localStorage.setItem(COLAPSADOS_KEY, JSON.stringify({ ajuste: 'sim' }));
    render(<App />);
    expect(screen.getByPlaceholderText(NUMERO)).toBeTruthy();
    expect(screen.getByPlaceholderText('Ex: 1 50,00')).toBeTruthy();
  });
});
