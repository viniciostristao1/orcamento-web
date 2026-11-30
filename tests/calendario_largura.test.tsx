// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import App from '../src/App';

afterEach(() => {
  cleanup();
  localStorage.clear();
});

const irParaCalendario = () => {
  render(<App />);
  (screen.getByRole('button', { name: 'Calendário' }) as HTMLElement).click();
};

describe('calendário mais estreito (só nesta aba)', () => {
  it('container a 60% no desktop e dias compactos', () => {
    irParaCalendario();
    const raiz = document.querySelector('[data-calendario]') as HTMLElement;
    expect(raiz).not.toBeNull();
    expect(raiz.className).toContain('lg:w-[60%]');
    // Quadrados dos dias (com e sem número) compactos.
    const dias = [...raiz.querySelectorAll('div.min-h-\\[44px\\]')];
    expect(dias.length).toBeGreaterThan(28);
    expect(raiz.querySelector('[class*="min-h-[58px]"]')).toBeNull();
  });
});
