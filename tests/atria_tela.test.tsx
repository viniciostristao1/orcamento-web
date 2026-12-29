// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

let textoPdf = '';
vi.mock('../src/sistema/pdf', () => ({ extrairTextoPdf: vi.fn(async () => ({ paginas: 1, texto: textoPdf })) }));
vi.mock('../src/utils/exportImage', async (importOriginal) => {
  const real = await importOriginal<typeof import('../src/utils/exportImage')>();
  return { ...real, exportarPng: vi.fn(async () => 'data:image/png;base64,iVBORw0KGgo=') };
});

import App from '../src/App';

Element.prototype.scrollIntoView = Element.prototype.scrollIntoView ?? (() => {});

const pdf = (nome: string, numero: string, valor = '100,00', geral = '1.100,00') => `ORÇAMENTO DE SERVIÇOS COMPLEMENTARES
Nº: ${numero}
Nome Cliente: ${nome}
Telefone: (51) *******-9999
Placa: TST1A23 KM: 1000
Serviços contratados inicialmente e aprovados pelo orçamento inicial R$ 1.000,00
Serviços Complementares Aprovados
Oxi
Código Peça Descrição Qtd Preço Unit Estoque Total Peças
CARE010701|1 PRODUTO 1 R$ ${valor} Sim R$ ${valor}
Total Peças: R$ ${valor}
Total Orçamento Inicial + Serviços Complementares Aprovados
1 x R$ ${geral}`;

const chegar = async (texto: string, id: string, source: Window | null = window) => {
  textoPdf = texto;
  await act(async () => {
    window.dispatchEvent(new MessageEvent('message', { source, data: { tipo: 'orcamento-atria', id, pdfBase64: 'JVBERi0=', telefone: '(51) 99999-9999' } }));
    await new Promise((r) => setTimeout(r, 20));
  });
};
const historico = () => JSON.parse(localStorage.getItem('orcamentos_historico_v1') ?? '[]') as { nome: string; telefone: string; numeroOrcamento: string; totalGeral: number }[];
const campo = (rotulo: string) => (screen.getByLabelText(rotulo) as HTMLInputElement).value;

beforeEach(() => localStorage.clear());
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  localStorage.clear();
});

describe('Orçamento do Átria na tela', () => {
  it('preenche tudo, gera e salva; repetir o mesmo pedido não faz nada', async () => {
    const ecos = vi.spyOn(window, 'postMessage').mockImplementation(() => {});
    render(<App />);
    await chegar(pdf('CLIENTE UM', '10000000001'), 'a');
    expect(campo('Nome do cliente')).toBe('CLIENTE UM');
    expect(campo('Telefone do cliente (WhatsApp)')).toBe('(51) 99999-9999');
    // O valor do Átria (1.000,00 no PDF) não é confiável: nunca entra sozinho.
    expect(campo('Revisão aprovada (R$)')).toBe('0,00');
    expect(campo('Itens do adicional')).toBe('Higienização do ar condicionado\tR$ 100,00');
    expect(historico()).toHaveLength(1);
    expect(historico()[0]).toMatchObject({ nome: 'CLIENTE UM', telefone: '(51) 99999-9999', numeroOrcamento: '10000000001', totalGeral: 100 });
    await chegar(pdf('CLIENTE UM', '10000000001'), 'a');
    expect(historico()).toHaveLength(1);
    expect(ecos).toHaveBeenCalledTimes(2);
  });

  it('o segundo cliente vira OUTRO orçamento: o primeiro não muda', async () => {
    render(<App />);
    await chegar(pdf('CLIENTE UM', '10000000001'), 'a');
    const antes = historico()[0];
    await chegar(pdf('CLIENTE DOIS', '10000000002', '300,00', '1.300,00'), 'b');
    expect(historico()).toHaveLength(2);
    expect(historico()[0]).toMatchObject({ nome: 'CLIENTE DOIS', totalGeral: 300 });
    expect(historico()[1]).toEqual(antes);
  });

  it('mesmo Nº de novo: Cancelar abre o que está salvo, sem refazer', async () => {
    render(<App />);
    await chegar(pdf('CLIENTE UM', '10000000001'), 'a');
    const pergunta = vi.fn(() => false);
    vi.stubGlobal('confirm', pergunta);
    await chegar(pdf('CLIENTE UM', '10000000001', '500,00', '1.500,00'), 'b');
    expect(pergunta).toHaveBeenCalledTimes(1);
    expect(historico()).toHaveLength(1);
    expect(historico()[0].totalGeral).toBe(100);
  });

  it('revisão aprovada: cursor já no campo, sem aviso nenhum, e Enter atualiza o MESMO orçamento', async () => {
    render(<App />);
    await chegar(pdf('CLIENTE UM', '10000000001'), 'a');
    const rev = screen.getByLabelText('Revisão aprovada (R$)') as HTMLInputElement;
    await waitFor(() => expect(document.activeElement).toBe(rev));
    expect(screen.queryByRole('alert')).toBeNull();
    expect([rev.selectionStart, rev.selectionEnd]).toEqual([0, rev.value.length]);
    fireEvent.change(rev, { target: { value: '1272,51' } });
    fireEvent.keyDown(rev, { key: 'Enter' });
    expect(historico()).toHaveLength(1);
    expect(historico()[0].totalGeral).toBe(1372.51);
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('total do PDF que não bate com a revisão (valor errado do NBS): gera normal, sem aviso', async () => {
    render(<App />);
    await chegar(pdf('CLIENTE UM', '10000000001', '100,00', '653,96'), 'a');
    expect(historico()[0].totalGeral).toBe(100);
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('serviço que não deu para ler: preenche, avisa e NÃO gera', async () => {
    render(<App />);
    await chegar(pdf('CLIENTE UM', '10000000001').replace('Total Orçamento', 'Serviço estranho\nTotal Peças: R$ 50,00\nTotal Orçamento').replace('Total Peças: R$ 100,00\n', 'Total Peças: R$ 100,00\nlinha\n'), 'a');
    expect(historico()).toHaveLength(0);
    expect(campo('Itens do adicional')).toContain('100,00');
    expect(screen.getByRole('alert').textContent).toContain('não gerei o orçamento sozinho');
  });

  it('PDF de outro tipo e mensagem de outra janela não mexem na tela', async () => {
    render(<App />);
    await chegar(pdf('CLIENTE UM', '10000000001'), 'a', null);
    expect(historico()).toHaveLength(0);
    await chegar('Outro documento', 'b');
    expect(historico()).toHaveLength(0);
    expect(screen.getByRole('alert').textContent).toContain('não é o de serviços complementares');
  });

  it('Enviar no WhatsApp copia a imagem antes de abrir a conversa', async () => {
    const ordem: string[] = [];
    Object.assign(navigator, { clipboard: { write: vi.fn(async () => { ordem.push('copiou'); }), writeText: vi.fn() } });
    vi.stubGlobal('ClipboardItem', class { constructor(readonly d: unknown) {} });
    vi.stubGlobal('open', vi.fn((u: string) => { ordem.push(u); return null; }));
    render(<App />);
    await chegar(pdf('CLIENTE UM', '10000000001'), 'a');
    fireEvent.click(screen.getByRole('button', { name: 'Conversar no WhatsApp' }));
    await waitFor(() => expect(ordem).toEqual(['copiou', 'https://wa.me/5551999999999']));
    expect(screen.getByText(/Ctrl\+V e Enter/)).toBeTruthy();
  });
});
