// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from '../src/App';
import { REVISOES_HISTORICO_KEY } from '../src/revisoes/utils/historicoRevisoes';

Element.prototype.scrollIntoView = Element.prototype.scrollIntoView ?? (() => {});
afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.restoreAllMocks();
});

const campo = (n: string) => screen.getByLabelText(n) as HTMLInputElement;
const gerar = (lista: string, nome = '', tel = '') => {
  if (nome) fireEvent.change(campo('Nome do cliente'), { target: { value: nome } });
  if (tel) fireEvent.change(campo('Telefone do cliente (WhatsApp)'), { target: { value: tel } });
  fireEvent.change(campo('Itens do adicional'), { target: { value: lista } });
  fireEvent.change(campo('Revisão aprovada (R$)'), { target: { value: '1000,00' } });
  fireEvent.click(screen.getByRole('button', { name: 'Gerar orçamento' }));
};

describe('Copiar como texto', () => {
  it('copia itens e totais, sem nome/telefone do cliente, e mostra o ✓', async () => {
    const escrever = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText: escrever } });
    render(<App />);
    gerar('Filtro\tR$ 50,00\nPneu\tR$ 900,00', 'MARIA SIGILOSA', '51988887777');
    fireEvent.click(screen.getByRole('button', { name: 'Copiar como texto' }));
    await waitFor(() => expect(escrever).toHaveBeenCalledTimes(1));
    const t = String(escrever.mock.calls[0][0]);
    expect(t).toContain('ORÇAMENTO ADICIONAL');
    expect(t).toContain('Valor total adicional: R$ 950,00');
    expect(t).toContain('Revisão aprovada: R$ 1.000,00');
    expect(t).not.toContain('MARIA SIGILOSA');
    expect(t).not.toContain('51988887777');
    await waitFor(() => expect(screen.getByRole('button', { name: 'Copiar como texto' }).getAttribute('title')).toBe('Copiado!'));
  });
});

describe('Estado aprovado/parcial/reprovado bem visível', () => {
  it('faixa colorida sobre a prévia (fora do PNG) e some ao desmarcar', () => {
    render(<App />);
    gerar('Filtro\tR$ 50,00\nPneu\tR$ 900,00');
    expect(document.querySelector('[data-aprovacao]')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Marcar como aprovado' }));
    const faixa = document.querySelector('[role="status"][data-aprovacao="aprovado"]') as HTMLElement;
    expect(faixa.textContent).toContain('Aprovado');
    expect(document.querySelector('#printable-quote')?.contains(faixa)).toBe(false);
    fireEvent.click(screen.getByRole('button', { name: 'Marcar como parcial' }));
    expect((document.querySelector('[role="status"][data-aprovacao="parcial"]') as HTMLElement).textContent).toContain('Parcial · 2 de 2 itens');
    fireEvent.click(screen.getByRole('button', { name: 'Marcar como não aprovado' }));
    expect((document.querySelector('[role="status"][data-aprovacao="naoAprovado"]') as HTMLElement).textContent).toContain('Não aprovado');
    fireEvent.click(screen.getByRole('button', { name: 'Marcar como não aprovado' })); // clicar de novo limpa
    expect(document.querySelector('[role="status"][data-aprovacao]')).toBeNull();
  });

  it('histórico: etiqueta com o estado no cartão (e nada em cartão sem voto)', () => {
    render(<App />);
    gerar('Filtro\tR$ 50,00');
    fireEvent.click(screen.getByRole('button', { name: 'Marcar como aprovado' }));
    fireEvent.click(screen.getAllByRole('button', { name: 'Histórico' })[0]);
    const cartao = document.querySelector('[data-hist-id]') as HTMLElement;
    const chip = cartao.querySelector('span[data-aprovacao="aprovado"]') as HTMLElement;
    expect(chip.textContent).toBe('Aprovado');
    expect(cartao.className).toContain('shadow-[inset_6px_0_0_0_#22c55e]');
  });
});

describe('Revisões: aviso de chassi repetido', () => {
  const TEXTO = (chassi: string) => [
    `Chassi: ${chassi}`,
    'Veículo: YARIS HB XL PLUS CON AT\tKatashiki: NSP151L-HHXRGG',
    'Posição', 'Abertura', 'KM', 'Distribuidor', 'OS', 'Sts', 'Item', 'Tipo', 'Descrição',
    '2\t14/10/2026\t60306\t1 - OFICINA EXEMPLO LTDA\t100001\tF\t1\tCSP\tREVISAO 06 60000 X',
    '3\t30/12/2025\t52260\t1 - OFICINA EXEMPLO LTDA\t100002\tF\t1\tCSP\t5 REVISAO 50 000 X',
  ].join('\n');
  const processar = (chassi: string) => {
    fireEvent.change(screen.getByLabelText('Texto das passagens do portal Toyota'), { target: { value: TEXTO(chassi) } });
    fireEvent.click(screen.getByRole('button', { name: 'Processar revisões' }));
  };

  it('chassi novo: sem aviso; já na lista: aviso com a aba/previsão/nome e botão "Atualizar na lista"', async () => {
    vi.spyOn(window, 'alert').mockImplementation(() => {});
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Revisões' }));
    processar('9BRBD48E8R2345678');
    expect(document.querySelector('[data-chassi-repetido]')).toBeNull();
    expect(screen.getByRole('button', { name: 'Adicionar previsão à lista' }).textContent).toContain('Adicionar à lista');
    fireEvent.change(screen.getByPlaceholderText(/Nome do cliente — ex/), { target: { value: 'FULANO' } });
    fireEvent.click(screen.getByRole('button', { name: 'Adicionar previsão à lista' }));
    // depois de salvar o botão mostra o resultado; ao colar de novo o mesmo chassi, avisa
    processar('9BRBD48E8R2345678');
    const aviso = document.querySelector('[data-chassi-repetido]') as HTMLElement;
    expect(aviso.textContent).toContain('já está na lista');
    expect(aviso.textContent).toContain('PRÓXIMAS');
    expect(aviso.textContent).toContain('FULANO');
    expect(aviso.textContent).toContain('ATUALIZAR');
    // contatado: avisa que está em CONTATADOS
    const lista = JSON.parse(localStorage.getItem(REVISOES_HISTORICO_KEY) ?? '[]');
    localStorage.setItem(REVISOES_HISTORICO_KEY, JSON.stringify(lista.map((r: object) => ({ ...r, chamado: true }))));
    act(() => { window.dispatchEvent(new Event('storage')); });
    await waitFor(() => expect((document.querySelector('[data-chassi-repetido]') as HTMLElement).textContent).toContain('CONTATADOS'));
    // outro chassi: aviso some
    processar('8AJBA3FS0S2345679');
    expect(document.querySelector('[data-chassi-repetido]')).toBeNull();
  });

  // Relato: depois de adicionar um chassi NOVO, o aviso de "repetido" aparecia uns segundos depois sobre o próprio item
  // recém-incluído (o aviso olhava a lista ao vivo). Agora só vale na hora do play / texto colado.
  it('adicionar um chassi novo NÃO faz o aviso de repetido aparecer depois (nem com o tempo)', () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      vi.spyOn(window, 'alert').mockImplementation(() => {});
      render(<App />);
      fireEvent.click(screen.getByRole('button', { name: 'Revisões' }));
      processar('9BRBD48E8R2345678');
      expect(document.querySelector('[data-chassi-repetido]')).toBeNull();
      fireEvent.click(screen.getByRole('button', { name: 'Adicionar previsão à lista' }));
      expect(screen.getByRole('button', { name: 'Adicionar previsão à lista' }).textContent).toContain('Salvo na lista!');
      expect(document.querySelector('[data-chassi-repetido]')).toBeNull();
      act(() => { vi.advanceTimersByTime(6000); }); // passa o "Salvo…" do botão
      expect(document.querySelector('[data-chassi-repetido]')).toBeNull();
      expect(screen.getByRole('button', { name: 'Adicionar previsão à lista' }).textContent).toContain('Adicionar à lista');
      // apertar o play de novo com o MESMO chassi (agora já na lista): aí sim avisa
      fireEvent.click(screen.getByRole('button', { name: 'Processar revisões' }));
      expect(document.querySelector('[data-chassi-repetido]')).not.toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });
});
