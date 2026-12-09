// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from '../src/App';
import { RASCUNHO_KEY } from '../src/utils/rascunho';
import { ULTIMO_KEY } from '../src/utils/ultimoOrcamento';

Element.prototype.scrollIntoView = Element.prototype.scrollIntoView ?? (() => {});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  localStorage.removeItem(RASCUNHO_KEY);
  localStorage.removeItem(ULTIMO_KEY);
  localStorage.removeItem('orcamentos_historico_v1');
});

type Reg = { id: string; listaAdicional?: string; numeroOrcamento?: string; lembreteEm?: string };
const campo = (n: string) => screen.getByLabelText(n) as HTMLInputElement;
const hist = (): Reg[] => JSON.parse(localStorage.getItem('orcamentos_historico_v1') ?? '[]');
const ger = () => fireEvent.click(screen.getByRole('button', { name: 'Gerar orçamento' }));
const lista = (v: string) => fireEvent.change(campo('Itens do adicional'), { target: { value: v } });
const doc = () => within(document.querySelector('#printable-quote') as HTMLElement);
const tecla = (alvo: Element, opcoes: KeyboardEventInit) => fireEvent.keyDown(alvo, opcoes);
const camadas = () => document.querySelectorAll('.fixed.inset-0').length;
const LISTA = '1 Filtro R$ 123,45\n2 Oleo R$ 67,89';
const LISTA_VELA = `${LISTA}\n3 Vela R$ 5,00`;

describe('Atalhos de teclado (v0.252)', () => {
  it('Ctrl+Enter gera; Ctrl+Shift+Enter salva como orçamento novo (Nº de outro registro sai da cópia)', () => {
    render(<App />);
    lista(LISTA);
    fireEvent.change(screen.getByPlaceholderText('Ex.: 4471'), { target: { value: '4471' } });
    tecla(campo('Itens do adicional'), { key: 'Enter', code: 'Enter', ctrlKey: true });
    expect(hist().length).toBe(1);
    expect(hist()[0].numeroOrcamento).toBe('4471');
    tecla(campo('Itens do adicional'), { key: 'Enter', code: 'Enter', ctrlKey: true, shiftKey: true });
    const h = hist();
    expect(h.length).toBe(2);
    expect(h[0].numeroOrcamento ?? '').toBe('');
    expect(h[1].numeroOrcamento).toBe('4471');
    expect((screen.getByPlaceholderText('Ex.: 4471') as HTMLInputElement).value).toBe('');
    expect(screen.getByText('Salvo como orçamento novo — sem o Nº, que ficou com o anterior')).toBeTruthy();
  });

  it('Alt+N = "+": limpa lista e nome, e o próximo Gerar cria outro registro', () => {
    render(<App />);
    fireEvent.change(campo('Nome do cliente'), { target: { value: 'CLIENTE TESTE' } });
    lista(LISTA);
    ger();
    tecla(document.body, { key: 'n', code: 'KeyN', altKey: true });
    expect(campo('Itens do adicional').value).toBe('');
    expect(campo('Nome do cliente').value).toBe('');
    lista('1 Vela R$ 50,00');
    ger();
    expect(hist().length).toBe(2);
  });

  it('AltGr (Ctrl+Alt) não dispara atalho', () => {
    render(<App />);
    lista(LISTA);
    tecla(campo('Itens do adicional'), { key: 'n', code: 'KeyN', altKey: true, ctrlKey: true });
    expect(campo('Itens do adicional').value).toBe(LISTA);
  });

  it('Alt+H abre e fecha o histórico; Esc fecha (no campo de busca, o 1º Esc só sai do campo)', () => {
    render(<App />);
    lista(LISTA);
    ger();
    const base = camadas();
    tecla(document.body, { key: 'h', code: 'KeyH', altKey: true });
    expect(camadas()).toBe(base + 1);
    tecla(document.body, { key: 'h', code: 'KeyH', altKey: true });
    expect(camadas()).toBe(base);
    tecla(document.body, { key: 'h', code: 'KeyH', altKey: true });
    fireEvent.click(screen.getByRole('button', { name: 'Pesquisar' }));
    const busca = screen.getByPlaceholderText(/^Pesquisar por data/);
    busca.focus();
    tecla(busca, { key: 'Escape', code: 'Escape' });
    expect(camadas()).toBe(base + 1);
    expect(document.activeElement).not.toBe(busca);
    tecla(document.body, { key: 'Escape', code: 'Escape' });
    expect(camadas()).toBe(base);
  });
});

describe('Gerar de novo: Desfazer e Salvar como novo (v0.252)', () => {
  it('Desfazer devolve o registro e o documento como estavam; a lista digitada fica', () => {
    render(<App />);
    fireEvent.change(campo('Nome do cliente'), { target: { value: 'CLIENTE TESTE' } });
    lista(LISTA);
    ger();
    const antes = hist()[0];
    lista(LISTA_VELA);
    ger();
    expect(hist()[0].listaAdicional).toContain('Vela');
    expect(doc().getByText(/VELA/i)).toBeTruthy();
    expect(screen.getByText('Orçamento de CLIENTE TESTE atualizado')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Desfazer' }));
    expect(hist()).toEqual([antes]);
    expect(doc().queryByText(/VELA/i)).toBeNull();
    expect(screen.queryByText('Orçamento de CLIENTE TESTE atualizado')).toBeNull();
    expect(campo('Itens do adicional').value).toBe(LISTA_VELA);
  });

  it('Salvar como novo: o anterior volta como estava e o gerado vira outro registro (que passa a ser o da tela)', () => {
    render(<App />);
    lista(LISTA);
    ger();
    const antes = hist()[0];
    lista(LISTA_VELA);
    ger();
    expect(screen.getByText('Orçamento atualizado')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Salvar como novo' }));
    let h = hist();
    expect(h.length).toBe(2);
    expect(h.find((r) => r.id === antes.id)).toEqual(antes);
    expect(h.find((r) => r.id !== antes.id)?.listaAdicional).toContain('Vela');
    lista(`${LISTA}\n3 Vela R$ 6,00`);
    ger();
    h = hist();
    expect(h.length).toBe(2);
    expect(h.find((r) => r.id === antes.id)).toEqual(antes);
    expect(h.find((r) => r.id !== antes.id)?.listaAdicional).toContain('6,00');
  });
});

describe('Edições feitas direto no PNG (v0.252)', () => {
  const editarValorNoPng = (de: string, para: string) => {
    fireEvent.click(doc().getByText(de));
    const c = doc().getByLabelText('Valor do item 1') as HTMLInputElement;
    fireEvent.change(c, { target: { value: para } });
    fireEvent.blur(c);
  };
  const AVISO = 'O PNG tem mudanças que a lista não tem.';

  it('aviso + "Trazer as mudanças do PNG para a lista"; depois o Gerar não pergunta nada', () => {
    render(<App />);
    lista(LISTA);
    ger();
    expect(screen.queryByText(AVISO)).toBeNull();
    editarValorNoPng('123,45', '150,00');
    expect(screen.getByText(AVISO)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Trazer as mudanças do PNG para a lista' }));
    expect(campo('Itens do adicional').value).toMatch(/^FILTRO\tR\$ 150,00\nOLEO\tR\$ 67,89$/i);
    expect(screen.queryByText(AVISO)).toBeNull();
    const confirmar = vi.spyOn(window, 'confirm');
    ger();
    expect(confirmar).not.toHaveBeenCalled();
    expect(hist().length).toBe(1);
    expect(hist()[0].listaAdicional).toContain('150,00');
  });

  it('Gerar de novo com o PNG editado pergunta antes; Cancelar não mexe em nada', () => {
    render(<App />);
    lista(LISTA);
    ger();
    editarValorNoPng('123,45', '150,00');
    lista(LISTA_VELA);
    const confirmar = vi.spyOn(window, 'confirm').mockReturnValue(false);
    ger();
    expect(confirmar).toHaveBeenCalledTimes(1);
    expect(String(confirmar.mock.calls[0][0])).toContain('mudanças feitas direto no PNG');
    expect(hist()[0].listaAdicional).not.toContain('Vela');
    expect(doc().getByText('150,00')).toBeTruthy();
    confirmar.mockReturnValue(true);
    ger();
    expect(hist().length).toBe(1);
    expect(hist()[0].listaAdicional).toContain('Vela');
  });
});

describe('Reabrir o app (v0.252)', () => {
  it('Gerar de novo depois de reabrir sobrescreve (não duplica) e a prévia editada volta inteira', () => {
    const { unmount } = render(<App />);
    lista(LISTA);
    ger();
    fireEvent.click(screen.getByRole('button', { name: 'Excluir linha 2' }));
    unmount();
    render(<App />);
    // A linha excluída continua lá (dá para restaurar) — antes ela sumia ao reabrir.
    expect(screen.getByTitle('Toque para restaurar a linha na posição original')).toBeTruthy();
    lista(LISTA_VELA);
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    ger();
    expect(hist().length).toBe(1);
    expect(hist()[0].listaAdicional).toContain('Vela');
  });

  it('"+" apertado e app fechado antes de gerar: o próximo Gerar continua criando outro registro', () => {
    const { unmount } = render(<App />);
    lista(LISTA);
    ger();
    tecla(document.body, { key: 'n', code: 'KeyN', altKey: true });
    unmount();
    render(<App />);
    lista('1 Vela R$ 50,00');
    ger();
    expect(hist().length).toBe(2);
  });
});

describe('Lembrete em 1 clique (v0.252)', () => {
  it('"Amanhã 9h" no histórico grava o lembrete para amanhã às 9h', () => {
    render(<App />);
    lista(LISTA);
    ger();
    tecla(document.body, { key: 'h', code: 'KeyH', altKey: true });
    fireEvent.click(screen.getAllByRole('button', { name: 'Lembrete' })[0]);
    fireEvent.click(screen.getByRole('button', { name: 'Amanhã 9h' }));
    const amanha = new Date();
    amanha.setDate(amanha.getDate() + 1);
    const p = (n: number) => String(n).padStart(2, '0');
    expect(hist()[0].lembreteEm).toBe(`${amanha.getFullYear()}-${p(amanha.getMonth() + 1)}-${p(amanha.getDate())}T09:00`);
  });
});

describe('Itens frequentes (v0.252)', () => {
  it('mostra os itens que se repetem no histórico; 1 clique acrescenta no fim da lista', () => {
    const base = {
      descReparo: '', orcamentoRaw: '', ajustesManuais: '', revAprovadaInput: '0,00', revPecasInput: '0,00',
      desconto: 5, parcelas: 6, totalPecasGeral: 0, totalServicosGeral: 0, valorDescontoTotal: 0,
      valorLiquidoFinal: 0, totalGeral: 0,
    };
    localStorage.setItem('orcamentos_historico_v1', JSON.stringify([
      { ...base, id: '2', criadoEm: '02/12/2026, 10:00:00', listaAdicional: '1\tFiltro de ar\tR$ 195,90\n2\tVela\tR$ 50,00' },
      { ...base, id: '1', criadoEm: '01/12/2026, 10:00:00', listaAdicional: '1\tFiltro de ar\tR$ 190,00' },
    ]));
    render(<App />);
    lista('1\tPalheta\tR$ 80,00');
    fireEvent.click(screen.getByText('Itens frequentes'));
    expect(screen.queryByRole('button', { name: /VELA ·/ })).toBeNull(); // só 1 vez: não entra
    fireEvent.click(screen.getByRole('button', { name: 'FILTRO DE AR · R$ 195,90' }));
    expect(campo('Itens do adicional').value).toBe('1\tPalheta\tR$ 80,00\nFILTRO DE AR\tR$ 195,90');
  });
});
