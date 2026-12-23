// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

// jsdom não desenha: o PNG vem pronto (8 bytes do cabeçalho de um PNG).
const exportar = vi.hoisted(() => vi.fn(async (_no: HTMLElement, _op?: unknown) => 'data:image/png;base64,iVBORw0KGgo='));
vi.mock('../src/utils/exportImage', async (importOriginal) => {
  const real = await importOriginal<typeof import('../src/utils/exportImage')>();
  return { ...real, exportarPng: exportar };
});

import App from '../src/App';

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
  exportar.mockClear();
  delete janela.ClipboardItem;
  localStorage.clear();
});

const abrirFlyer = () => {
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: 'Tire Flyer' }));
};
const botao = () => screen.getByRole('button', { name: 'Copiar imagem do flyer' });

describe('Copiar imagem do Tire Flyer', () => {
  it('copia o PNG do flyer e o botão avisa "Imagem copiada!"', async () => {
    const escrever = vi.fn(async (_itens: ItemFalso[]) => {});
    Object.assign(navigator, { clipboard: { write: escrever, writeText: vi.fn(async () => {}) } });
    janela.ClipboardItem = ItemFalso;
    abrirFlyer();
    fireEvent.click(botao());
    await waitFor(() => expect(escrever).toHaveBeenCalledTimes(1));
    const blob = await escrever.mock.calls[0][0][0].dados['image/png'];
    expect([blob.type, blob.size]).toEqual(['image/png', 8]);
    // é o flyer (não o orçamento), na mesma qualidade do baixar
    expect(exportar.mock.calls[0][0].getAttribute('data-saida')).toBe('flyer');
    expect(exportar.mock.calls[0][1]).toMatchObject({ pixelRatio: 2 });
    await waitFor(() => expect(botao().getAttribute('title')).toBe('Imagem copiada!'));
  });

  it('fica embaixo da prévia: WhatsApp, Copiar, Imprimir', () => {
    abrirFlyer();
    const imprimir = screen.getByRole('button', { name: 'Imprimir' });
    const zap = screen.getByRole('button', { name: 'Conversar no WhatsApp (flyer)' });
    expect(zap.compareDocumentPosition(botao()) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(botao().compareDocumentPosition(imprimir) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('flyer vazio ou navegador sem suporte: avisa e não copia', () => {
    Object.assign(navigator, { clipboard: { writeText: vi.fn(async () => {}) } });
    const alerta = vi.spyOn(window, 'alert').mockImplementation(() => {});
    abrirFlyer();
    fireEvent.click(botao());
    expect(alerta).toHaveBeenLastCalledWith(expect.stringContaining('não deixa copiar imagem'));
    fireEvent.change(document.querySelector('textarea[placeholder^="Cole aqui a tabela"]')!, { target: { value: '215/50R17' } });
    fireEvent.click(screen.getByRole('button', { name: 'Processar e Atualizar Flyer' }));
    fireEvent.click(botao());
    expect(alerta).toHaveBeenLastCalledWith(expect.stringContaining('O flyer está vazio'));
    expect(exportar).not.toHaveBeenCalled();
  });
});
