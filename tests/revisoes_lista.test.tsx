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
    // v0.231: coluna direita 908px = tabela FIXA de 854px (medida no Chrome
    // em 1280/1366/1920 sem rolagem) + bordas do card.
    expect(grade!.className).toContain('xl:grid-cols-[minmax(350px,1fr)_908px]');
    expect(tabela.className).toContain('table-fixed');
    expect(tabela.className).toContain('xl:w-[854px]');
    const larguras = [...tabela.querySelectorAll('col')].map((c) => Number(/w-\[(\d+)px\]/.exec(c.className)?.[1]));
    expect(larguras.reduce((a, b) => a + b, 0)).toBe(854);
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
});
