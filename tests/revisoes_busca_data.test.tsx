// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import App from '../src/App';
import { REVISOES_HISTORICO_KEY, REVISOES_ULTIMA_BUSCA_KEY } from '../src/revisoes/utils/historicoRevisoes';

Element.prototype.scrollIntoView = Element.prototype.scrollIntoView ?? (() => {});

afterEach(() => {
  cleanup();
  localStorage.clear();
});

// Relato 11/12/2026: "Contatados (32)" mas só 3 na tela, e o cliente chamado no WhatsApp não aparecia na busca.
// Causa: a data do campo (anotação da última pesquisa do usuário) filtrava a lista e a busca. Ela NÃO é filtro.
const item = (i: number, nome: string, dataPrevista: string, chamado: boolean) => ({
  id: `seed-${i}`,
  criadoEm: new Date().toISOString(),
  chassi: `8AJBA3FS0S234567${i}`,
  veiculo: 'HILUX CD DSL 4X4 SRV AT',
  nome,
  telefone: `5199999000${i}`,
  ultimaAbertura: '28/09/2026',
  ultimoKm: 30000,
  kmAlvo: 40000,
  revisaoProxima: 4,
  dataPrevista,
  motivoPrevisao: 'limite',
  ritmoKmPorDia: 25.4,
  chamado,
  lembreteEm: null,
  observacao: '',
  nota: '',
});

const abrir = () => {
  localStorage.setItem(
    REVISOES_HISTORICO_KEY,
    JSON.stringify([
      item(1, 'CLIENTE NOVO', '20/12/2026', true),
      item(2, 'CLIENTE ANTIGO', '01/09/2026', true),
      item(3, 'CLIENTE PROXIMA', '01/09/2026', false),
    ]),
  );
  localStorage.setItem(REVISOES_ULTIMA_BUSCA_KEY, '10/12/2026');
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: 'Revisões' }));
  fireEvent.click(screen.getByRole('tab', { name: /Contatados/ }));
};

describe('Revisões: a data do campo é só anotação (não filtra)', () => {
  it('Contatados mostra TODOS (contador = linhas), qualquer que seja a data anotada', () => {
    abrir();
    expect(screen.getByRole('tab', { name: /Contatados \(2\)/ })).toBeTruthy();
    expect(document.querySelectorAll('tr[data-revisao]')).toHaveLength(2);
    expect(screen.getByText(/Exibindo 2 de 2 registros/)).toBeTruthy();
  });

  it('a busca acha o contatado com previsão antes da data anotada', () => {
    abrir();
    fireEvent.click(screen.getByRole('button', { name: 'Buscar na lista' }));
    fireEvent.change(screen.getByLabelText('Buscar por nome ou chassi'), { target: { value: 'ANTIGO' } });
    const linhas = document.querySelectorAll('tr[data-revisao]');
    expect(linhas).toHaveLength(1);
    expect(linhas[0].getAttribute('data-revisao')).toBe('seed-2');
  });

  it('busca de quem está só na outra aba diz onde ele está', () => {
    abrir();
    fireEvent.click(screen.getByRole('button', { name: 'Buscar na lista' }));
    fireEvent.change(screen.getByLabelText('Buscar por nome ou chassi'), { target: { value: 'PROXIMA' } });
    expect(document.querySelectorAll('tr[data-revisao]')).toHaveLength(0);
    expect(screen.getByText(/há 1 na aba Próximas/)).toBeTruthy();
  });
});
