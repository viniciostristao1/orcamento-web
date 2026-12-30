// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import App from '../src/App';
import {
  REVISOES_HISTORICO_KEY,
  adicionarAhistoricoRevisoes,
  atualizarChamadoRevisao,
  atualizarLembreteRevisao,
  limparLembretesDeContatados,
  listarHistoricoRevisoes,
} from '../src/revisoes/utils/historicoRevisoes';
import { listarTodosLembretes } from '../src/utils/lembretes';

// Relato 30/12/2026: cliente marcado como contatado, mas a caixinha do alto e o lembrete da lateral continuavam.
const item = (i: number, extra: object = {}) => ({
  chassi: `8AJBA3FS0S234567${i}`, veiculo: 'HILUX CD DSL 4X4', nome: `CLIENTE ${i}`, telefone: '51999990001',
  ultimaAbertura: '25/12/2025', ultimoKm: 80000, kmAlvo: 90000, revisaoProxima: 9, dataPrevista: '20/01/2026',
  lembreteEm: '2026-01-20T09:00', ...extra,
});
const semear = (itens: object[]) =>
  localStorage.setItem(REVISOES_HISTORICO_KEY, JSON.stringify(itens.map((r, i) => ({ id: `r${i + 1}`, criadoEm: '01/01/2026 10:00:00', ...r }))));
const nomes = () => listarTodosLembretes().map((l) => l.rotulo);

beforeEach(() => {
  cleanup();
  Element.prototype.scrollIntoView = () => {}; // o jsdom não rola a tela
  localStorage.clear();
});

describe('contatado conclui o lembrete de Revisão', () => {
  it('marcar tira o lembrete e desmarcar devolve o mesmo', () => {
    semear([item(1), item(2)]);
    atualizarChamadoRevisao('r1', true);
    expect(nomes()).toEqual(['CLIENTE 2']);
    atualizarChamadoRevisao('r1', false);
    expect(nomes().sort()).toEqual(['CLIENTE 1', 'CLIENTE 2']);
    expect(listarHistoricoRevisoes()[0].lembreteEm).toBe('2026-01-20T09:00');
  });

  it('lembrete novo num contatado vale, e desmarcar não traz o antigo por cima', () => {
    semear([item(1)]);
    atualizarChamadoRevisao('r1', true);
    atualizarLembreteRevisao('r1', '2027-02-01T09:00');
    expect(nomes()).toEqual(['CLIENTE 1']);
    atualizarChamadoRevisao('r1', false);
    expect(listarHistoricoRevisoes()[0].lembreteEm).toBe('2027-02-01T09:00');
    atualizarLembreteRevisao('r1', null); // concluído à mão: não ressuscita
    atualizarChamadoRevisao('r1', true);
    atualizarChamadoRevisao('r1', false);
    expect(listarHistoricoRevisoes()[0].lembreteEm).toBeNull();
  });

  it('previsão nova do mesmo chassi, já contatado, marca o lembrete novo', () => {
    semear([item(1)]);
    atualizarChamadoRevisao('r1', true);
    adicionarAhistoricoRevisoes(item(1, { dataPrevista: '20/01/2028', lembreteEm: '2028-01-20T09:00' }) as never);
    expect(listarTodosLembretes().map((l) => l.quando)).toEqual(['2028-01-20T09:00']);
  });

  it('os que já estavam presos saem uma vez só; os marcados à mão e os futuros ficam', () => {
    semear([
      item(1, { chamado: true }),
      item(2, { chamado: true, lembreteEm: '2026-01-27T09:00' }), // reprogramado à mão
      item(3, { chamado: true, dataPrevista: '20/01/2099', lembreteEm: '2099-01-20T09:00' }),
      item(4),
    ]);
    limparLembretesDeContatados();
    expect(nomes().sort()).toEqual(['CLIENTE 2', 'CLIENTE 3', 'CLIENTE 4']);
    expect(listarHistoricoRevisoes()).toHaveLength(4);
    atualizarLembreteRevisao('r1', '2026-01-20T09:00');
    limparLembretesDeContatados();
    expect(nomes()).toContain('CLIENTE 1');
  });

  it('na tela: a caixinha do alto some na hora ao marcar', () => {
    semear([item(1), item(2)]);
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /^Revisões/ }));
    // Só a caixinha do alto mostra o nome como texto de botão (na lista ele é um campo).
    const noAlto = (nome: string) => screen.queryAllByRole('button').filter((x) => x.textContent?.includes(nome)).length;
    expect([noAlto('CLIENTE 1'), noAlto('CLIENTE 2')]).toEqual([1, 1]);
    const linha = screen.getByDisplayValue('CLIENTE 1').closest('tr') as HTMLElement;
    fireEvent.click(within(linha).getByLabelText('Marcar como chamado'));
    expect([noAlto('CLIENTE 1'), noAlto('CLIENTE 2')]).toEqual([0, 1]);
  });

  // Relato 30/12/2026: o clique na caixinha levava ao cliente, mas já apagava o lembrete.
  it('na tela: clicar na caixinha leva ao cliente sem concluir; só o OK conclui', () => {
    semear([item(1)]);
    render(<App />);
    const caixinha = () => screen.queryByRole('button', { name: 'Ir para revisão CLIENTE 1' });
    fireEvent.click(caixinha() as HTMLElement);
    expect(caixinha()).not.toBeNull();
    expect(caixinha()?.title).toContain('sem concluir');
    expect(listarHistoricoRevisoes()[0].lembreteEm).toBe('2026-01-20T09:00');
    fireEvent.click(screen.getByLabelText('Marcar como chamado'));
    expect(caixinha()).toBeNull();
  });
});
