// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from '../src/App';
import { REVISOES_HISTORICO_KEY } from '../src/revisoes/utils/historicoRevisoes';

Element.prototype.scrollIntoView = Element.prototype.scrollIntoView ?? (() => {});
afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.restoreAllMocks();
});

const TEXTO = (chassi: string) => [
  `Chassi: ${chassi}`,
  'Veículo: YARIS HB XL PLUS CON AT\tKatashiki: NSP151L-HHXRGG',
  'Posição', 'Abertura', 'KM', 'Distribuidor', 'OS', 'Sts', 'Item', 'Tipo', 'Descrição',
  '2\t14/10/2026\t60306\t1 - OFICINA EXEMPLO LTDA\t100001\tF\t1\tCSP\tREVISAO 06 60000 X',
  '3\t30/12/2025\t52260\t1 - OFICINA EXEMPLO LTDA\t100002\tF\t1\tCSP\t5 REVISAO 50 000 X',
].join('\n');

const salvos = () => JSON.parse(localStorage.getItem(REVISOES_HISTORICO_KEY) ?? '[]') as { chassi: string; nome: string; telefone: string }[];
const processar = (chassi: string) => {
  fireEvent.change(screen.getByLabelText('Texto das passagens do portal Toyota'), { target: { value: TEXTO(chassi) } });
  fireEvent.click(screen.getByRole('button', { name: 'Processar revisões' }));
};
const adicionar = () => fireEvent.click(screen.getByRole('button', { name: 'Adicionar previsão à lista' }));

describe('Adicionar à lista (aba Revisões)', () => {
  it('sem nome e sem telefone, depois com nome e telefone: o item aparece e é atualizado', () => {
    vi.spyOn(window, 'alert').mockImplementation(() => {});
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Revisões' }));
    processar('9BRBD48E8R2345678');
    adicionar(); // vazio: hoje entra na lista sem nome e sem telefone
    expect(salvos().map((r) => [r.nome, r.telefone])).toEqual([['', '']]);
    expect(document.querySelectorAll('tr[data-revisao]')).toHaveLength(1);
    fireEvent.change(screen.getByPlaceholderText(/Nome do cliente — ex/), { target: { value: 'FULANO TESTE' } });
    fireEvent.change(screen.getByPlaceholderText(/WhatsApp — ex/), { target: { value: '51999990001' } });
    adicionar();
    expect(salvos().map((r) => [r.nome, r.telefone])).toEqual([['FULANO TESTE', '51999990001']]);
    expect(document.querySelectorAll('tr[data-revisao]')).toHaveLength(1);
  });

  // Causa do relato "não vai para a lista": colar o texto do cliente seguinte SEM apertar o ▶ mantinha os dados
  // do cliente anterior; o "Adicionar" regravava o veículo antigo (com o nome/telefone novos) e o novo nunca entrava.
  it('colar outro cliente sem apertar o play: o Adicionar grava o NOVO chassi e não mexe no anterior', () => {
    vi.spyOn(window, 'alert').mockImplementation(() => {});
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Revisões' }));
    processar('9BRBD48E8R2345678');
    fireEvent.change(screen.getByPlaceholderText(/Nome do cliente — ex/), { target: { value: 'PRIMEIRO' } });
    adicionar();
    // próximo cliente: só cola (sem Processar)
    fireEvent.change(screen.getByLabelText('Texto das passagens do portal Toyota'), { target: { value: TEXTO('8AJBA3FS0S2345679') } });
    fireEvent.change(screen.getByPlaceholderText(/Nome do cliente — ex/), { target: { value: 'SEGUNDO' } });
    fireEvent.change(screen.getByPlaceholderText(/WhatsApp — ex/), { target: { value: '51999990002' } });
    adicionar();
    const lista = salvos().map((r) => [r.chassi, r.nome, r.telefone]);
    expect(lista).toContainEqual(['8AJBA3FS0S2345679', 'SEGUNDO', '51999990002']);
    expect(lista).toContainEqual(['9BRBD48E8R2345678', 'PRIMEIRO', '']);
    expect(lista).toHaveLength(2);
  });

  it('o botão diz o que aconteceu: salvo, atualizado, ou onde o item está', () => {
    vi.spyOn(window, 'alert').mockImplementation(() => {});
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Revisões' }));
    processar('9BRBD48E8R2345678');
    adicionar();
    expect(screen.getByRole('button', { name: 'Adicionar previsão à lista' }).textContent).toContain('Salvo na lista!');
    adicionar();
    expect(screen.getByRole('button', { name: 'Adicionar previsão à lista' }).textContent).toContain('Atualizado na lista!');
    // marca como contatado e adiciona de novo: avisa que está em CONTATADOS (a aba aberta é Próximas)
    const todos = salvos().map((r) => ({ ...r, chamado: true }));
    localStorage.setItem(REVISOES_HISTORICO_KEY, JSON.stringify(todos));
    adicionar();
    expect(screen.getByRole('button', { name: 'Adicionar previsão à lista' }).textContent).toContain('CONTATADOS');
  });

  // Item adicionado fora do filtro de data (DATA INICIAL fica gravada no navegador): antes sumia da lista.
  it('DATA INICIAL maior que a previsão: o item recém-adicionado aparece mesmo assim', () => {
    vi.spyOn(window, 'alert').mockImplementation(() => {});
    localStorage.setItem('revisoes_ultima_busca_v1', '01/01/2030');
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Revisões' }));
    processar('9BRBD48E8R2345678');
    adicionar();
    expect(salvos()).toHaveLength(1);
    expect(document.querySelectorAll('tr[data-revisao]')).toHaveLength(1);
    expect(screen.getByRole('button', { name: 'Adicionar previsão à lista' }).textContent).toContain('fora da DATA INICIAL');
    // mudar a data solta o item (volta a respeitar o filtro)
    fireEvent.change(screen.getByLabelText(/data inicial/i), { target: { value: '2031-01-01' } });
    expect(document.querySelectorAll('tr[data-revisao]')).toHaveLength(0);
  });

  it('já estava em CONTATADOS: abre a aba CONTATADOS e mostra o item', () => {
    vi.spyOn(window, 'alert').mockImplementation(() => {});
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Revisões' }));
    processar('9BRBD48E8R2345678');
    adicionar();
    localStorage.setItem(REVISOES_HISTORICO_KEY, JSON.stringify(salvos().map((r) => ({ ...r, chamado: true }))));
    adicionar();
    expect(screen.getByRole('tab', { name: /Contatados/ }).getAttribute('aria-selected')).toBe('true');
    expect(document.querySelectorAll('tr[data-revisao]')).toHaveLength(1);
  });

  // Memória do navegador cheia: gravar falhava calado e o botão dizia "Salvo na lista!".
  it('memória cheia: avisa que NÃO gravou (e não diz "Salvo")', () => {
    const alerta = vi.spyOn(window, 'alert').mockImplementation(() => {});
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Revisões' }));
    processar('9BRBD48E8R2345678');
    const original = Storage.prototype.setItem;
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (this: Storage, k: string, v: string) {
      if (k === REVISOES_HISTORICO_KEY) throw new DOMException('cheio', 'QuotaExceededError');
      return original.call(this, k, v);
    });
    adicionar();
    expect(alerta).toHaveBeenCalledTimes(1);
    expect(String(alerta.mock.calls[0][0])).toContain('NÃO foi possível gravar');
    expect(screen.getByRole('button', { name: 'Adicionar previsão à lista' }).textContent).not.toContain('Salvo');
  });
});
