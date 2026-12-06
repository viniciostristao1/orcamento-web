// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import App from '../src/App';
import { RASCUNHO_KEY } from '../src/utils/rascunho';
import { ULTIMO_KEY } from '../src/utils/ultimoOrcamento';

Element.prototype.scrollIntoView = Element.prototype.scrollIntoView ?? (() => {});

afterEach(() => {
  cleanup();
  localStorage.removeItem(RASCUNHO_KEY);
  localStorage.removeItem(ULTIMO_KEY);
  localStorage.removeItem('orcamentos_historico_v1');
});

const campo = (n: string) => screen.getByLabelText(n) as HTMLInputElement;
const hist = () => JSON.parse(localStorage.getItem('orcamentos_historico_v1') ?? '[]');
const ger = () => fireEvent.click(screen.getByRole('button', { name: 'Gerar orçamento' }));
const lista = (v: string) => fireEvent.change(campo('Itens do adicional'), { target: { value: v } });

describe('Gerar de novo atualiza o orçamento aberto no lugar (v0.249)', () => {
  it('ajustar lista, nome, telefone e revisão e gerar várias vezes = 1 registro só', () => {
    render(<App />);
    lista('1 Filtro R$ 10,00\n2 Oleo R$ 20,00');
    fireEvent.change(campo('Revisão aprovada (R$)'), { target: { value: '500,00' } });
    ger();
    const id = hist()[0].id;
    const criado = hist()[0].criadoEm;
    fireEvent.change(campo('Nome do cliente'), { target: { value: 'FULANO' } }); ger();
    fireEvent.change(campo('Telefone do cliente (WhatsApp)'), { target: { value: '(51) 99999-0000' } }); ger();
    fireEvent.change(campo('Revisão aprovada (R$)'), { target: { value: '600,00' } }); ger();
    lista('1 Filtro R$ 10,00\n2 Oleo R$ 20,00\n3 Vela R$ 5,00'); ger();
    ger();
    const h = hist();
    expect(h.length).toBe(1);
    expect(h[0].id).toBe(id);
    expect(h[0].criadoEm).toBe(criado);
    expect(h[0].nome).toBe('FULANO');
    expect(h[0].listaAdicional).toContain('Vela');
    expect(h[0].revAprovadaInput).toBe('600,00');
  });

  it('mudou o conteúdo: a aprovação da versão anterior é limpa; só acrescentar nome mantém', () => {
    render(<App />);
    lista('1 Filtro R$ 10,00');
    ger();
    fireEvent.click(screen.getAllByRole('button', { name: /aprov/i }).find((b) => /aprovado/i.test(b.getAttribute('aria-label') ?? '')) as HTMLElement);
    expect(hist()[0].aprovacao).toBe('aprovado');
    fireEvent.change(campo('Nome do cliente'), { target: { value: 'FULANO' } }); ger();
    expect(hist().length).toBe(1);
    expect(hist()[0].aprovacao).toBe('aprovado'); // só identificação: mantém
    lista('1 Filtro R$ 10,00\n2 Vela R$ 5,00'); ger();
    expect(hist().length).toBe(1);
    expect(hist()[0].aprovacao).toBeUndefined(); // lista mudou: nova versão, sem aprovação
  });

  it('trocar o nome/telefone por outro (corrigir digitação) também sobrescreve', () => {
    render(<App />);
    fireEvent.change(campo('Nome do cliente'), { target: { value: 'FULANO' } });
    fireEvent.change(campo('Telefone do cliente (WhatsApp)'), { target: { value: '(51) 99999-0000' } });
    lista('1 Filtro R$ 10,00'); ger();
    fireEvent.change(campo('Nome do cliente'), { target: { value: 'FULANA' } });
    fireEvent.change(campo('Telefone do cliente (WhatsApp)'), { target: { value: '(51) 98888-1111' } });
    lista('1 Vela R$ 5,00'); ger();
    const h = hist();
    expect(h.length).toBe(1);
    expect(h[0].nome).toBe('FULANA');
    expect(h[0].telefone).toContain('98888');
  });

  it('apagar o nome de propósito e gerar de novo deixa o nome vazio', () => {
    render(<App />);
    fireEvent.change(campo('Nome do cliente'), { target: { value: 'FULANO' } });
    lista('1 Filtro R$ 10,00'); ger();
    fireEvent.change(campo('Nome do cliente'), { target: { value: '' } }); ger();
    expect(hist().length).toBe(1);
    expect(hist()[0].nome).toBe('');
  });

  it('depois do + o Gerar cria registro novo e o anterior fica intacto', () => {
    render(<App />);
    fireEvent.change(campo('Nome do cliente'), { target: { value: 'FULANO' } });
    lista('1 Filtro R$ 10,00'); ger();
    fireEvent.click(screen.getByRole('button', { name: 'Limpar tudo para novo orçamento' }));
    lista('1 Vela R$ 5,00'); ger();
    const h = hist();
    expect(h.length).toBe(2);
    expect(h.find((r: { nome: string }) => r.nome === 'FULANO').listaAdicional).toContain('Filtro');
    // e gerar de novo logo depois atualiza esse novo (não cria um terceiro)
    lista('1 Vela R$ 7,00'); ger();
    expect(hist().length).toBe(2);
  });
});
