// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from '../src/App';
import { REVISOES_HISTORICO_KEY } from '../src/revisoes/utils/historicoRevisoes';

// O jsdom não implementa scrollIntoView nem clipboard de verdade.
Element.prototype.scrollIntoView = Element.prototype.scrollIntoView ?? (() => {});
Object.assign(navigator, {
  clipboard: { writeText: vi.fn().mockResolvedValue(undefined) },
});

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.unstubAllGlobals();
});

// Massa fictícia (sem dados reais de clientes).
const CHASSIS = ['9BRBD48E8R2345678', '8AJBA3FS0S2345679'];
const semear = () => {
  localStorage.setItem(
    REVISOES_HISTORICO_KEY,
    JSON.stringify(
      CHASSIS.map((chassi, i) => ({
        id: `seed-${i}`,
        criadoEm: new Date().toISOString(),
        chassi,
        veiculo: 'HILUX CD DSL 4X4 SRV AT',
        nome: `CLIENTE TESTE ${i + 1}`,
        telefone: `5199999000${i + 1}`,
        ultimaAbertura: '28/09/2026',
        ultimoKm: 30000,
        kmAlvo: 40000,
        revisaoProxima: 4,
        dataPrevista: '28/09/2027',
        motivoPrevisao: 'limite',
        ritmoKmPorDia: 25.4,
        chamado: false,
        lembreteEm: null,
        observacao: '',
        nota: '',
      })),
    ),
  );
};

const irParaLista = () => {
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: 'Revisões' }));
};

describe('lista de previsões em tabela densa', () => {
  it('cabeçalho com as 6 colunas e uma linha por item', () => {
    semear();
    irParaLista();
    for (const nome of ['Ok', 'Cliente & Telefone', 'Veículo & Chassi', 'Revisão & Ritmo', 'Data Previsão', 'Ações']) {
      expect(screen.getByRole('columnheader', { name: nome })).toBeTruthy();
    }
    const linhas = document.querySelectorAll('tr[data-revisao]');
    expect(linhas).toHaveLength(2);
  });

  it('mantém controles e rótulos (edição, copiar chassi, whats, relógio, excluir, nota)', () => {
    semear();
    irParaLista();
    const tabela = screen.getByRole('table');
    expect(within(tabela).getByLabelText(`Nome do cliente ${CHASSIS[0]}`)).toBeTruthy();
    expect(within(tabela).getByLabelText(`WhatsApp do cliente ${CHASSIS[0]}`)).toBeTruthy();
    expect(within(tabela).getByLabelText(`Data prevista ${CHASSIS[0]}`)).toBeTruthy();
    expect(within(tabela).getAllByLabelText('Marcar como chamado')).toHaveLength(2);
    expect(within(tabela).getAllByLabelText('Copiar chassi')).toHaveLength(2);
    expect(within(tabela).getAllByLabelText('Chamar no WhatsApp')).toHaveLength(2);
    expect(within(tabela).getAllByLabelText('Lembrete')).toHaveLength(2);
    expect(within(tabela).getByLabelText(`Excluir previsão ${CHASSIS[0]}`)).toBeTruthy();
    expect(within(tabela).getByLabelText(`Nota da revisão ${CHASSIS[0]}`)).toBeTruthy();
  });

  it('copiar chassi usa a área de transferência com aviso discreto', () => {
    semear();
    irParaLista();
    fireEvent.click(screen.getAllByLabelText('Copiar chassi')[0]);
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith(CHASSIS[0]);
    expect(screen.getByLabelText('Chassi copiado')).toBeTruthy();
  });

  it('sub-abas douradas só nesta lista e contador reposicionado', () => {
    semear();
    irParaLista();
    const ativas = screen.getAllByRole('tab', { selected: true });
    expect(ativas).toHaveLength(1);
    expect(ativas[0].className).toContain('bg-amber-400');
    expect(screen.getByText('Exibindo 2 de 2 registros')).toBeTruthy();
  });

  it('marcar Ok acinzenta e filtra para Contatados', () => {
    semear();
    irParaLista();
    const checks = screen.getAllByLabelText('Marcar como chamado');
    fireEvent.click(checks[0]);
    // Marcado sai de Próximas na hora e entra em Contatados, acinzentado.
    expect(document.querySelector('tr[data-revisao="seed-0"]')).toBeNull();
    fireEvent.click(screen.getByRole('tab', { name: /Contatados/ }));
    const linhas = document.querySelectorAll('tr[data-revisao]');
    expect(linhas).toHaveLength(1);
    expect((linhas[0] as HTMLElement).className).toContain('opacity-50');
  });

  it('layout denso: grade fixa a tabela à direita, sem rolagem em 1280+', () => {
    semear();
    irParaLista();
    // Coluna da tabela com largura fixa (folga vai para a esquerda, com teto).
    const tabela = screen.getByRole('table');
    let grade: HTMLElement | null = null;
    for (let el = tabela.parentElement; el; el = el.parentElement) {
      if (el.tagName === 'DIV' && el.className.includes('xl:grid-cols-[')) {
        grade = el as HTMLElement;
        break;
      }
    }
    expect(grade).not.toBeNull();
    // v0.235: coluna direita 1034px = tabela FIXA de 980px + bordas do card
    // (cabe em 1280 com barra de rolagem); a esquerda (HSV) fica com o resto
    // (com o menu lateral, os 4 cartões viram 2×2 quando a coluna aperta).
    expect(grade!.className).toContain('xl:grid-cols-[minmax(0,1fr)_1034px]');
    expect(tabela.className).toContain('table-fixed');
    expect(tabela.className).toContain('xl:w-[980px]');
    // Largura de cada coluna no xl (a classe xl: vence a do lg quando existe).
    const larguraXl = (c: Element) =>
      Number((/xl:w-\[(\d+)px\]/.exec(c.className) ?? /w-\[(\d+)px\]/.exec(c.className))?.[1]);
    const larguras = [...tabela.querySelectorAll('col')].map(larguraXl);
    expect(larguras).toEqual([32, 210, 216, 180, 166, 176]);
    expect(larguras.reduce((a, b) => a + b, 0)).toBe(980);
    // Nome e modelo podem abreviar (reticências) com o texto inteiro no title.
    const nome = screen.getByLabelText('Nome do cliente 9BRBD48E8R2345678') as HTMLInputElement;
    expect(nome.className).toContain('text-ellipsis');
    expect(nome.title).toBe('CLIENTE TESTE 1');
    // Revisão & Ritmo nunca truncadas (sem reticências), em 3 linhas curtas.
    const revisoes = [...document.querySelectorAll('tbody tr[data-revisao] td:nth-child(4)')];
    expect(revisoes.length).toBeGreaterThan(0);
    for (const cel of revisoes) {
      expect((cel as HTMLElement).className).toContain('whitespace-nowrap');
      expect(cel.textContent).not.toContain('…');
    }
    // Ações alinhada à direita.
    expect(screen.getByRole('columnheader', { name: 'Ações' }).className).toContain('text-right');
  });

  // v0.233: a hora saiu do lado do relógio (espaço foi para o nome); ela
  // continua no tooltip do botão e no editor do lembrete.
  it('lembrete: sem a hora solta em Ações; hora no tooltip e no editor', () => {
    localStorage.setItem(
      REVISOES_HISTORICO_KEY,
      JSON.stringify([{
        id: 'seed-0', criadoEm: new Date().toISOString(), chassi: CHASSIS[0], veiculo: 'HILUX CD DSL 4X4 SRV AT',
        nome: 'CLIENTE TESTE 1', telefone: '51999990001', ultimaAbertura: '28/09/2026', ultimoKm: 30000,
        kmAlvo: 40000, revisaoProxima: 4, dataPrevista: '28/09/2027', motivoPrevisao: 'limite',
        ritmoKmPorDia: 25.4, chamado: false, lembreteEm: '2027-09-20T09:00', observacao: '', nota: '',
      }]),
    );
    irParaLista();
    const linha = document.querySelector('tr[data-revisao="seed-0"]') as HTMLElement;
    const acoes = linha.querySelector('td:last-child') as HTMLElement;
    expect(acoes.textContent).not.toContain('09:00');
    const relogio = within(linha).getByLabelText('Lembrete');
    expect(relogio.getAttribute('title')).toBe('Lembrete em 20/09/2027 09:00');
    expect(relogio.getAttribute('aria-pressed')).toBe('true');
    fireEvent.click(relogio);
    expect((screen.getByLabelText('Data e hora do lembrete') as HTMLInputElement).value).toBe('2027-09-20T09:00');
  });

  // v0.234: ordem HSV → PRÓXIMA REVISÃO → PASSAGENS; 4 cartões numa linha
  // no xl; área de texto do HSV 1 linha mais baixa (190 → 161px).
  it('coluna esquerda: HSV, PRÓXIMA REVISÃO e PASSAGENS nessa ordem; cartões em 1 linha', () => {
    const texto = [
      'Chassi: 9BRBD48E8R2345678',
      'Veículo: YARIS HB XL PLUS CON AT\tKatashiki: NSP151L-HHXRGG',
      'Posição', 'Abertura', 'KM', 'Distribuidor', 'OS', 'Sts', 'Item', 'Tipo', 'Descrição',
      '2\t14/10/2026\t60306\t1 - OFICINA EXEMPLO LTDA\t100001\tF\t1\tCSP\tREVISAO 06 60000 X',
      '3\t30/12/2025\t52260\t1 - OFICINA EXEMPLO LTDA\t100002\tF\t1\tCSP\t5 REVISAO 50 000 X',
    ].join('\n');
    irParaLista();
    const area = screen.getByLabelText('Texto das passagens do portal Toyota');
    expect(area.className).toContain('h-[161px]');
    fireEvent.change(area, { target: { value: texto } });
    fireEvent.click(screen.getByRole('button', { name: 'Processar revisões' }));
    const hsv = screen.getByText('HSV');
    const proxima = screen.getByText('PRÓXIMA REVISÃO');
    const passagens = screen.getByText('PASSAGENS (2)');
    expect(hsv.compareDocumentPosition(proxima) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(proxima.compareDocumentPosition(passagens) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    // Cartões: 2×2 na coluna estreita, 4 numa linha se couber (valor um tamanho menor).
    const km = screen.getByText('KM alvo').parentElement as HTMLElement;
    const grade = km.parentElement as HTMLElement;
    expect(grade.className).toContain('grid-cols-2');
    // v0.235: cada cartão no mínimo na largura do próprio valor (sem quebrar).
    expect(grade.className).toContain('@min-[500px]:grid-cols-[repeat(4,minmax(min-content,1fr))]');
    for (const c of grade.children) {
      expect((c as HTMLElement).className).toContain('justify-center');
      // v0.237: valor na fonte de conteúdo (sem serifa), algarismos alinhados,
      // proporcionais (tabulares estouravam a linha em 1280); título segue serifado.
      const v = c.querySelector('span.font-black.whitespace-nowrap') as HTMLElement;
      expect(v.className).toContain('font-[family-name:var(--tema-fonte-conteudo)]');
      expect(v.className).toContain('lining-nums');
      expect(v.className).not.toContain('tabular-nums');
      expect(v.className).not.toContain('titulo-tema');
    }
    expect(screen.getByText('PRÓXIMA REVISÃO').className).toContain('titulo-tema');
    // v0.235: ritmo sem o "· último N"; só "N km em N dias".
    const ritmo = screen.getByText('Ritmo médio').parentElement as HTMLElement;
    expect(ritmo.textContent).toMatch(/km em \d+ dias$/);
    expect(ritmo.textContent).not.toContain('último');
    // v0.235: play do HSV com a mesma altura do "Adicionar à lista" (44px).
    const play = screen.getByRole('button', { name: 'Processar revisões' });
    expect(play.className).toContain('h-11');
    expect(play.className).not.toContain('py-5');
    expect(grade.children).toHaveLength(4);
    expect((km.querySelector('span.font-black.whitespace-nowrap') as HTMLElement).className).toContain('xl:text-lg');
    // PASSAGENS continua com copiar e recolher.
    expect(screen.getByRole('button', { name: 'Copiar passagens' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Mostrar PASSAGENS (2)' }));
    expect(screen.getByText('100001')).toBeTruthy();
  });

  it('card de colar passagens se chama HSV (sistema da Toyota)', () => {
    irParaLista();
    expect(screen.getByText('HSV')).toBeTruthy();
    expect(screen.queryByText('COLAR PASSAGENS')).toBeNull();
  });
});
