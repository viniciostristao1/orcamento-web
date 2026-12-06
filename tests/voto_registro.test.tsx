// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import App from '../src/App';
import { ALTURA_BOTAO_GERAR } from '../src/components/alturaBotoes';

// O jsdom não implementa scrollIntoView, mas o app chama num setTimeout.
Element.prototype.scrollIntoView = Element.prototype.scrollIntoView ?? (() => {});
afterEach(() => {
  cleanup();
  localStorage.clear();
});

const campo = (n: string) => screen.getByLabelText(n) as HTMLInputElement;
type Reg = { id: string; listaAdicional?: string; telefone?: string; aprovacao?: string; naoRealizados?: number[] };
const hist = (): Reg[] => JSON.parse(localStorage.getItem('orcamentos_historico_v1') ?? '[]');
const gerar = (lista: string) => {
  fireEvent.change(campo('Itens do adicional'), { target: { value: lista } });
  fireEvent.change(campo('Revisão aprovada (R$)'), { target: { value: '1000,00' } });
  fireEvent.click(screen.getByRole('button', { name: 'Gerar orçamento' }));
};
const votar = (nome: string) => fireEvent.click(screen.getAllByRole('button', { name: nome })[0]);
const espera = () => new Promise((r) => setTimeout(r, 5)); // ids = Date.now()

// v0.231 (item B): no CLAUDE não há Nº; o voto procurava o registro comparando
// TODOS os campos com o topo do histórico — qualquer diferença criava cópia.
describe('voto V/P/X marca o registro da tela (sem cópia)', () => {
  it('gerar e votar sem mexer: 1 registro, aprovado', () => {
    render(<App />);
    gerar('Filtro\tR$ 50,00');
    votar('Marcar como aprovado');
    expect(hist().map((r) => r.aprovacao)).toEqual(['aprovado']);
  });

  it('gerar, digitar o WhatsApp e votar: marca o MESMO registro e preenche o telefone vazio', () => {
    render(<App />);
    gerar('Filtro\tR$ 50,00');
    const id = hist()[0].id;
    fireEvent.change(campo('Telefone do cliente (WhatsApp)'), { target: { value: '51988887777' } });
    votar('Marcar como aprovado');
    const h = hist();
    expect(h).toHaveLength(1);
    expect(h[0].id).toBe(id);
    expect(h[0].aprovacao).toBe('aprovado');
    expect(h[0].telefone).toBe('51988887777');
  });

  it('mexer na lista depois de gerar e votar: o conteúdo gerado fica congelado', () => {
    render(<App />);
    gerar('Filtro\tR$ 50,00');
    fireEvent.change(campo('Itens do adicional'), { target: { value: 'Outra coisa\tR$ 9,00' } });
    votar('Marcar como não aprovado');
    const h = hist();
    expect(h).toHaveLength(1);
    expect(h[0].listaAdicional).toBe('Filtro\tR$ 50,00');
    expect(h[0].aprovacao).toBe('naoAprovado');
  });

  it('abrir um registro antigo (não o do topo) e votar: marca ele, sem cópia', async () => {
    render(<App />);
    gerar('Filtro\tR$ 50,00');
    await espera();
    // v0.249: gerar de novo atualiza o aberto; o "+" começa um orçamento novo.
    fireEvent.click(screen.getByRole('button', { name: 'Limpar tudo para novo orçamento' }));
    gerar('Pneu\tR$ 900,00');
    expect(hist()).toHaveLength(2);
    fireEvent.click(screen.getAllByRole('button', { name: 'Histórico' })[0]);
    const abrir = screen.getAllByRole('button', { name: 'Abrir orçamento' });
    fireEvent.click(abrir[abrir.length - 1]); // o mais antigo (Filtro)
    votar('Marcar como parcial');
    const h = hist();
    expect(h).toHaveLength(2);
    const filtro = h.find((r) => r.listaAdicional === 'Filtro\tR$ 50,00');
    const pneu = h.find((r) => r.listaAdicional === 'Pneu\tR$ 900,00');
    expect(filtro?.aprovacao).toBe('parcial');
    expect(pneu?.aprovacao).toBeUndefined();
  });

  it('reabrir o app com o último documento e votar: marca o registro dele', () => {
    const { unmount } = render(<App />);
    gerar('Filtro\tR$ 50,00');
    const id = hist()[0].id;
    fireEvent.change(campo('Telefone do cliente (WhatsApp)'), { target: { value: '51911112222' } });
    unmount();
    render(<App />);
    votar('Marcar como aprovado');
    const h = hist();
    expect(h).toHaveLength(1);
    expect(h[0].id).toBe(id);
    expect(h[0].aprovacao).toBe('aprovado');
  });

  it('registro da tela apagado do histórico: o voto salva como antes (não some)', () => {
    render(<App />);
    gerar('Filtro\tR$ 50,00');
    localStorage.setItem('orcamentos_historico_v1', '[]');
    votar('Marcar como aprovado');
    expect(hist().map((r) => r.aprovacao)).toEqual(['aprovado']);
  });
});

// v0.231: Revisão aprovada foi para a fileira de Desconto/Parcelas.
// v0.232: Peças na Revisão saiu do lado do WhatsApp e foi para o RESUMO LÍQUIDO.
describe('posição dos campos da revisão no CLAUDE', () => {
  const fileira = (rotulo: string) => campo(rotulo).closest('.grid') as HTMLElement;
  it('Revisão aprovada junto com Desconto e Parcelas; Peças fora do card CLAUDE', () => {
    render(<App />);
    // v0.240: o Desconto saiu da fileira (foi para o RESUMO LÍQUIDO).
    expect(screen.queryByLabelText('Desconto em Peças (%)')).toBeNull();
    expect(fileira('Revisão aprovada (R$)').contains(screen.getByLabelText('Parcelas'))).toBe(true);
    expect(screen.queryByLabelText('Peças na Revisão (R$)')).toBeNull();
    gerar('Filtro\tR$ 50,00');
    expect(fileira('Telefone do cliente (WhatsApp)').contains(campo('Peças na Revisão (R$)'))).toBe(false);
    // Revisão aprovada vem antes das Parcelas na fileira.
    const ordem = campo('Revisão aprovada (R$)').compareDocumentPosition(screen.getByLabelText('Parcelas'));
    expect(ordem & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});

// v0.236: WhatsApp + Revisão aprovada + Desconto + Parcelas numa fileira só;
// coluna do CLAUDE 18px mais estreita (direita 386 → 404, prévia na escala 0,45).
describe('fileira única do CLAUDE e coluna da direita', () => {
  it('os 4 campos na mesma fileira, nessa ordem, com rótulos e borracha', () => {
    render(<App />);
    const fone = campo('Telefone do cliente (WhatsApp)');
    const linha = fone.closest('.grid') as HTMLElement;
    const ordem = ['Nome do cliente', 'Telefone do cliente (WhatsApp)', 'Revisão aprovada (R$)', 'Parcelas'];
    const campos = [...linha.querySelectorAll('input,select')].map((e) => e.getAttribute('aria-label'));
    expect(campos).toEqual(ordem);
    expect(linha.className).toContain('grid-cols-2');
    expect(linha.className).toContain('md:grid-cols-[minmax(150px,1.3fr)_minmax(212px,1.3fr)_minmax(164px,1fr)_88px]');
    expect([...linha.querySelectorAll('label')].map((l) => l.textContent)).toEqual([
      'Nome do cliente', 'WhatsApp do cliente', 'Revisão aprovada', 'Parcelas',
    ]);
    linha.querySelectorAll('label').forEach((l) => expect(l.className).toContain('whitespace-nowrap'));
    expect(linha.contains(screen.getByRole('button', { name: 'Limpar Revisão aprovada' }))).toBe(true);
    expect(fone.placeholder).toBe('51 99999-9999');
    // aviso de telefone incompleto continua aparecendo (fora da fileira)
    fireEvent.change(fone, { target: { value: '5199' } });
    const aviso = screen.getByText(/Telefone incompleto/);
    expect(linha.contains(aviso)).toBe(false);
  });

  // v0.238: MENU DADOS 170 → 124px; v0.239: direita volta a 404px (prévia 0,45).
  it('grade: menu 124px e coluna da direita em 404px', () => {
    render(<App />);
    const grade = document.querySelector('#grade-orcamentos') as HTMLElement;
    expect(grade.className).toContain('xl:grid-cols-[124px_minmax(0,.85fr)_404px]');
    expect(grade.className).toContain('xl:justify-center'); // v0.244: centro a 85% e o conjunto centralizado
    gerar('Filtro\tR$ 50,00');
    const holder = document.querySelector('.preview-orcamento-holder') as HTMLElement;
    expect(holder.className).toContain('xl:w-[404px]');
  });
});

// v0.235: botão Histórico também no cabeçalho do CLAUDE (mesmo componente e
// mesma ação do SISTEMA), ao lado dos botões roxos.
describe('botão Histórico no CLAUDE', () => {
  it('fica ao lado dos roxos, igual ao do SISTEMA, e abre o histórico', () => {
    render(<App />);
    const [doClaude, doSistema] = screen.getAllByRole('button', { name: 'Histórico' });
    // "Novo orçamento manual" existe em mais lugares; o do CLAUDE é o roxo.
    const manual = screen.getAllByRole('button', { name: 'Novo orçamento manual' }).find((b) => b.className.includes('bg-violet-600'))!;
    expect(manual.parentElement).toBe(doClaude.parentElement);
    expect(manual.nextElementSibling).toBe(doClaude);
    expect(doClaude.title).toBe('Histórico');
    expect(doClaude.className).toBe(doSistema.className);
    expect(doClaude.innerHTML).toBe(doSistema.innerHTML);
    gerar('Filtro\tR$ 50,00');
    fireEvent.click(doClaude);
    expect(screen.getAllByRole('button', { name: 'Abrir orçamento' }).length).toBeGreaterThan(0);
  });
});

// v0.238: GERAR ORÇAMENTO e o play do Tire Flyer com a MESMA altura (constante única).
describe('altura dos botões de gerar', () => {
  it('GERAR ORÇAMENTO e play do Tire Flyer usam ALTURA_BOTAO_GERAR; HSV segue h-11', () => {
    render(<App />);
    const gerarBtn = screen.getByRole('button', { name: 'Gerar orçamento' });
    expect(gerarBtn.className.split(' ')).toContain(ALTURA_BOTAO_GERAR);
    expect(gerarBtn.className).not.toMatch(/\bpy-\d/);
    fireEvent.click(screen.getByRole('button', { name: 'Tire Flyer' }));
    const play = screen.getByRole('button', { name: 'Processar e Atualizar Flyer' });
    expect(play.className.split(' ')).toContain(ALTURA_BOTAO_GERAR);
    expect(play.className).not.toMatch(/\bpy-\d/);
    fireEvent.click(screen.getByRole('button', { name: 'Revisões' }));
    const hsv = screen.getByRole('button', { name: 'Processar revisões' });
    expect(hsv.className.split(' ')).toContain('h-11');
  });
});
