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

// Desde 23/12/2026 o SISTEMA é o lado "PDF do sistema" do cartão Itens (sem setinha própria).
// O que já estava salvo no navegador continua valendo.
describe('estado recolhido salvo por versões antigas', () => {
  it('save antigo de 4 chaves vale: mantém o que tinha', () => {
    localStorage.setItem(COLAPSADOS_KEY, JSON.stringify({ descricao: false, dados: false, ajuste: true, resumo: false }));
    render(<App />);
    expect(screen.queryByPlaceholderText('Ex: 1 50,00')).toBeNull(); // AJUSTE segue fechado
    expect(screen.getByPlaceholderText(NUMERO)).toBeTruthy();
  });

  it('SISTEMA recolhido na versão antiga não esconde os campos na nova', () => {
    localStorage.setItem(COLAPSADOS_KEY, JSON.stringify({ sistema: true, descricao: false, dados: false, ajuste: false, resumo: false }));
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'PDF do sistema' }));
    expect(screen.getByPlaceholderText(NUMERO).closest('.hidden')).toBeNull();
  });

  it('formato realmente inválido volta ao padrão (tudo aberto)', () => {
    localStorage.setItem(COLAPSADOS_KEY, JSON.stringify({ ajuste: 'sim' }));
    render(<App />);
    expect(screen.getByPlaceholderText(NUMERO)).toBeTruthy();
    expect(screen.getByPlaceholderText('Ex: 1 50,00')).toBeTruthy();
  });
});
