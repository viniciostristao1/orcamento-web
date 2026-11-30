// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from '../src/App';

// O jsdom não implementa scrollIntoView, mas o app chama num setTimeout.
Element.prototype.scrollIntoView = Element.prototype.scrollIntoView ?? (() => {});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  localStorage.clear();
});

const irParaFlyer = () => {
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: 'Tire Flyer' }));
};

describe('Imprimir do Tire Flyer', () => {
  it('botão existe ao lado do WhatsApp, acima do flyer', () => {
    irParaFlyer();
    const imprimir = screen.getByRole('button', { name: 'Imprimir' });
    const zap = screen.getByRole('button', { name: 'Conversar no WhatsApp (flyer)' });
    expect(imprimir.compareDocumentPosition(zap) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    // Área de impressão só aparece na mídia print (nada na tela).
    expect(document.querySelector('.area-impressao-flyer')).toBeNull();
    // Escopo do CSS de impressão só existe com imagem gerada.
    expect(document.querySelector('[data-impressao-flyer]')).toBeNull();
  });

  it('clique gera a imagem e chama a impressão', () => {
    const impressoes: string[] = [];
    vi.stubGlobal('print', () => {
      impressoes.push('print');
    });
    irParaFlyer();
    // jsdom não rasteriza (exportarPng falha) → cai no fallback window.print.
    fireEvent.click(screen.getByRole('button', { name: 'Imprimir' }));
    return new Promise<void>((resolve) => {
      window.setTimeout(() => {
        expect(impressoes.length).toBeGreaterThan(0);
        resolve();
      }, 500);
    });
  });

  it('flyer vazio avisa em vez de imprimir em branco', () => {
    const alertas: string[] = [];
    vi.stubGlobal('alert', (m: string) => {
      alertas.push(m);
    });
    const impressoes: string[] = [];
    vi.stubGlobal('print', () => {
      impressoes.push('print');
    });
    irParaFlyer();
    // Texto sem linhas válidas: processa para um flyer sem pneus.
    const campo = document.querySelector(
      '#tire-flyer textarea, textarea[placeholder^="Cole aqui a tabela"]',
    ) as HTMLTextAreaElement;
    expect(campo).not.toBeNull();
    fireEvent.change(campo, { target: { value: 'sem dados validos' } });
    fireEvent.click(screen.getByRole('button', { name: 'Processar e Atualizar Flyer' }));
    fireEvent.click(screen.getByRole('button', { name: 'Imprimir' }));
    expect(alertas).toHaveLength(1);
    expect(alertas[0]).toMatch(/vazio/);
    expect(impressoes).toHaveLength(0);
  });
});
