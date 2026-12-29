// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from '../src/App';
import { REVISOES_HISTORICO_KEY, atualizarContatoRevisao } from '../src/revisoes/utils/historicoRevisoes';
import { mensagemRevisao, modeloCurto } from '../src/revisoes/utils/mensagemRevisao';

const ritmo = { motivoPrevisao: 'ritmo' as const, ultimaAbertura: '28/09/2026' };
const manha = new Date(2026, 11, 29, 9, 0);
const semear = (telefone: string) =>
  localStorage.setItem(REVISOES_HISTORICO_KEY, JSON.stringify([{
    id: 'r1', criadoEm: '01/12/2026', chassi: '8AJBA3FS0S2345679', veiculo: 'HILUX CD DSL 4X4 SRV AT', nome: 'CLIENTE TESTE', telefone,
    ultimaAbertura: '28/09/2026', ultimoKm: 43660, kmAlvo: 53660, revisaoProxima: 5, dataPrevista: '25/12/2026', lembreteEm: '2026-01-01T09:00',
  }]));
const botao = () => screen.getByRole('button', { name: 'Mandar mensagem de revisão para CLIENTE TESTE' });

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  localStorage.clear();
});

describe('mensagem de revisão no lembrete', () => {
  it('texto do usuário, com o modelo e o km da previsão', () => {
    expect(mensagemRevisao({ ...ritmo, veiculo: 'HILUX CD DSL 4X4 SRV AT', kmAlvo: 53660 }, manha)).toBe(
      'Bom dia. Aqui é Vinícios da Toyota Weiand Lajeado. Cuidamos da sua HILUX aqui na loja e, pelos registros, ela pode estar próxima dos 53.660 km pelo seu ritmo. Quer que eu deixe um horário reservado?',
    );
    const tarde = mensagemRevisao({ ...ritmo, veiculo: 'COROLLA - FLEX', kmAlvo: 30000 }, new Date(2026, 11, 29, 14, 0));
    expect(tarde).toContain('Boa tarde. ');
    expect(tarde).toContain('Cuidamos do seu COROLLA aqui na loja e, pelos registros, ele pode estar próximo dos 30.000 km');
    expect(mensagemRevisao({ ...ritmo, veiculo: '', kmAlvo: 30000 }, manha)).toContain('do seu Toyota aqui');
  });

  it('previsão pelo tempo fala de 1 ano, sem km', () => {
    const r = { veiculo: 'HILUX CD', kmAlvo: 53660, motivoPrevisao: 'limite' as const, ultimaAbertura: '27/12/2025' };
    expect(mensagemRevisao(r, manha)).toBe(
      'Bom dia. Aqui é Vinícios da Toyota Weiand Lajeado. Cuidamos da sua HILUX aqui na loja e, pelos registros, ela está completando 1 ano da última revisão. Quer que eu deixe um horário reservado?',
    );
    expect(mensagemRevisao({ ...r, veiculo: 'YARIS HB', ultimaAbertura: '10/10/2025' }, manha)).toContain('pelos registros, já faz mais de 1 ano da última revisão.');
  });

  it('só o modelo, sem a versão', () => {
    const casos = { 'YARIS HB XL PLUS CON AT': 'YARIS', 'SW4 SUV HIGH + Diamond': 'SW4', 'HILUX SW4 SRX': 'SW4', 'COROLLA CROSS XRE': 'COROLLA CROSS', 'Toyota Etios X': 'ETIOS', '': '' };
    for (const [veiculo, modelo] of Object.entries(casos)) expect(modeloCurto(veiculo)).toBe(modelo);
  });

  it('o botão abre a conversa com a mensagem e não conclui o lembrete', () => {
    const abrir = vi.fn((_url: string) => null);
    vi.stubGlobal('open', abrir);
    semear('51999990001');
    render(<App />);
    fireEvent.click(botao());
    const url = new URL(abrir.mock.calls[0][0]);
    expect(url.origin + url.pathname).toBe('https://wa.me/5551999990001');
    expect(url.searchParams.get('text')).toMatch(/Cuidamos da sua HILUX .* dos 53\.660 km/);
    expect(botao()).toBeTruthy();
  });

  it('sem telefone: apagado e o clique diz o que falta; com o número digitado, acende', () => {
    const abrir = vi.fn();
    const alerta = vi.fn();
    vi.stubGlobal('open', abrir);
    vi.stubGlobal('alert', alerta);
    semear('');
    render(<App />);
    expect(botao().className).toContain('opacity-40');
    fireEvent.click(botao());
    expect(abrir).not.toHaveBeenCalled();
    expect(alerta.mock.calls[0][0]).toContain('sem WhatsApp válido');
    act(() => { atualizarContatoRevisao('r1', 'CLIENTE TESTE', '51999990001'); });
    expect(botao().className).not.toContain('opacity-40');
  });
});
