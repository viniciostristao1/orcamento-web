// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import RevisoesApp from '../src/revisoes/RevisoesApp';
import {
  REVISOES_HISTORICO_KEY,
  REVISOES_ULTIMA_BUSCA_KEY,
  type RevisaoAgendada,
} from '../src/revisoes/utils/historicoRevisoes';

Element.prototype.scrollIntoView = Element.prototype.scrollIntoView ?? (() => {});

const item = (id: string, chassi: string, dataPrevista: string): RevisaoAgendada => ({
  id,
  criadoEm: '20/11/2026 10:00:00',
  chassi,
  veiculo: 'HILUX',
  nome: 'JOAO',
  telefone: '51999999999',
  ultimaAbertura: '20/11/2025',
  ultimoKm: 10000,
  kmAlvo: 20000,
  revisaoProxima: 2,
  dataPrevista,
  motivoPrevisao: 'limite',
  ritmoKmPorDia: null,
  lembreteEm: null,
  chamado: false,
  nota: '',
  observacao: '',
});

const CHASSI_A = '8AJYY59G4F6528539'; // prevista 10/12/2026
const CHASSI_B = '9BRBY3BE1T4079731'; // prevista 15/01/2027

const semear = (busca: string | null) => {
  localStorage.setItem(
    REVISOES_HISTORICO_KEY,
    JSON.stringify([item('a', CHASSI_A, '10/12/2026'), item('b', CHASSI_B, '15/01/2027')]),
  );
  if (busca === null) localStorage.removeItem(REVISOES_ULTIMA_BUSCA_KEY);
  else localStorage.setItem(REVISOES_ULTIMA_BUSCA_KEY, busca);
};

const cartoes = (container: HTMLElement) =>
  Array.from(container.querySelectorAll('[data-revisao]')).map(
    (d) =>
      [...d.querySelectorAll('.font-mono')]
        .find((e) => e.tagName === 'SPAN')
        ?.textContent?.slice(0, 17),
  );

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  cleanup();
  localStorage.clear();
});

describe('destaque sem apagar a data (aba Revisões)', () => {
  it('data anotada + destaque: lista inteira visível, campo e storage intactos, card destacado', () => {
    semear('20/01/2027'); // anotação do usuário: NÃO esconde nada (v0.257)
    const { container, rerender } = render(<RevisoesApp destaqueId={null} destaqueVez={0} />);
    expect(cartoes(container)).toEqual([CHASSI_A, CHASSI_B]);
    rerender(<RevisoesApp destaqueId="b" destaqueVez={1} />);
    const campo = screen.getByLabelText('Data da última pesquisa') as HTMLInputElement;
    expect(campo.value).toBe('2027-01-20');
    expect(localStorage.getItem(REVISOES_ULTIMA_BUSCA_KEY)).toBe('20/01/2027');
    expect(cartoes(container)).toEqual([CHASSI_A, CHASSI_B]);
    expect(container.querySelector('[data-destaque="1"]')).not.toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Buscar na lista' }));
    expect(screen.getByText('Exibindo 2 de 2 registros')).toBeTruthy();
  });

  it('mudar a data não mexe na lista nem no destaque', () => {
    semear('20/01/2027');
    const { container, rerender } = render(<RevisoesApp destaqueId={null} destaqueVez={0} />);
    rerender(<RevisoesApp destaqueId="b" destaqueVez={1} />);
    fireEvent.change(screen.getByLabelText('Data da última pesquisa'), { target: { value: '2026-12-01' } });
    expect((screen.getByLabelText('Data da última pesquisa') as HTMLInputElement).value).toBe('2026-12-01');
    expect(localStorage.getItem(REVISOES_ULTIMA_BUSCA_KEY)).toBe('01/12/2026');
    expect(cartoes(container)).toEqual([CHASSI_A, CHASSI_B]);
  });

  it('a busca filtra normalmente com destaque ativo', () => {
    semear('20/01/2027');
    const { container, rerender } = render(<RevisoesApp destaqueId={null} destaqueVez={0} />);
    rerender(<RevisoesApp destaqueId="b" destaqueVez={1} />);
    fireEvent.click(screen.getByRole('button', { name: 'Buscar na lista' }));
    fireEvent.change(screen.getByLabelText('Buscar por nome ou chassi'), { target: { value: 'ZZZ' } });
    expect(cartoes(container)).toEqual([]);
    expect(screen.getByText(/Nenhuma previsão com “ZZZ”/)).toBeTruthy();
  });

  it('destaque de id inexistente não quebra a lista', () => {
    semear('01/12/2026');
    const { container, rerender } = render(<RevisoesApp destaqueId={null} destaqueVez={0} />);
    expect(cartoes(container)).toEqual([CHASSI_A, CHASSI_B]);
    rerender(<RevisoesApp destaqueId="fantasma" destaqueVez={1} />);
    expect(cartoes(container)).toEqual([CHASSI_A, CHASSI_B]);
    expect((screen.getByLabelText('Data da última pesquisa') as HTMLInputElement).value).toBe('2026-12-01');
  });
});
