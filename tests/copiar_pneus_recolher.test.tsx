// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import App from '../src/App';
import { COPIAR_PNEUS_RECOLHIDO_KEY, lerCopiarPneusRecolhido } from '../src/tire/utils/copiarPneus';
import { CHAVES_BACKUP } from '../src/utils/backup';

// COPIAR PNEUS (aba Tire Flyer) com seta para recolher — pedido de 10/12/2026.
afterEach(() => {
  cleanup();
  localStorage.clear();
});

const abrirTireFlyer = () => {
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: 'Tire Flyer' }));
};

const caixa = () => screen.getByText('COPIAR PNEUS').closest('[data-neon-box]') as HTMLElement;

describe('COPIAR PNEUS recolhível', () => {
  it('a seta recolhe e mostra; o copiar fica no cabeçalho; lembra ao reabrir', () => {
    abrirTireFlyer();
    expect(caixa().querySelector('pre')).not.toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Ocultar COPIAR PNEUS' }));
    expect(caixa().querySelector('pre')).toBeNull();
    // Recolhido, o botão de copiar continua à mão.
    expect(caixa().querySelector('button[aria-label="Copiar pneus"]')).not.toBeNull();
    expect(localStorage.getItem(COPIAR_PNEUS_RECOLHIDO_KEY)).toBe('1');

    // Reabrir o app: continua recolhido.
    cleanup();
    abrirTireFlyer();
    expect(caixa().querySelector('pre')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Mostrar COPIAR PNEUS' }));
    expect(caixa().querySelector('pre')).not.toBeNull();
    expect(localStorage.getItem(COPIAR_PNEUS_RECOLHIDO_KEY)).toBe('0');
  });

  it('nada salvo = aberto; a escolha entra no backup geral', () => {
    expect(lerCopiarPneusRecolhido()).toBe(false);
    expect(CHAVES_BACKUP).toContain(COPIAR_PNEUS_RECOLHIDO_KEY);
  });
});
