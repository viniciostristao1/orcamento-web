// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import AvisosArmazenamento from '../src/components/AvisosArmazenamento';
import { avisarHistoricoCortado, avisarHistoricoFalhou } from '../src/utils/limiteHistorico';

afterEach(cleanup);

describe('avisos do histórico na tela (v0.251)', () => {
  it('corte: diz quantos saíram e some no OK', () => {
    render(<AvisosArmazenamento />);
    expect(screen.queryByRole('status')).toBeNull();
    act(() => avisarHistoricoCortado({ qual: 'orçamentos', removidos: 2, max: 500 }));
    expect(screen.getByRole('status').textContent).toContain('2 registros antigos saíram');
    fireEvent.click(screen.getByRole('button', { name: 'OK' }));
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('memória cheia: aviso vermelho fica até fechar', () => {
    render(<AvisosArmazenamento />);
    act(() => avisarHistoricoFalhou('Tire Flyer'));
    expect(screen.getByRole('alert').textContent).toContain('NÃO foi possível salvar no histórico de Tire Flyer');
    fireEvent.click(screen.getByRole('button', { name: 'Fechar' }));
    expect(screen.queryByRole('alert')).toBeNull();
  });
});
