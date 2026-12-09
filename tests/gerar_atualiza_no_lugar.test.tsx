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

describe('v0.251: data do documento ao gerar de novo e desconto vazio', () => {
  // A data que o cliente vê no PNG ("Data: …", a validade de 10 dias conta dela).
  const dataDoc = () =>
    (Array.from(document.querySelectorAll('#printable-quote p')).find((p) => p.textContent?.startsWith('Data:'))?.textContent ?? '')
      .replace(/^Data:\s*/, '');

  it('conteúdo novo = versão nova com a data de agora; só o nome mantém a data', () => {
    render(<App />);
    lista('1 Filtro R$ 10,00'); ger();
    // Envelhece o registro (feito em novembro) e reabre pelo "Voltar ao último".
    const h0 = hist();
    h0[0].criadoEm = '01/11/2026 10:00:00';
    localStorage.setItem('orcamentos_historico_v1', JSON.stringify(h0));
    fireEvent.click(screen.getByRole('button', { name: 'Voltar ao último orçamento' }));
    expect(dataDoc()).toBe('01/11/2026 10:00:00');

    fireEvent.change(campo('Nome do cliente'), { target: { value: 'FULANO' } }); ger();
    expect(hist()[0].atualizadoEm).toBeUndefined();
    expect(dataDoc()).toBe('01/11/2026 10:00:00');

    lista('1 Filtro R$ 10,00\n2 Vela R$ 5,00'); ger();
    const h = hist();
    expect(h.length).toBe(1);
    expect(h[0].criadoEm).toBe('01/11/2026 10:00:00');
    expect(h[0].atualizadoEm).toBeTruthy();
    expect(dataDoc()).toBe(h[0].atualizadoEm);

    // Reabrir mostra a data da última versão (não a de criação).
    fireEvent.click(screen.getByRole('button', { name: 'Voltar ao último orçamento' }));
    expect(dataDoc()).toBe(h[0].atualizadoEm);
  });

  it('desconto apagado = 0% (sem NaN no documento nem no histórico)', () => {
    render(<App />);
    lista('1 Filtro R$ 10,00'); ger();
    fireEvent.change(campo('Desconto em Peças (%)'), { target: { value: '' } });
    expect(campo('Desconto em Peças (%)').value).toBe('');
    ger();
    expect(hist().length).toBe(1);
    expect(hist()[0].desconto).toBe(0);
    expect(document.body.textContent).not.toContain('NaN');
  });

  it('manual vazio (criado dias antes) preenchido pelo Gerar: guarda a data do documento e sobe ao topo', () => {
    render(<App />);
    lista('1 Vela R$ 5,00'); ger();
    fireEvent.click(screen.getByRole('button', { name: 'Limpar tudo para novo orçamento' }));
    fireEvent.click(screen.getAllByRole('button', { name: 'Novo orçamento manual' })[0]);
    const [manual, anterior] = hist();
    expect(manual.manual).toBe(true);
    // o vazio "é de novembro" e ficou atrás do anterior
    localStorage.setItem('orcamentos_historico_v1', JSON.stringify([anterior, { ...manual, criadoEm: '01/11/2026 10:00:00' }]));
    lista('1 Filtro R$ 10,00'); ger();
    const h = hist();
    expect(h.length).toBe(2);
    expect(h[0].id).toBe(manual.id);
    expect(h[0].criadoEm).toBe('01/11/2026 10:00:00');
    expect(h[0].atualizadoEm).toBe(dataDoc());
  });
});
