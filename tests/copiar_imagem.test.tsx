// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

// jsdom não desenha: o PNG vem pronto (8 bytes do cabeçalho de um PNG).
vi.mock('../src/utils/exportImage', async (importOriginal) => {
  const real = await importOriginal<typeof import('../src/utils/exportImage')>();
  return { ...real, exportarPng: vi.fn(async () => 'data:image/png;base64,iVBORw0KGgo=') };
});

import App from '../src/App';
import { RASCUNHO_KEY } from '../src/utils/rascunho';
import { ULTIMO_KEY } from '../src/utils/ultimoOrcamento';

Element.prototype.scrollIntoView = Element.prototype.scrollIntoView ?? (() => {});

class ItemFalso {
  dados: Record<string, Promise<Blob> | Blob>;
  constructor(dados: Record<string, Promise<Blob> | Blob>) {
    this.dados = dados;
  }
}
const janela = window as unknown as { ClipboardItem?: unknown };

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  delete janela.ClipboardItem;
  localStorage.removeItem(RASCUNHO_KEY);
  localStorage.removeItem(ULTIMO_KEY);
  localStorage.removeItem('orcamentos_historico_v1');
});

const gerar = () => {
  fireEvent.change(screen.getByLabelText('Itens do adicional'), { target: { value: '1 Filtro R$ 123,45' } });
  fireEvent.click(screen.getByRole('button', { name: 'Gerar orçamento' }));
};

describe('Copiar imagem (v0.252)', () => {
  it('copia o PNG (botão e Alt+C) e o botão vira ✓', async () => {
    const escrever = vi.fn(async (_itens: ItemFalso[]) => {});
    Object.assign(navigator, { clipboard: { write: escrever, writeText: vi.fn(async () => {}) } });
    janela.ClipboardItem = ItemFalso;
    render(<App />);
    gerar();
    const botao = screen.getByRole('button', { name: 'Copiar imagem' });
    expect(botao.getAttribute('title')).toContain('Alt+C');
    fireEvent.click(botao);
    await waitFor(() => expect(escrever).toHaveBeenCalledTimes(1));
    const blob = await escrever.mock.calls[0][0][0].dados['image/png'];
    expect(blob.type).toBe('image/png');
    expect(blob.size).toBe(8);
    await waitFor(() => expect(screen.getByRole('button', { name: 'Copiar imagem' }).getAttribute('title')).toBe('Imagem copiada!'));
    fireEvent.keyDown(document.body, { key: 'c', code: 'KeyC', altKey: true });
    await waitFor(() => expect(escrever).toHaveBeenCalledTimes(2));
  });

  it('navegador sem cópia de imagem: avisa para usar "Baixar imagem"', () => {
    Object.assign(navigator, { clipboard: { writeText: vi.fn(async () => {}) } });
    const alerta = vi.spyOn(window, 'alert').mockImplementation(() => {});
    render(<App />);
    gerar();
    fireEvent.click(screen.getByRole('button', { name: 'Copiar imagem' }));
    expect(alerta).toHaveBeenCalledWith('Este navegador não deixa copiar imagem. Use "Baixar imagem".');
  });
});
