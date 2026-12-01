// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import App from '../src/App';
import { ALTURA_BOTAO_GERAR } from '../src/components/alturaBotoes';
import { RASCUNHO_KEY } from '../src/utils/rascunho';
import { ULTIMO_KEY } from '../src/utils/ultimoOrcamento';

// O jsdom não implementa scrollIntoView, mas o app chama num setTimeout.
Element.prototype.scrollIntoView = Element.prototype.scrollIntoView ?? (() => {});

afterEach(() => {
  cleanup();
  localStorage.removeItem(RASCUNHO_KEY);
  localStorage.removeItem(ULTIMO_KEY);
  localStorage.removeItem('orcamentos_historico_v1');
});

const campo = (nome: string) => screen.getByLabelText(nome) as HTMLInputElement;
const calcular = () => fireEvent.click(screen.getByRole('button', { name: 'Calcular desconto' }));

// Trava de desenho: PEÇAS NA REVISÃO alimenta só a margem interna
// (RESUMO LÍQUIDO da tela). O PNG mostra o bruto: sem linha de peças,
// sem desconto, TOTAL = revisão + adicional.
describe('PNG mostra o bruto (peças só na margem interna)', () => {
  it('revisão 1838,52 + peças 1000 + item 50, desconto 5%: PNG sem peças/desconto, TOTAL 1888,52', () => {
    render(<App />);
    fireEvent.change(campo('Itens do adicional'), { target: { value: 'Filtro\tR$ 50,00' } });
    fireEvent.change(campo('Revisão aprovada (R$)'), { target: { value: '1838,52' } });
    fireEvent.click(screen.getByRole('button', { name: 'Gerar orçamento' }));
    // v0.232: peças digitadas no RESUMO LÍQUIDO depois de gerar (recalcula na hora).
    fireEvent.change(campo('Peças na Revisão (R$)'), { target: { value: '1000,00' } });
    const png = document.querySelector('#printable-quote');
    expect(png).not.toBeNull();
    expect(png!.textContent).not.toMatch(/peças/i);
    expect(png!.textContent).not.toMatch(/desconto/i);
    // TOTAL bruto = 1838,52 + 50,00 (parcela sobre o bruto: 1888,52 / 6).
    const rotuloTotal = screen.getByText('Total:');
    expect(rotuloTotal.closest('div')?.parentElement?.textContent).toContain('1.888,52');
    expect(png!.textContent).toContain('314,76');
    // ...enquanto a tela mostra a margem interna (peças 1000, desc. 50, líquido 1838,52).
    expect(within(png as HTMLElement).getByText('1.838,52')).toBeTruthy();
    expect(screen.getByText('Total Peças')).toBeTruthy();
    expect(screen.getByText('Desc. (5%)')).toBeTruthy();
    expect(screen.getByText('Valor Líquido')).toBeTruthy();
    // v0.237: números do RESUMO LÍQUIDO na fonte de conteúdo (sem serifa),
    // alinhados e tabulares; o título do card continua na fonte de título.
    for (const r of ['Total Peças', 'Total Serviços', 'Desc. (5%)', 'Valor Líquido']) {
      const num = screen.getByText(r).parentElement!.querySelectorAll('span')[1];
      expect(num.className).toContain('font-[family-name:var(--tema-fonte-conteudo)]');
      expect(num.className).toContain('lining-nums');
      expect(num.className).toContain('tabular-nums');
      expect(num.className).not.toContain('titulo-tema');
    }
    expect(screen.getByText('RESUMO LÍQUIDO').className).toContain('titulo-tema');
  });
});

// v0.232: Peças na Revisão dentro do RESUMO LÍQUIDO, 1º item; mexer recalcula
// os valores na hora (mesma fórmula do gerar), grava no registro e NÃO muda o PNG.
describe('Peças na Revisão no RESUMO LÍQUIDO', () => {
  const valor = (rotulo: string) =>
    screen.getByText(rotulo).parentElement!.querySelectorAll('span')[1].textContent;
  it('fica no resumo antes dos valores; editar recalcula igual a gerar de novo', () => {
    render(<App />);
    expect(screen.queryByLabelText('Peças na Revisão (R$)')).toBeNull(); // sem documento, sem resumo
    fireEvent.change(campo('Itens do adicional'), { target: { value: 'Filtro\tR$ 50,00' } });
    fireEvent.change(campo('Revisão aprovada (R$)'), { target: { value: '1838,52' } });
    fireEvent.click(screen.getByRole('button', { name: 'Gerar orçamento' }));
    const pecas = campo('Peças na Revisão (R$)');
    // 1º item do resumo: vem antes de "Total Peças"
    expect(pecas.compareDocumentPosition(screen.getByText('Total Peças')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    // colar formata e recalcula: peças 1000 → desconto 5% de 1000 = 50
    fireEvent.paste(pecas, { clipboardData: { getData: () => '1000' } });
    expect(pecas.value).toBe('1.000,00');
    // v0.240: DESC. e VALOR LÍQUIDO só aparecem depois do play (traço antes).
    expect(valor('Desc. (5%)')).toBe('—');
    expect(valor('Valor Líquido')).toBe('—');
    calcular();
    expect(valor('Desc. (5%)')).toBe('- 50,00');
    expect(valor('Valor Líquido')).toBe('1.838,52');
    const totalAntes = screen.getByText('Total:').closest('div')?.parentElement?.textContent;
    // gerar de novo com o mesmo valor dá o MESMO resumo (fórmula igual)
    fireEvent.click(screen.getByRole('button', { name: 'Gerar orçamento' }));
    // mesmo conteúdo: nada mudou, o cálculo feito continua valendo (não fica desatualizado)
    expect(valor('Valor Líquido')).toBe('1.838,52');
    expect(screen.queryByText(/Desatualizado/)).toBeNull();
    // trocar para 200: o registro recalcula na hora (desconto 10,00, líquido 1878,52);
    // a tela mostra os valores antigos esmaecidos até o play (v0.240); TOTAL do PNG igual
    fireEvent.change(pecas, { target: { value: '200,00' } });
    expect(valor('Valor Líquido')).toBe('1.838,52');
    expect(screen.getByText('Desc. (5%)').parentElement!.getAttribute('data-desatualizado')).toBe('sim');
    calcular();
    expect(valor('Desc. (5%)')).toBe('- 10,00');
    expect(valor('Valor Líquido')).toBe('1.878,52');
    expect(screen.getByText('Total:').closest('div')?.parentElement?.textContent).toBe(totalAntes);
    // gravado no registro da tela (sem cópia)
    const h = JSON.parse(localStorage.getItem('orcamentos_historico_v1') ?? '[]');
    expect(h).toHaveLength(1);
    expect(h[0].revPecasInput).toBe('200,00');
    expect(h[0].valorLiquidoFinal).toBeCloseTo(1878.52, 2);
    // borracha do campo zera as peças: sem desconto na revisão
    fireEvent.click(screen.getByRole('button', { name: 'Limpar Peças na Revisão' }));
    expect(pecas.value).toBe('');
    calcular();
    expect(valor('Valor Líquido')).toBe('1.888,52');
  });
});

// v0.240: Desconto em Peças (%) no RESUMO LÍQUIDO (ao lado de Peças na Revisão) + play.
describe('Desconto em Peças e play no RESUMO LÍQUIDO', () => {
  const histRegs = () => JSON.parse(localStorage.getItem('orcamentos_historico_v1') ?? '[]');
  const gerarDoc = () => {
    render(<App />);
    fireEvent.change(campo('Itens do adicional'), { target: { value: 'Filtro\tR$ 50,00' } });
    fireEvent.change(campo('Revisão aprovada (R$)'), { target: { value: '1000,00' } });
    fireEvent.click(screen.getByRole('button', { name: 'Gerar orçamento' }));
  };
  const valor = (rotulo: string) => screen.getByText(rotulo).parentElement!.querySelectorAll('span')[1].textContent;

  it('campo na mesma linha de Peças (lado direito); sem documento não existe', () => {
    render(<App />);
    expect(screen.queryByLabelText('Desconto em Peças (%)')).toBeNull();
    cleanup();
    gerarDoc();
    const desc = campo('Desconto em Peças (%)');
    const pecas = campo('Peças na Revisão (R$)');
    const linha = pecas.closest('.grid') as HTMLElement;
    expect(linha.contains(desc)).toBe(true);
    expect(linha.className).toContain('grid-cols-[minmax(0,1fr)_172px]');
    expect(pecas.compareDocumentPosition(desc) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(desc.value).toBe('5');
    // fora do CLAUDE
    expect(desc.closest('[data-neon-box]')?.querySelector('h3')?.textContent).toBe('RESUMO LÍQUIDO');
  });

  // v0.241: RESUMO LÍQUIDO na coluna do centro, entre o CLAUDE e o SISTEMA; os 4 cartões numa linha.
  it('fica entre CLAUDE e ORÇAMENTO DO SISTEMA, fora da coluna da direita; 4 cartões numa linha', () => {
    gerarDoc();
    const titulos = [...document.querySelectorAll('[data-neon-box] h3')].map((h) => h.textContent);
    const i = titulos.indexOf('RESUMO LÍQUIDO');
    expect(titulos[i - 1]).toBe('CLAUDE');
    expect(titulos[i + 1]).toBe('ORÇAMENTO DO SISTEMA');
    const resumo = screen.getByText('RESUMO LÍQUIDO').closest('[data-neon-box]') as HTMLElement;
    const colunaDireita = (document.querySelector('#result-section') as HTMLElement).parentElement!.parentElement!;
    expect(colunaDireita.contains(resumo)).toBe(false);
    const grade = screen.getByText('Total Peças').parentElement!.parentElement as HTMLElement;
    expect(grade.className).toContain('sm:grid-cols-4');
    expect([...grade.children].map((k) => k.querySelector('span')?.textContent)).toEqual([
      'Total Peças', 'Total Serviços', 'Desc. (5%)', 'Valor Líquido',
    ]);
  });

  it('play: traço antes; calcula só no clique; altura = botões de gerar; abaixo dos cartões', () => {
    gerarDoc();
    expect(valor('Desc. (5%)')).toBe('—');
    expect(valor('Valor Líquido')).toBe('—');
    // TOTAL PEÇAS e TOTAL SERVIÇOS ficam ao vivo (sem play)
    const pecasInicial = valor('Total Peças');
    expect(pecasInicial).not.toBe('—');
    const play = screen.getByRole('button', { name: 'Calcular desconto' });
    expect(play.className.split(' ')).toContain(ALTURA_BOTAO_GERAR);
    const cartaoLiquido = screen.getByText('Valor Líquido').parentElement as HTMLElement;
    expect(cartaoLiquido.compareDocumentPosition(play) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    fireEvent.change(campo('Peças na Revisão (R$)'), { target: { value: '400,00' } });
    expect(valor('Total Peças')).toBe('400,00'); // ao vivo
    expect(valor('Total Serviços')).toBe('650,00'); // ao vivo (1050 − 400)
    expect(valor('Valor Líquido')).toBe('—'); // ainda sem play
    fireEvent.click(play);
    expect(valor('Desc. (5%)')).toBe('- 20,00');
    expect(valor('Valor Líquido')).toBe('1.030,00'); // 1050 − 5% de 400
    expect(histRegs()).toHaveLength(1);
  });

  it('mudar o percentual deixa desatualizado até o play; o play grava no registro (histórico)', () => {
    gerarDoc();
    fireEvent.change(campo('Peças na Revisão (R$)'), { target: { value: '1000,00' } });
    calcular();
    const antes = valor('Valor Líquido');
    expect(valor('Desc. (5%)')).toBe('- 50,00');
    expect(screen.queryByText(/recalcular/i)).toBeNull();
    fireEvent.change(campo('Desconto em Peças (%)'), { target: { value: '10' } });
    expect(valor('Valor Líquido')).toBe(antes); // valores antigos, esmaecidos
    expect(screen.getByText('Desc. (5%)').parentElement!.className).toContain('opacity-50');
    expect(screen.getByText(/Desatualizado — recalcular/)).toBeTruthy();
    expect(histRegs()[0].desconto).toBe(5); // ainda não aplicado
    calcular();
    expect(valor('Desc. (10%)')).toBe('- 100,00');
    expect(screen.queryByText(/Desatualizado/)).toBeNull();
    expect(histRegs()).toHaveLength(1); // sem cópia
    expect(histRegs()[0].desconto).toBe(10);
    expect(histRegs()[0].valorDescontoTotal).toBeCloseTo(100, 2);
  });

  it('percentual guardado como antes: rascunho, histórico e reabrir registro (traço até o play)', () => {
    gerarDoc();
    fireEvent.change(campo('Desconto em Peças (%)'), { target: { value: '7' } });
    calcular();
    expect(JSON.parse(localStorage.getItem(RASCUNHO_KEY) ?? '{}').desconto).toBe(7);
    expect(histRegs()[0].desconto).toBe(7);
    // reabrir o registro: mesmo percentual, DESC./LÍQUIDO voltam ao traço até o play
    fireEvent.click(screen.getAllByRole('button', { name: 'Histórico' })[0]);
    fireEvent.click(screen.getAllByRole('button', { name: 'Abrir orçamento' })[0]);
    expect(campo('Desconto em Peças (%)').value).toBe('7');
    expect(valor('Valor Líquido')).toBe('—');
    calcular();
    expect(screen.getByText('Desc. (7%)')).toBeTruthy();
    // registro antigo (sem mexer) mantém o percentual que tinha
    expect(histRegs()).toHaveLength(1);
    expect(histRegs()[0].desconto).toBe(7);
  });

  it('campo vazio: play desabilitado; botões de limpar do CLAUDE não mexem no desconto', () => {
    gerarDoc();
    fireEvent.change(campo('Desconto em Peças (%)'), { target: { value: '8' } });
    fireEvent.click(screen.getByRole('button', { name: 'Limpar lista, revisão e WhatsApp' }));
    expect(campo('Desconto em Peças (%)').value).toBe('8');
    fireEvent.change(campo('Desconto em Peças (%)'), { target: { value: '' } });
    expect((screen.getByRole('button', { name: 'Calcular desconto' }) as HTMLButtonElement).disabled).toBe(true);
  });
});
