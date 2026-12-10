// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from '../src/App';
import HistoryModal from '../src/components/HistoryModal';
import type { OrcamentoSalvo } from '../src/utils/historico';
import { VERSAO } from '../src/utils/versao';
import { RASCUNHO_KEY } from '../src/utils/rascunho';
import { ULTIMO_KEY } from '../src/utils/ultimoOrcamento';

// PDF mockado (sem worker): o texto varia pelo nome do arquivo.
vi.mock('../src/sistema/pdf', () => ({
  extrairTextoPdf: async (arquivo: File) => ({
    paginas: 1,
    texto: arquivo.name.includes('segundo')
      ? 'It Tipo Codigo\n2 Peca P2 1 20,00\nFechamento\nReclamacoes Originais\n02 SEGUNDO\nSugestao'
      : 'It Tipo Codigo\n1 Peca P1 1 10,00\nFechamento\nReclamacoes Originais\n01 PRIMEIRO\nSugestao',
  }),
}));

const registro = (id: string, placa: string, criadoEm: string): OrcamentoSalvo => ({
  id,
  criadoEm,
  descReparo: '01 TESTE',
  orcamentoRaw: '',
  ajustesManuais: '',
  revAprovadaInput: '100,00',
  revPecasInput: '50,00',
  desconto: 5,
  parcelas: 3,
  placa,
  numItens: 1,
  totalPecasGeral: 50,
  totalServicosGeral: 50,
  valorDescontoTotal: 5,
  valorLiquidoFinal: 95,
  totalGeral: 100,
});

// O jsdom não implementa scrollIntoView, mas o app chama num setTimeout
// (rolagem até o resultado) — sem o stub, o timer vira erro "unhandled".
Element.prototype.scrollIntoView = Element.prototype.scrollIntoView ?? (() => {});

afterEach(() => {
  cleanup();
  localStorage.removeItem(RASCUNHO_KEY);
  localStorage.removeItem(ULTIMO_KEY);
  localStorage.removeItem('flyer_layout_v1');
});

describe('App — smoke test (render + processar)', () => {
  /** Lista equivalente ao exemplo antigo (mesmos itens e valores). */
  const LISTA_EXEMPLO = [
    'PASTILHAS DE FREIO DIANT + RETIFICA DOS DISCOS\tR$ 2.203,04',
    'HIGIENIZAÇÃO DO AR CONDICIONADO\tR$ 209,60',
    'BORRACHA DAS PALHETAS\tR$ 217,00',
  ].join('\n');

  /** Cola a lista e processa (equivale ao exemplo antigo). */
  const colarEProcessar = () => {
    fireEvent.change(screen.getByLabelText('Itens do adicional'), { target: { value: LISTA_EXEMPLO } });
    fireEvent.click(screen.getByRole('button', { name: 'Gerar orçamento' }));
  };

  it('renderiza a tela com os textos principais', () => {
    const { container } = render(<App />);
    // header só com o símbolo (título e "Gestão de Vendas" saíram)
    expect(screen.getByAltText('Toyota')).toBeTruthy();
    expect(screen.queryByText(/Toyota Weiand/i)).toBeNull();
    expect(screen.queryByText(/Gestão de Vendas/i)).toBeNull();
    // sem título interno: a aba ativa (só texto + traço) já diz onde estamos
    expect(screen.queryByRole('heading', { name: 'ORÇAMENTOS' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Orçamentos' }).className).toContain('text-white');
    // selo de versão do header acompanha o package.json (trava contra selo defasado)
    expect(screen.getByTitle('Versão do arquivo').textContent).toBe(`v${VERSAO}`);
    expect(screen.getByText('CLAUDE')).toBeTruthy();
    expect(screen.queryByText('DESCRIÇÃO MANUAL')).toBeNull();
    expect(screen.queryByText('PEÇAS MANUAL')).toBeNull();
    // os dois campos da lista com a mesma fonte (text-lg)
    const grandes = container.querySelectorAll('textarea.text-lg');
    expect(grandes.length).toBeGreaterThanOrEqual(2);
    // v0.240: o desconto mora no RESUMO LÍQUIDO (só com documento), não no CLAUDE.
    expect(screen.queryByText('Desconto em Peças (%)')).toBeNull();
    expect(screen.getByText('Parcelas')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Gerar orçamento' })).toBeTruthy();
    expect(screen.getAllByRole('button', { name: 'Histórico' })).toHaveLength(2); // CLAUDE + SISTEMA (v0.235)
  });

  it('ao processar, mostra o resumo com os valores calculados', () => {
    render(<App />);
    fireEvent.change(screen.getByPlaceholderText('Ex.: ABC1D23'), { target: { value: 'ABC1D23' } });
    colarEProcessar();

    // Resumo líquido (nos cartões) e a tabela de saída
    expect(screen.getByText('RESUMO LÍQUIDO')).toBeTruthy();
    expect(screen.getByText('Orçamento Adicional')).toBeTruthy();
    // v0.240: valor líquido só depois do play do RESUMO LÍQUIDO
    expect(screen.queryAllByText(/4\.345,87/)).toHaveLength(0);
    fireEvent.click(screen.getByRole('button', { name: 'Calcular desconto' }));
    expect(screen.getAllByText(/4\.345,87/).length).toBeGreaterThan(0); // valor líquido
    expect(screen.getAllByText(/1\.000,00/).length).toBeGreaterThan(0); // total peças
    expect(screen.getAllByText(/3\.395,87/).length).toBeGreaterThan(0); // total serviços
    // Itens com descrição tratada
    expect(screen.getByText('PASTILHAS DE FREIO DIANT + RETIFICA DOS DISCOS')).toBeTruthy();
    expect(screen.getByText('HIGIENIZAÇÃO DO AR CONDICIONADO')).toBeTruthy();
    expect(screen.getByText('BORRACHA DAS PALHETAS')).toBeTruthy();

    // Salvou no histórico local automaticamente
    const salvo = JSON.parse(localStorage.getItem('orcamentos_historico_v1') ?? '[]');
    expect(salvo.length).toBe(1);
    expect(salvo[0].descReparo).toContain('PASTILHAS');
    expect(salvo[0].numItens).toBe(3);
    expect(salvo[0].placa).toBe('ABC1D23');
  });

  it('editar item manual e regerar não duplica o Nº (OXI fica literal)', () => {
    localStorage.removeItem('orcamentos_historico_v1');
    localStorage.removeItem(RASCUNHO_KEY);
    try {
      render(<App />);
      fireEvent.change(screen.getByPlaceholderText('Ex.: 4471'), { target: { value: '19384751778' } });
      fireEvent.change(screen.getByLabelText('Itens do adicional'), { target: { value: 'PASTILHA\tR$ 10,00' } });
      fireEvent.click(screen.getByRole('button', { name: 'Gerar orçamento' }));
      let salvos = JSON.parse(localStorage.getItem('orcamentos_historico_v1') ?? '[]');
      expect(salvos).toHaveLength(1);
      // edita o item manual e regenera: substitui o registro de mesmo Nº
      fireEvent.change(screen.getByLabelText('Itens do adicional'), { target: { value: 'Oxi\tR$ 10,00' } });
      fireEvent.click(screen.getByRole('button', { name: 'Gerar orçamento' }));
      salvos = JSON.parse(localStorage.getItem('orcamentos_historico_v1') ?? '[]');
      expect(salvos).toHaveLength(1);
      // OXI fica literal (sem expandir para a higienização)
      expect(salvos[0].descReparo).toBe('01 OXI');
      expect(salvos[0].oxiLiteral).toBe(true);
      expect(screen.getByText('OXI')).toBeTruthy();
    } finally {
      localStorage.removeItem('orcamentos_historico_v1');
      localStorage.removeItem(RASCUNHO_KEY);
    }
  });

  it('prévia: editar valor atualiza adicional, parcelas e total na hora', () => {
    localStorage.removeItem('orcamentos_historico_v1');
    try {
      render(<App />);
      colarEProcessar();
      const doc = () => within(document.querySelector('#printable-quote') as HTMLElement);
      expect(doc().getAllByText('2.629,64')).toHaveLength(2); // tabela + resumo
      const dataAntes = doc().getByText(/^\d{2}\/\d{2}\/\d{4}/).textContent;
      // edita o valor do item 1 (2.203,04 → 100,00)
      fireEvent.click(doc().getByText('2.203,04'));
      const campo = doc().getByLabelText('Valor do item 1') as HTMLInputElement;
      fireEvent.change(campo, { target: { value: '100,00' } });
      fireEvent.blur(campo);
      expect(doc().getAllByText('526,60')).toHaveLength(2); // 100 + 209,60 + 217,00
      expect(doc().getByText('2.292,83')).toBeTruthy(); // 1.766,23 + 526,60
      expect(doc().getByText('6 × 382,14')).toBeTruthy(); // 2.292,83 / 6 → teto
      expect(doc().getByText('Parcelamento (6x):')).toBeTruthy();
      expect(doc().getByText(/^\d{2}\/\d{2}\/\d{4}/).textContent).toBe(dataAntes); // data mantida
      // edição salva no histórico, só nesse registro
      const salvos = JSON.parse(localStorage.getItem('orcamentos_historico_v1') ?? '[]');
      expect(salvos).toHaveLength(1);
      expect(salvos[0].previa.itens[0].valor).toBe(100);
    } finally {
      localStorage.removeItem('orcamentos_historico_v1');
    }
  });

  it('prévia: editar descrição e revisão; Esc cancela', () => {
    localStorage.removeItem('orcamentos_historico_v1');
    try {
      render(<App />);
      colarEProcessar();
      const doc = () => within(document.querySelector('#printable-quote') as HTMLElement);
      fireEvent.click(doc().getByText('PASTILHAS DE FREIO DIANT + RETIFICA DOS DISCOS'));
      const campoDesc = doc().getByLabelText('Descrição do item 1') as HTMLInputElement;
      fireEvent.change(campoDesc, { target: { value: 'PASTILHAS EDITADAS' } });
      fireEvent.blur(campoDesc);
      expect(doc().getByText('PASTILHAS EDITADAS')).toBeTruthy();
      // revisão 1.766,23 → 2.000,00: total 4.629,64, centavos na última
      fireEvent.click(doc().getByText('1.766,23'));
      const campoRev = doc().getByLabelText('Revisão aprovada') as HTMLInputElement;
      fireEvent.change(campoRev, { target: { value: '2.000,00' } });
      fireEvent.blur(campoRev);
      expect(doc().getByText('4.629,64')).toBeTruthy();
      expect(doc().getByText('6 × 771,61')).toBeTruthy();
      // Esc descarta o rascunho do campo
      fireEvent.click(doc().getByText('PASTILHAS EDITADAS'));
      const campo2 = doc().getByLabelText('Descrição do item 1') as HTMLInputElement;
      fireEvent.change(campo2, { target: { value: 'RASCUNHO' } });
      fireEvent.keyDown(campo2, { key: 'Escape' });
      expect(doc().getByText('PASTILHAS EDITADAS')).toBeTruthy();
    } finally {
      localStorage.removeItem('orcamentos_historico_v1');
    }
  });

  it('prévia: excluir o item 2 renumera, risca e restaura na posição', () => {
    localStorage.removeItem('orcamentos_historico_v1');
    try {
      render(<App />);
      colarEProcessar();
      const doc = () => within(document.querySelector('#printable-quote') as HTMLElement);
      fireEvent.click(screen.getByRole('button', { name: 'Excluir linha 2' }));
      // excluída some dos totais e aparece riscada (fora do PNG: data-ui)
      expect(doc().getAllByText('2.420,04')).toHaveLength(2); // 2.203,04 + 217,00
      const linhas = document.querySelectorAll('#printable-quote tbody tr');
      expect(linhas).toHaveLength(3);
      expect(linhas[1].getAttribute('data-ui')).toBe('1');
      expect(linhas[1].textContent).toContain('HIGIENIZAÇÃO DO AR CONDICIONADO');
      // antigo item 3 virou o 2
      expect(linhas[2].querySelector('td')?.textContent).toContain('2');
      expect(linhas[2].textContent).toContain('BORRACHA');
      fireEvent.click(linhas[1] as HTMLElement); // toque restaura
      expect(document.querySelector('#printable-quote tr[data-ui]')).toBeNull();
      expect(doc().getAllByText('2.629,64')).toHaveLength(2);
    } finally {
      localStorage.removeItem('orcamentos_historico_v1');
    }
  });

  it('prévia: botão + adiciona linha aprovada no fim e entra no total', () => {
    localStorage.removeItem('orcamentos_historico_v1');
    try {
      render(<App />);
      colarEProcessar();
      const doc = () => within(document.querySelector('#printable-quote') as HTMLElement);
      fireEvent.click(screen.getByRole('button', { name: 'Adicionar linha' }));
      fireEvent.click(doc().getAllByText('0,00')[0]);
      const campo = doc().getByLabelText('Valor do item 4') as HTMLInputElement;
      fireEvent.change(campo, { target: { value: '50,00' } });
      fireEvent.blur(campo);
      expect(doc().getAllByText('2.679,64')).toHaveLength(2);
      const salvos = JSON.parse(localStorage.getItem('orcamentos_historico_v1') ?? '[]');
      expect(salvos[0].previa.itens).toHaveLength(4);
    } finally {
      localStorage.removeItem('orcamentos_historico_v1');
    }
  });

  it('prévia: parcelamento N × valor com teto; 6→3 atualiza linha e rótulo', () => {
    localStorage.removeItem('orcamentos_historico_v1');
    try {
      render(<App />);
      colarEProcessar();
      const doc = () => within(document.querySelector('#printable-quote') as HTMLElement);
      // padrão 6x: 4.395,87 / 6 = 732,645 → 732,65
      expect(doc().getByText('Parcelamento (6x):')).toBeTruthy();
      expect(doc().getByText('6 × 732,65')).toBeTruthy();
      // muda para 3x: divisão exata usa o valor exato
      fireEvent.change(screen.getByLabelText('Parcelas'), { target: { value: '3' } });
      expect(doc().getByText('Parcelamento (3x):')).toBeTruthy();
      expect(doc().getByText('3 × 1.465,29')).toBeTruthy();
      // +0,01 no item 1: 4.395,88 / 3 = 1.465,2933… → teto 1.465,30; total intacto
      fireEvent.click(doc().getByText('2.203,04'));
      const campo = doc().getByLabelText('Valor do item 1') as HTMLInputElement;
      fireEvent.change(campo, { target: { value: '2.203,05' } });
      fireEvent.blur(campo);
      expect(doc().getByText('3 × 1.465,30')).toBeTruthy();
      expect(doc().getAllByText('4.395,88')).toHaveLength(1); // total não muda
    } finally {
      localStorage.removeItem('orcamentos_historico_v1');
    }
  });

  it('prévia: item novo tem descrição editável e entra no total', () => {
    localStorage.removeItem('orcamentos_historico_v1');
    try {
      render(<App />);
      colarEProcessar();
      const doc = () => within(document.querySelector('#printable-quote') as HTMLElement);
      fireEvent.click(screen.getByRole('button', { name: 'Adicionar linha' }));
      // placeholder clicável vira campo; digitado aparece e entra no total
      fireEvent.click(doc().getByText('…'));
      const campoDesc = doc().getByLabelText('Descrição do item 4') as HTMLInputElement;
      fireEvent.change(campoDesc, { target: { value: 'SERVIÇO EXTRA' } });
      fireEvent.blur(campoDesc);
      expect(doc().getByText('SERVIÇO EXTRA')).toBeTruthy();
      fireEvent.click(doc().getAllByText('0,00')[0]);
      const campoValor = doc().getByLabelText('Valor do item 4') as HTMLInputElement;
      fireEvent.change(campoValor, { target: { value: '100,00' } });
      fireEvent.blur(campoValor);
      expect(doc().getAllByText('2.729,64')).toHaveLength(2);
      const salvos = JSON.parse(localStorage.getItem('orcamentos_historico_v1') ?? '[]');
      expect(salvos[0].previa.itens[3]).toMatchObject({ descricao: 'SERVIÇO EXTRA', valor: 100 });
    } finally {
      localStorage.removeItem('orcamentos_historico_v1');
    }
  });

  it('prévia: voltar restaura a versão do PDF (com confirmação)', () => {
    localStorage.removeItem('orcamentos_historico_v1');
    const confirmar = vi.spyOn(window, 'confirm');
    try {
      render(<App />);
      colarEProcessar();
      const doc = () => within(document.querySelector('#printable-quote') as HTMLElement);
      fireEvent.click(doc().getByText('2.203,04'));
      const campo = doc().getByLabelText('Valor do item 1') as HTMLInputElement;
      fireEvent.change(campo, { target: { value: '100,00' } });
      fireEvent.blur(campo);
      expect(doc().getAllByText('526,60')).toHaveLength(2);
      confirmar.mockReturnValue(false);
      fireEvent.click(screen.getByRole('button', { name: 'Voltar à versão original' }));
      expect(doc().getAllByText('526,60')).toHaveLength(2); // sem confirmar, mantém
      confirmar.mockReturnValue(true);
      fireEvent.click(screen.getByRole('button', { name: 'Voltar à versão original' }));
      expect(doc().getByText('2.203,04')).toBeTruthy();
      expect(doc().getAllByText('2.629,64')).toHaveLength(2);
    } finally {
      confirmar.mockRestore();
      localStorage.removeItem('orcamentos_historico_v1');
    }
  });

  it('prévia: registro antigo sem original deixa o voltar desabilitado', () => {
    localStorage.setItem(
      'orcamentos_historico_v1',
      JSON.stringify([registro('9', 'ABC1D23', '01/08/2026 09:00:00')]),
    );
    try {
      render(<App />);
      fireEvent.click(screen.getAllByRole('button', { name: 'Histórico' })[0]);
      fireEvent.click(screen.getByRole('button', { name: 'Abrir orçamento' }));
      const voltar = screen.getByRole('button', { name: 'Voltar à versão original' }) as HTMLButtonElement;
      expect(voltar.disabled).toBe(true);
      expect(voltar.title).toContain('orçamento antigo');
      // a tela não quebra: o documento abre normalmente
      expect(document.querySelector('#printable-quote')).toBeTruthy();
    } finally {
      localStorage.removeItem('orcamentos_historico_v1');
    }
  });

  it('caixinhas: desmarcar um item recalcula os totais', () => {
    const { container } = render(<App />);
    colarEProcessar();
    expect(screen.getAllByText(/1\.000,00/).length).toBeGreaterThan(0); // total peças cheio (só revisão)
    // todos marcados: NÃO existe a caixa de não realizados
    expect(screen.queryByText(/Itens Não Aprovados/i)).toBeNull();

    const checks = () => container.querySelectorAll<HTMLInputElement>('#printable-quote input[type="checkbox"]');
    expect(checks().length).toBe(3); // um por item
    fireEvent.click(checks()[0]); // desmarca o item 1 (peças 1.438,24)

    expect(screen.getAllByText(/1\.192,83/).length).toBeGreaterThan(0); // 3.395,87 − 2.203,04 (serviços)
    // apareceu a caixa com a soma do item desmarcado (2.203,04)
    expect(screen.getByText(/Itens Não Aprovados/i)).toBeTruthy();
    expect(screen.getAllByText(/2\.203,04/).length).toBeGreaterThan(0);

    // remarca: a caixa some de novo
    fireEvent.click(checks()[0]);
    expect(screen.queryByText(/Itens Não Aprovados/i)).toBeNull();
  });

  it('mantém o último documento gerado ao reabrir (sem processar de novo)', () => {
    const { unmount } = render(<App />);
    colarEProcessar();
    expect(document.querySelector('#printable-quote')).toBeTruthy();
    const checks = screen.getAllByRole('checkbox');
    fireEvent.click(checks[0]); // desmarca um item (marcação também é salva)
    unmount();

    render(<App />);
    // o documento aparece na tela sem clicar em Processar Tudo
    expect(document.querySelector('#printable-quote')).toBeTruthy();
    expect(screen.getByText('RESUMO LÍQUIDO')).toBeTruthy();
    expect(screen.getByText(/Itens Não Aprovados/i)).toBeTruthy();
    expect(document.querySelectorAll('#printable-quote input[type="checkbox"]')[0]).toHaveProperty('checked', false);
  });

  it('lembra o último orçamento digitado (rascunho no localStorage)', () => {
    const { unmount } = render(<App />);
    fireEvent.change(screen.getByLabelText('Itens do adicional'), {
      target: { value: 'TESTE PERSISTIDO\tR$ 10,00' },
    });
    unmount();

    render(<App />);
    expect((screen.getByLabelText('Itens do adicional') as HTMLTextAreaElement).value).toBe(
      'TESTE PERSISTIDO\tR$ 10,00',
    );
  });

  it('configurações: troca entre os temas e salva a escolha', () => {
    localStorage.removeItem('orcamentos_tema_v1');
    render(<App />);
    expect(document.documentElement.dataset.tema).toBe('azul');

    fireEvent.click(screen.getByRole('button', { name: 'Configurações' }));
    // backup fica no mesmo menu, atrás da seta
    expect(screen.queryByRole('button', { name: /Exportar backup/i })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Mostrar backup' }));
    expect(screen.getByRole('button', { name: /Exportar backup/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /Importar backup/i })).toBeTruthy();

    // temas removidos não aparecem mais (v0.29.0 + suave na v0.119.0 + técnico/terracota/chocolate na v0.184.0)
    expect(screen.queryByText('Terracota')).toBeNull();
    expect(screen.queryByText('Terracota (Claude)')).toBeNull();
    expect(screen.queryByText('Chocolate & Caramelo')).toBeNull();
    expect(screen.queryByText('Monocromático Técnico')).toBeNull();
    expect(screen.queryByText('Executivo Premium')).toBeNull();
    expect(screen.queryByText('Suave Arredondado')).toBeNull();

    // temas escondidos atrás da seta: abre só no clique
    expect(screen.queryByText('Papel')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Mostrar temas' }));
    expect(screen.getByText('Papel')).toBeTruthy();

    fireEvent.click(screen.getByText('Papel'));
    expect(document.documentElement.dataset.tema).toBe('papel');
    expect(localStorage.getItem('orcamentos_tema_v1')).toBe('papel');

    // um dos temas novos
    fireEvent.click(screen.getByRole('button', { name: 'Configurações' }));
    fireEvent.click(screen.getByText('Verde WhatsApp'));
    expect(document.documentElement.dataset.tema).toBe('whatsapp');
    expect(localStorage.getItem('orcamentos_tema_v1')).toBe('whatsapp');

    // Grafite (estilo tabela Claude)
    fireEvent.click(screen.getByRole('button', { name: 'Configurações' }));
    fireEvent.click(screen.getByText('Grafite'));
    expect(document.documentElement.dataset.tema).toBe('grafite');
    expect(localStorage.getItem('orcamentos_tema_v1')).toBe('grafite');

    fireEvent.click(screen.getByRole('button', { name: 'Configurações' }));
    fireEvent.click(screen.getByText('Azul'));
    expect(document.documentElement.dataset.tema).toBe('azul');
    expect(localStorage.getItem('orcamentos_tema_v1')).toBe('azul');

    // Duna (claro): bege quente + marinho + dourado, salvo como os demais
    // (o menu reabre com a lista de temas já expandida da escolha anterior)
    fireEvent.click(screen.getByRole('button', { name: 'Configurações' }));
    fireEvent.click(screen.getByText('Duna (claro)'));
    expect(screen.queryByText('Duna (claro)')).toBeNull(); // fecha o menu ao escolher
    expect(document.documentElement.dataset.tema).toBe('duna');
    expect(localStorage.getItem('orcamentos_tema_v1')).toBe('duna');

    // Colheita (claro): creme + cartões brancos + laranja (estilo Getharvest, 10/12/2026)
    fireEvent.click(screen.getByRole('button', { name: 'Configurações' }));
    fireEvent.click(screen.getByText('Colheita (claro)'));
    expect(screen.queryByText('Colheita (claro)')).toBeNull();
    expect(document.documentElement.dataset.tema).toBe('colheita');
    expect(localStorage.getItem('orcamentos_tema_v1')).toBe('colheita');
  });

  it('abas superiores: sublinhado âmbar na ativa (ideia 01)', () => {
    localStorage.removeItem('orcamentos_tema_v1');
    const { container } = render(<App />);
    const abaOrc = () => screen.getByRole('button', { name: 'Orçamentos' });
    const abaDados = () => screen.getByRole('button', { name: 'Dados' });
    const sublinhados = () =>
      container.querySelectorAll('header nav button span.bg-amber-500');

    // padrão (azul): ativa branca com traço, demais apagadas, um traço só
    expect(abaOrc().className).toContain('text-white');
    expect(abaDados().className).toContain('text-slate-400');
    expect(sublinhados()).toHaveLength(1);

    // trocar de aba move o traço junto
    fireEvent.click(abaDados());
    expect(abaDados().className).toContain('text-white');
    expect(abaOrc().className).toContain('text-slate-400');
    expect(sublinhados()).toHaveLength(1);

    // tema claro: ativa preta (branco sumiria no fundo papel)
    fireEvent.click(screen.getByRole('button', { name: 'Configurações' }));
    fireEvent.click(screen.getByRole('button', { name: 'Mostrar temas' }));
    fireEvent.click(screen.getByText('Papel'));
    expect(abaDados().className).toContain('text-[#0f172a]');
    expect(sublinhados()).toHaveLength(1);
  });

  it('temas novos: Creme entra com fundo bege e acento preto', () => {
    localStorage.removeItem('orcamentos_tema_v1');
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Configurações' }));
    fireEvent.click(screen.getByRole('button', { name: 'Mostrar temas' }));
    fireEvent.click(screen.getByText('Creme (claro)'));
    expect(document.documentElement.dataset.tema).toBe('creme');
    expect(localStorage.getItem('orcamentos_tema_v1')).toBe('creme');
  });

  it('temas novos: Dark entra com fundo quente e terracota', () => {
    localStorage.removeItem('orcamentos_tema_v1');
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Configurações' }));
    fireEvent.click(screen.getByRole('button', { name: 'Mostrar temas' }));
    fireEvent.click(screen.getByText('Dark'));
    expect(document.documentElement.dataset.tema).toBe('dark');
    expect(localStorage.getItem('orcamentos_tema_v1')).toBe('dark');
  });

  it('logo Toyota tem classe própria (o tema claro o tinge de azul via CSS)', () => {
    render(<App />);
    const logo = screen.getByAltText('Toyota');
    expect(logo.className).toContain('logo-toyota');
  });

  it('migra nomes antigos e descarta os temas removidos (claude/terracota/executivo/suave/tecnico/grafiteterra/chocolate → azul)', () => {
    for (const antigo of ['claude', 'terracota', 'executivo', 'suave', 'tecnico', 'grafiteterra', 'chocolate']) {
      localStorage.setItem('orcamentos_tema_v1', antigo);
      const { unmount } = render(<App />);
      expect(document.documentElement.dataset.tema).toBe('azul');
      unmount();
    }

    localStorage.setItem('orcamentos_tema_v1', 'original');
    render(<App />);
    expect(document.documentElement.dataset.tema).toBe('azul');
  });

  it('documentos de saída são marcados para não seguir o tema', () => {
    render(<App />);
    colarEProcessar();
    expect(document.querySelector('#printable-quote')).toBeTruthy();
    expect(document.querySelector('[data-saida="flyer"]')).toBeTruthy();
  });

  it('aba Tire Flyer: renderiza o flyer com os dados padrão', () => {
    render(<App />);
    fireEvent.click(screen.getByText('Tire Flyer'));

    expect(screen.queryByRole('heading', { name: 'TIRE FLYER' })).toBeNull();
    expect(screen.getByText('265/60R18')).toBeTruthy();
    expect(screen.getByText('Firestone')).toBeTruthy();
    expect(screen.getByText('Michelin LTX Trail')).toBeTruthy();
    expect(screen.getByText('ESTOQUE: 12 UN')).toBeTruthy();
    expect(screen.getAllByText('SOB ENCOMENDA').length).toBe(3); // Firestone, BF Goodrich e Dunlop

    // COPIAR PNEUS (logo abaixo do CONTATO, mesma janela dos demais) + copiar
    expect(screen.getByText(/MEDIDA PNEU: 265\/60R18/)).toBeTruthy();
    expect(screen.getByText(/• FIRESTONE - R\$ 1\.115,48/)).toBeTruthy();
    // ordem na tela: DADOS DA TABELA → CONTATO → COPIAR PNEUS
    const hDados = screen.getByRole('heading', { name: 'DADOS DA TABELA' });
    const hContato = screen.getByRole('heading', { name: 'CONTATO' });
    const hCopiar = screen.getByRole('heading', { name: 'COPIAR PNEUS' });
    expect(hDados.compareDocumentPosition(hContato) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(hContato.compareDocumentPosition(hCopiar) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    const escrever = vi.fn();
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: escrever }, configurable: true });
    fireEvent.click(screen.getByRole('button', { name: 'Copiar pneus' }));
    const copiado = String(escrever.mock.calls[0][0]).replace(/\u00a0/g, ' ');
    expect(copiado).toContain('MEDIDA PNEU: 265/60R18');
    expect(copiado).toContain(
      '• FIRESTONE - R$ 1.115,48 (em até 10x no Cartão) ou R$ 1.004,28 (Dinheiro, Pix, Débito).',
    );
  });

  it('aba Tire Flyer: contato vai para o histórico (com data/hora) e a busca acha', () => {
    localStorage.removeItem('flyer_historico_v1');
    render(<App />);
    fireEvent.click(screen.getByText('Tire Flyer'));

    fireEvent.change(screen.getByPlaceholderText(/Nome, placa/i), { target: { value: 'JOAO ABC1D23' } });
    fireEvent.click(screen.getByRole('button', { name: /Processar e Atualizar Flyer/i }));

    const salvos = JSON.parse(localStorage.getItem('flyer_historico_v1') ?? '[]');
    expect(salvos).toHaveLength(1);
    expect(salvos[0].contato).toBe('JOAO ABC1D23');
    expect(salvos[0].medida).toBe('265/60R18');
    expect(salvos[0].criadoEm).toMatch(/\d{2}\/\d{2}\/\d{4}/);

    // abre o histórico e pesquisa pelo contato
    fireEvent.click(screen.getByRole('button', { name: 'Histórico do Tire Flyer' }));
    expect(screen.getByText('JOAO ABC1D23')).toBeTruthy();
    expect(screen.getAllByText('265/60R18').length).toBeGreaterThanOrEqual(2); // flyer + cartão
    fireEvent.click(screen.getByRole('button', { name: /Pesquisar/i }));
    fireEvent.change(screen.getByPlaceholderText(/Pesquisar por contato/i), {
      target: { value: 'abc-1d23' },
    });
    expect(screen.getByText(/1 de 1/)).toBeTruthy();
  });

  it('telefone + WhatsApp: orçamentos salva, busca acha e o botão abre wa.me', () => {
    localStorage.removeItem('orcamentos_historico_v1');
    const abertas: string[] = [];
    const original = window.open;
    (window as any).open = (url: string) => {
      abertas.push(url);
      return null;
    };
    try {
      render(<App />);
      fireEvent.change(screen.getByPlaceholderText('Ex.: 51 99999-9999'), { target: { value: '51 99999-9999' } });
      fireEvent.change(screen.getByPlaceholderText('Ex.: JOÃO DA SILVA'), { target: { value: 'JOAO' } });
      colarEProcessar();

      const salvos = JSON.parse(localStorage.getItem('orcamentos_historico_v1') ?? '[]');
      expect(salvos).toHaveLength(1);
      expect(salvos[0].telefone).toBe('51 99999-9999');
      expect(salvos[0].nome).toBe('JOAO');

      fireEvent.click(screen.getAllByRole('button', { name: 'Histórico' })[0]);
      // telefone aparece no cartão + botão habilitado abre a conversa (sem texto)
      expect(screen.getByText('51 99999-9999')).toBeTruthy();
      // nome no cartão do histórico, mas FORA do documento (sem "Cliente:" no PNG)
      expect(screen.getAllByText('JOAO')).toHaveLength(1);
      expect(document.querySelector('#printable-quote')?.textContent).not.toContain('JOAO');
      const botao = screen.getByRole('button', { name: 'Chamar no WhatsApp' });
      expect((botao as HTMLButtonElement).disabled).toBe(false);
      fireEvent.click(botao);
      expect(abertas).toEqual(['https://wa.me/5551999999999']);

      // busca por telefone acha o registro
      fireEvent.click(screen.getByRole('button', { name: /Pesquisar/i }));
      fireEvent.change(screen.getByPlaceholderText(/Pesquisar por data, placa/i), {
        target: { value: '99999-9999' },
      });
      expect(screen.getByText(/1 de 1/)).toBeTruthy();

      // busca por nome também acha
      fireEvent.change(screen.getByPlaceholderText(/Pesquisar por data, placa/i), {
        target: { value: 'joao' },
      });
      expect(screen.getByText(/1 de 1/)).toBeTruthy();
    } finally {
      window.open = original;
    }
  });

  it('telefone + WhatsApp: sem telefone o botão fica desabilitado', () => {
    localStorage.removeItem('orcamentos_historico_v1');
    render(<App />);
    colarEProcessar();
    fireEvent.click(screen.getAllByRole('button', { name: 'Histórico' })[0]);
    const botao = screen.getByRole('button', { name: 'Chamar no WhatsApp' });
    expect((botao as HTMLButtonElement).disabled).toBe(true);
  });

  it('telefone + WhatsApp: tire flyer salva e o botão abre wa.me', () => {
    localStorage.removeItem('flyer_historico_v1');
    const abertas: string[] = [];
    const original = window.open;
    (window as any).open = (url: string) => {
      abertas.push(url);
      return null;
    };
    try {
      render(<App />);
      fireEvent.click(screen.getByText('Tire Flyer'));
      fireEvent.change(screen.getByPlaceholderText(/Telefone \(DDD/i), { target: { value: '(51) 3333-4444' } });
      fireEvent.click(screen.getByRole('button', { name: /Processar e Atualizar Flyer/i }));

      const salvos = JSON.parse(localStorage.getItem('flyer_historico_v1') ?? '[]');
      expect(salvos).toHaveLength(1);
      expect(salvos[0].telefone).toBe('(51) 3333-4444');

      fireEvent.click(screen.getByRole('button', { name: 'Histórico do Tire Flyer' }));
      expect(screen.getByText('(51) 3333-4444')).toBeTruthy();
      fireEvent.click(screen.getByRole('button', { name: 'Chamar no WhatsApp' }));
      expect(abertas).toEqual(['https://wa.me/555133334444']);
    } finally {
      window.open = original;
    }
  });

  it('aba Tire Flyer: processar atualiza o flyer', () => {    render(<App />);
    fireEvent.click(screen.getByText('Tire Flyer'));
    fireEvent.change(screen.getByPlaceholderText('Cole aqui a tabela de pneus...'), {
      target: {
        value: `${['205/55R16', 'MARCA', 'À PRAZO', 'À VISTA', 'ESTOQUE'].join('\t')}\n${['1', 'Pirelli', 'R$ 500,00', 'R$ 450,00', '3'].join('\t')}`,
      },
    });
    fireEvent.click(screen.getByRole('button', { name: /Processar e Atualizar Flyer/i }));

    expect(screen.getByText('205/55R16')).toBeTruthy();
    expect(screen.getByText('Pirelli')).toBeTruthy();
    expect(screen.getByText('ESTOQUE: 3 UN')).toBeTruthy();
  });

  it('aba Tire Flyer: ícone troca o layout de saída (clássico/tabela/etiqueta) e salva', () => {
    localStorage.removeItem('flyer_layout_v1');
    render(<App />);
    fireEvent.click(screen.getByText('Tire Flyer'));

    const flyer = () => document.querySelector('[data-saida="flyer"]') as HTMLElement;
    // padrão = clássico (como sempre foi), sem tabela
    expect(flyer().dataset.layout).toBe('atual');
    expect(flyer().querySelector('table')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Layout do flyer' }));
    fireEvent.click(screen.getByText('Tabela de ofertas'));
    expect(flyer().dataset.layout).toBe('tabela');
    expect(flyer().querySelector('table')).toBeTruthy();
    expect(localStorage.getItem('flyer_layout_v1')).toBe('tabela');

    fireEvent.click(screen.getByRole('button', { name: 'Layout do flyer' }));
    fireEvent.click(screen.getByText('Etiqueta de preço'));
    expect(flyer().dataset.layout).toBe('etiqueta');
    expect(flyer().querySelector('table')).toBeNull();
    expect(localStorage.getItem('flyer_layout_v1')).toBe('etiqueta');

    // layouts coloridos aprovados (01, 02 e 09 da galeria de cores)
    fireEvent.click(screen.getByRole('button', { name: 'Layout do flyer' }));
    fireEvent.click(screen.getByText('Laranja Queima-Estoque'));
    expect(flyer().dataset.layout).toBe('laranja');
    expect(localStorage.getItem('flyer_layout_v1')).toBe('laranja');

    fireEvent.click(screen.getByRole('button', { name: 'Layout do flyer' }));
    fireEvent.click(screen.getByText('Vermelho Racing'));
    expect(flyer().dataset.layout).toBe('racing');
    expect(localStorage.getItem('flyer_layout_v1')).toBe('racing');

    fireEvent.click(screen.getByRole('button', { name: 'Layout do flyer' }));
    fireEvent.click(screen.getByText('Amarelo Encarte'));
    expect(flyer().dataset.layout).toBe('encarte');
    expect(flyer().querySelector('table')).toBeTruthy();
    expect(flyer().textContent).toContain('Consulte disponibilidade');
    expect(localStorage.getItem('flyer_layout_v1')).toBe('encarte');

    // vitrine da loja: foto no topo + faixa FIXA de marcas + logos oficiais nas linhas
    fireEvent.click(screen.getByRole('button', { name: 'Layout do flyer' }));
    fireEvent.click(screen.getByText('Vitrine da loja'));
    expect(flyer().dataset.layout).toBe('vitrine');
    expect(flyer().textContent).toContain('OFERTAS');
    expect(flyer().querySelector('[data-faixa-marcas]')?.querySelectorAll('img')).toHaveLength(6);
    expect(flyer().querySelector('img[alt="MICHELIN"]')).toBeTruthy();
    expect(localStorage.getItem('flyer_layout_v1')).toBe('vitrine');

    // volta para o clássico
    fireEvent.click(screen.getByRole('button', { name: 'Layout do flyer' }));
    fireEvent.click(screen.getByText('Clássico'));
    expect(flyer().dataset.layout).toBe('atual');
    expect(localStorage.getItem('flyer_layout_v1')).toBe('atual');
  });

  it('orçamentos: MENU DADOS leva até a sub-aba da aba Dados', () => {
    localStorage.removeItem('dados_tabelas_v1');
    localStorage.setItem(
      'dados_tabelas_v1',
      JSON.stringify({
        abas: [
          { id: 'pecas', rotulo: 'PEÇAS', tabelas: [], notas: [], ordem: [] },
          { id: 'os', rotulo: "O.S'S", tabelas: [], notas: [], ordem: [] },
          { id: 'mem', rotulo: 'MEMÓRIA', tabelas: [], notas: [], ordem: [] },
        ],
      }),
    );
    try {
      render(<App />);
      // titulozinho + um botão por sub-aba, um abaixo do outro
      expect(screen.getByText('Menu Dados')).toBeTruthy();
      expect(screen.getByRole('button', { name: 'Ir para sub-aba PEÇAS' })).toBeTruthy();
      expect(screen.getByRole('button', { name: "Ir para sub-aba O.S'S" })).toBeTruthy();
      expect(screen.getByRole('button', { name: 'Ir para sub-aba MEMÓRIA' })).toBeTruthy();

      // clicar abre a aba Dados já na sub-aba (MEMÓRIA fica ativa em azul)
      fireEvent.click(screen.getByRole('button', { name: 'Ir para sub-aba MEMÓRIA' }));
      const subAba = screen
        .getAllByRole('button', { name: 'MEMÓRIA' })
        .find((b) => b.className.includes('bg-blue-600'));
      expect(subAba).toBeTruthy();
    } finally {
      localStorage.removeItem('dados_tabelas_v1');
    }
  });

  it('aba Dados: digitar na célula não volta para a sub-aba do atalho (MENU DADOS)', () => {
    localStorage.removeItem('dados_tabelas_v1');
    localStorage.setItem(
      'dados_tabelas_v1',
      JSON.stringify({
        abas: [
          {
            id: 'os',
            rotulo: "O.S'S",
            tabelas: [
              {
                id: 't1',
                criadoEm: '',
                colunas: 1,
                titulos: ['SERVICO'],
                linhas: [['FREIO']],
                larguras: [170],
                comCaixas: false,
                marcados: [false],
              },
            ],
            notas: [],
            ordem: ['t1'],
          },
          {
            id: 'senhas',
            rotulo: 'SENHAS',
            tabelas: [
              {
                id: 't2',
                criadoEm: '',
                colunas: 1,
                titulos: ['SENHA'],
                linhas: [['1234']],
                larguras: [170],
                comCaixas: false,
                marcados: [false],
              },
            ],
            notas: [],
            ordem: ['t2'],
          },
        ],
      }),
    );
    const osAtiva = () =>
      screen
        .getAllByRole('button', { name: "O.S'S" })
        .find((b) => b.className.includes('bg-blue-600'));
    try {
      render(<App />);
      // atalho do MENU DADOS leva a SENHAS (o prop subAba fica preso nisso)
      fireEvent.click(screen.getByRole('button', { name: 'Ir para sub-aba SENHAS' }));
      // volta para O.S's e digita numa célula: tem que continuar em O.S's
      fireEvent.click(screen.getByRole('button', { name: "O.S'S" }));
      expect(osAtiva()).toBeTruthy();
      fireEvent.change(screen.getByDisplayValue('FREIO'), { target: { value: 'FREIO X' } });
      expect(osAtiva()).toBeTruthy();
      expect(screen.getByDisplayValue('FREIO X')).toBeTruthy();
    } finally {
      localStorage.removeItem('dados_tabelas_v1');
    }
  });

  it('V com desmarcados salva com a marcação (vai para Não Aprovados)', () => {
    localStorage.removeItem('orcamentos_historico_v1');
    render(<App />);
    colarEProcessar();
    fireEvent.click(screen.getAllByRole('checkbox')[0]); // desmarca o item 1
    fireEvent.click(screen.getByRole('button', { name: 'Marcar como aprovado' }));

    const salvo = JSON.parse(localStorage.getItem('orcamentos_historico_v1') ?? '[]');
    expect(salvo).toHaveLength(1);
    expect(salvo[0].naoRealizados).toEqual([1]);
    expect(salvo[0].aprovacao).toBe('aprovado');
  });

  it('histórico: itens mostram o valor por id e o resumo aprovado/não aprovado', () => {
    localStorage.removeItem('orcamentos_historico_v1');
    render(<App />);
    colarEProcessar();
    fireEvent.click(screen.getAllByRole('checkbox')[0]); // desmarca o item 1
    fireEvent.click(screen.getByRole('button', { name: 'Marcar como aprovado' }));

    fireEvent.click(screen.getAllByRole('button', { name: 'Histórico' })[0]);
    fireEvent.click(screen.getByRole('button', { name: /^Parcial \(1\)$/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Ver itens do orçamento' }));

    const janela = document.querySelector('[data-janela-itens="1"]') as HTMLElement;
    expect(janela).toBeTruthy();
    // título no mesmo tamanho do HISTÓRICO
    expect(janela.querySelector('h3')?.className).toContain('text-xl');
    // valor de cada id no canto direito (item 1 não aprovado; 2 e 3 aprovados)
    expect(within(janela).getAllByText('R$ 2.203,04')).toHaveLength(2); // linha do item 1 + resumo
    expect(within(janela).getByText('R$ 209,60')).toBeTruthy();
    expect(within(janela).getByText('R$ 217,00')).toBeTruthy();
    // resumo: aprovado, não aprovado, % aprovado e total
    expect(within(janela).getByText('R$ 426,60')).toBeTruthy();
    expect(within(janela).getByText('R$ 2.629,64')).toBeTruthy();
    expect(within(janela).getByText('16%')).toBeTruthy();
  });

  it('aba Dados: cria tabela com N colunas, adiciona linha e a busca grifa o termo', () => {
    localStorage.removeItem('dados_tabelas_v1');
    const { container } = render(<App />);
    fireEvent.click(screen.getByText('Dados'));

    // sub-abas (sem a quantidade de tabelas ao lado do nome)
    expect(screen.getByRole('button', { name: 'PEÇAS' })).toBeTruthy();
    expect(screen.getByRole('button', { name: "O.S'S" })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /PEÇAS \(/i })).toBeNull();

    // cria tabela com 3 colunas
    fireEvent.change(screen.getByLabelText('Número de colunas'), { target: { value: '3' } });
    fireEvent.click(screen.getByRole('button', { name: /Criar tabela/i }));

    const tabela = container.querySelector('table')!;
    expect(tabela.querySelectorAll('thead input')).toHaveLength(3); // títulos (negrito)
    expect((tabela.querySelector('thead input') as HTMLInputElement).value).toBe('Coluna 1');

    // adiciona linha e escreve
    fireEvent.click(screen.getByRole('button', { name: /Adicionar linha/i }));
    const celulas = container.querySelectorAll('tbody input[type="text"]');
    expect(celulas).toHaveLength(3);
    fireEvent.change(celulas[0], { target: { value: 'JOAO ABC1D23' } });

    // copiar o conteúdo da célula (botão aparece quando a célula tem texto)
    expect(screen.getByRole('button', { name: /Copiar célula 1-1/i })).toBeTruthy();

    // busca: grifa a célula e mostra o resumo
    fireEvent.change(screen.getByPlaceholderText(/Pesquisar nas tabelas/i), { target: { value: 'joao' } });
    expect(screen.getByText(/1 em PEÇAS/i)).toBeTruthy();
    expect(document.querySelectorAll('[data-marcado="1"]')).toHaveLength(1);

    // cria uma sub-aba nova e uma tabela nela
    fireEvent.click(screen.getByRole('button', { name: /Criar sub-aba/i }));
    fireEvent.change(screen.getByLabelText('Nome da nova sub-aba'), { target: { value: 'PREVENTIVA' } });
    fireEvent.click(screen.getByRole('button', { name: /Confirmar nova sub-aba/i }));
    expect(screen.getByRole('button', { name: 'PREVENTIVA' })).toBeTruthy();

    // excluir a sub-aba (com confirmação)
    const confirmar = vi.spyOn(window, 'confirm').mockReturnValue(true);
    fireEvent.click(screen.getByRole('button', { name: 'Excluir sub-aba PREVENTIVA' }));
    expect(screen.queryByRole('button', { name: 'PREVENTIVA' })).toBeNull();
    confirmar.mockRestore();

    // termo que só existe em O.S's troca de sub-aba
    fireEvent.click(screen.getByRole('button', { name: "O.S'S" }));
    fireEvent.change(screen.getByLabelText('Número de colunas'), { target: { value: '2' } });
    fireEvent.click(screen.getByRole('button', { name: /Criar tabela/i }));
    fireEvent.click(screen.getByRole('button', { name: /Adicionar linha/i }));
    fireEvent.change(container.querySelectorAll('tbody input[type="text"]')[0], { target: { value: 'OS 4471 MARIA' } });
    fireEvent.change(screen.getByPlaceholderText(/Pesquisar nas tabelas/i), { target: { value: 'maria' } });
    expect(screen.getByRole('button', { name: "O.S'S" })).toBeTruthy();
    expect(document.querySelectorAll('[data-marcado="1"]').length).toBeGreaterThan(0);
  });

  it('aba Dados: excluir tabela fica na barra de baixo e a linha tem copiar + excluir com confirmação', () => {
    localStorage.removeItem('dados_tabelas_v1');
    const { container } = render(<App />);
    fireEvent.click(screen.getByText('Dados'));

    fireEvent.change(screen.getByLabelText('Número de colunas'), { target: { value: '2' } });
    fireEvent.click(screen.getByRole('button', { name: /Criar tabela/i }));
    fireEvent.click(screen.getByRole('button', { name: /Adicionar linha/i }));
    const celulas = container.querySelectorAll('tbody input[type="text"]');
    fireEvent.change(celulas[0], { target: { value: 'PNEU A' } });
    fireEvent.change(celulas[1], { target: { value: 'R$ 100' } });

    // o excluir tabela fica na barra de baixo, do lado oposto ao adicionar linha
    const excluirTabela = screen.getByRole('button', { name: 'Excluir tabela' });
    expect(container.querySelector('thead button[aria-label="Excluir tabela"]')).toBeNull();
    const barra = excluirTabela.parentElement?.parentElement as HTMLElement;
    expect(barra.contains(screen.getByRole('button', { name: 'Adicionar linha' }))).toBe(true);
    // subir/descer a tabela ficam na mesma barra, ao lado do excluir
    expect(barra.contains(screen.getByRole('button', { name: 'Mover tabela para cima' }))).toBe(true);
    expect(barra.contains(screen.getByRole('button', { name: 'Mover tabela para baixo' }))).toBe(true);
    // a barra tem a largura da tabela: o excluir fica sob a última coluna/linha
    expect(barra.style.width).toBe(
      (container.querySelector('table') as HTMLTableElement).style.width,
    );
    // tabela e barra preenchem o cartão (sem vão à direita com poucas colunas),
    // com mínimo = soma das colunas (2×170 + 92 de ações)
    const tabela = container.querySelector('table') as HTMLTableElement;
    expect(tabela.style.width).toBe('100%');
    expect(tabela.style.minWidth).toBe('432px');
    expect(barra.style.minWidth).toBe('432px');

    // os botões de ação ficam fora da ordem do TAB (TAB vai de célula em célula)
    expect(screen.getByRole('button', { name: /Copiar célula 1-1/i }).tabIndex).toBe(-1);
    expect(screen.getByRole('button', { name: 'Copiar linha 1' }).tabIndex).toBe(-1);
    expect(screen.getByRole('button', { name: 'Excluir linha 1' }).tabIndex).toBe(-1);
    expect(screen.getByRole('button', { name: 'Excluir tabela' }).tabIndex).toBe(-1);
    expect(screen.getByRole('button', { name: 'Excluir coluna 1' }).tabIndex).toBe(-1);

    // copiar a linha toda (TAB entre as células)
    const escrever = vi.fn();
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: escrever }, configurable: true });
    fireEvent.click(screen.getByRole('button', { name: 'Copiar linha 1' }));
    expect(escrever).toHaveBeenCalledWith('PNEU A\tR$ 100');

    // excluir linha: cancelar mantém, confirmar remove
    const confirmar = vi.spyOn(window, 'confirm').mockReturnValue(false);
    fireEvent.click(screen.getByRole('button', { name: 'Excluir linha 1' }));
    expect(container.querySelectorAll('tbody tr')).toHaveLength(1);
    confirmar.mockReturnValue(true);
    fireEvent.click(screen.getByRole('button', { name: 'Excluir linha 1' }));
    expect(container.querySelectorAll('tbody tr')).toHaveLength(0);

    // excluir coluna: cancelar mantém, confirmar remove (com 1 coluna o botão some)
    confirmar.mockReturnValue(false);
    fireEvent.click(screen.getByRole('button', { name: 'Excluir coluna 1' }));
    expect(container.querySelectorAll('thead input')).toHaveLength(2);
    confirmar.mockReturnValue(true);
    fireEvent.click(screen.getByRole('button', { name: 'Excluir coluna 1' }));
    expect(container.querySelectorAll('thead input')).toHaveLength(1);
    expect(screen.queryByRole('button', { name: 'Excluir coluna 1' })).toBeNull();
    confirmar.mockRestore();
  });

  it('aba Dados: botões sobem/descem a tabela na ordem (com trava nas bordas)', () => {
    localStorage.removeItem('dados_tabelas_v1');
    const { container } = render(<App />);
    fireEvent.click(screen.getByText('Dados'));

    fireEvent.change(screen.getByLabelText('Número de colunas'), { target: { value: '1' } });
    fireEvent.click(screen.getByRole('button', { name: /Criar tabela/i }));
    fireEvent.click(screen.getByRole('button', { name: /Adicionar linha/i }));
    fireEvent.change(container.querySelectorAll('tbody input[type="text"]')[0], { target: { value: 'PRIMEIRA' } });

    fireEvent.click(screen.getByRole('button', { name: /Criar tabela/i }));
    fireEvent.click(screen.getAllByRole('button', { name: /Adicionar linha/i })[1]);
    const celulas = () => container.querySelectorAll<HTMLInputElement>('tbody input[type="text"]');
    fireEvent.change(celulas()[1], { target: { value: 'SEGUNDA' } });

    const subir = () => screen.getAllByRole('button', { name: 'Mover tabela para cima' });
    const descer = () => screen.getAllByRole('button', { name: 'Mover tabela para baixo' });
    const valoresPrimeiraTabela = () =>
      Array.from(container.querySelectorAll('tbody')[0].querySelectorAll('input'))
        .map((i) => (i as HTMLInputElement).value)
        .join('|');
    expect(valoresPrimeiraTabela()).toContain('PRIMEIRA');
    // nas bordas o botão trava: 1ª não sobe, última não desce
    expect((subir()[0] as HTMLButtonElement).disabled).toBe(true);
    expect((descer()[1] as HTMLButtonElement).disabled).toBe(true);

    // sobe a 2ª: ela passa para cima
    fireEvent.click(subir()[1]);
    expect(valoresPrimeiraTabela()).toContain('SEGUNDA');
    expect((subir()[0] as HTMLButtonElement).disabled).toBe(true);

    // desce de volta: volta ao original
    fireEvent.click(descer()[0]);
    expect(valoresPrimeiraTabela()).toContain('PRIMEIRA');
  });

  it('orçamentos: lupa do MENU DADOS pesquisa nos Dados e abre no resultado', async () => {
    localStorage.removeItem('dados_tabelas_v1');
    localStorage.setItem(
      'dados_tabelas_v1',
      JSON.stringify({
        abas: [
          { id: 'pecas', rotulo: 'PEÇAS', tabelas: [], notas: [], ordem: [] },
          {
            id: 'os',
            rotulo: "O.S'S",
            tabelas: [
              {
                id: 't1',
                criadoEm: '',
                colunas: 1,
                titulos: ['SERVICO'],
                linhas: [['FREIO A'], ['FREIO B']],
                larguras: [170],
                comCaixas: true,
                marcados: [false, false],
              },
            ],
            notas: [],
            ordem: ['t1'],
          },
        ],
      }),
    );
    const valorAtual = () => {
      const el = document.querySelector('[data-atual="1"]') as HTMLInputElement | null;
      return el?.value ?? el?.textContent ?? '';
    };
    try {
      render(<App />);
      // a lupa é o primeiro botão dos atalhos
      fireEvent.click(screen.getByRole('button', { name: 'Buscar termo nos Dados' }));
      const campo = screen.getByLabelText('Buscar nas tabelas') as HTMLInputElement;
      fireEvent.change(campo, { target: { value: 'freio' } });
      // feedback ao digitar: quantos e onde (sem precisar dar Enter)
      expect(screen.getAllByText(/2 em O\.S'S/).length).toBeGreaterThanOrEqual(1);
      fireEvent.change(campo, { target: { value: 'xyzqq' } });
      expect(screen.getByText('Nada encontrado')).toBeTruthy();
      fireEvent.change(campo, { target: { value: 'freio' } });

      // já pulou ao digitar: foi para a aba Dados, abriu O.S's e grifou a 1ª
      // (só o termo fica grifado, não a célula inteira)
      const subAba = screen
        .getAllByRole('button', { name: "O.S'S" })
        .find((b) => b.className.includes('bg-blue-600'));
      expect(subAba).toBeTruthy();
      expect(valorAtual()).toContain('FREIO A');
      expect(document.querySelector('[data-grifo="1"] mark')).toBeTruthy();
      // o termo ficou no campo de busca da aba Dados (dá para dar Enter e percorrer)
      expect(
        (screen.getByPlaceholderText(/Pesquisar nas tabelas/i) as HTMLInputElement).value,
      ).toBe('freio');

      // o foco foi junto para o campo de lá: dá para continuar digitando direto
      await vi.waitFor(() => {
        expect(document.activeElement).toBe(
          screen.getByPlaceholderText(/Pesquisar nas tabelas/i),
        );
      });
      fireEvent.change(screen.getByPlaceholderText(/Pesquisar nas tabelas/i), {
        target: { value: 'freio b' },
      });
      expect(valorAtual()).toContain('FREIO B');

      // Enter no atalho avança para a próxima ocorrência
      fireEvent.keyDown(campo, { key: 'Enter' });
      expect(valorAtual()).toContain('FREIO B');

      // volta aos Orçamentos: reabre a lupa (o termo segue lá) e Enter avança
      fireEvent.click(screen.getByText('Orçamentos'));
      fireEvent.click(screen.getByRole('button', { name: 'Buscar termo nos Dados' }));
      const campo2 = screen.getByLabelText('Buscar nas tabelas') as HTMLInputElement;
      expect(campo2.value).toBe('freio');
      fireEvent.keyDown(campo2, { key: 'Enter' });
      expect(valorAtual()).toContain('FREIO A');
      // Shift+Enter volta para a anterior
      fireEvent.keyDown(campo2, { key: 'Enter', shiftKey: true });
      expect(valorAtual()).toContain('FREIO B');
    } finally {
      localStorage.removeItem('dados_tabelas_v1');
    }
  });

  it('orçamentos: X da lupa limpa o termo digitado', () => {
    localStorage.removeItem('dados_tabelas_v1');
    try {
      render(<App />);
      fireEvent.click(screen.getByRole('button', { name: 'Buscar termo nos Dados' }));
      const campo = screen.getByLabelText('Buscar nas tabelas') as HTMLInputElement;
      fireEvent.change(campo, { target: { value: 'freio' } });
      expect(campo.value).toBe('freio');
      fireEvent.click(screen.getByRole('button', { name: 'Limpar busca do atalho' }));
      expect(campo.value).toBe('');
      expect(screen.queryByText('Nada encontrado')).toBeNull();
    } finally {
      localStorage.removeItem('dados_tabelas_v1');
    }
  });

  it('orçamentos: X do Pesquisar nas tabelas limpa a lupa do atalho junto', () => {
    localStorage.removeItem('dados_tabelas_v1');
    try {
      render(<App />);
      fireEvent.click(screen.getByRole('button', { name: 'Buscar termo nos Dados' }));
      const campo = screen.getByLabelText('Buscar nas tabelas') as HTMLInputElement;
      fireEvent.change(campo, { target: { value: 'freio' } });
      // pulou para Dados com o termo; o X de lá limpa os dois campos
      fireEvent.click(screen.getByRole('button', { name: 'Limpar busca' }));
      expect(
        (screen.getByPlaceholderText(/Pesquisar nas tabelas/i) as HTMLInputElement).value,
      ).toBe('');
      fireEvent.click(screen.getByText('Orçamentos'));
      // o campo segue com o termo limpo (no navegador real o blur fecha a lupa;
      // ao reabrir, o termo já foi zerado pelo evento)
      expect(
        (screen.getByLabelText('Buscar nas tabelas') as HTMLInputElement).value,
      ).toBe('');
    } finally {
      localStorage.removeItem('dados_tabelas_v1');
    }
  });

  it('orçamentos: CLAUDE sem barra de rolagem (só mouse)', () => {
    const { container } = render(<App />);
    expect(container.querySelectorAll('textarea')[0].className).toContain('scrollbar-hide');
  });

  it('orçamentos: CLAUDE começa aberto e recolhe na seta', () => {
    const { container } = render(<App />);
    const n0 = container.querySelectorAll('textarea').length;
    fireEvent.click(screen.getByRole('button', { name: 'Ocultar CLAUDE' }));
    expect(container.querySelectorAll('textarea').length).toBeLessThan(n0);
    fireEvent.click(screen.getByRole('button', { name: 'Mostrar CLAUDE' }));
    expect(container.querySelectorAll('textarea').length).toBe(n0);
  });

  it('aba Dados: colar planilha distribui nas células e arrastar seleciona várias para copiar', () => {
    localStorage.removeItem('dados_tabelas_v1');
    const { container } = render(<App />);
    fireEvent.click(screen.getByText('Dados'));

    fireEvent.change(screen.getByLabelText('Número de colunas'), { target: { value: '5' } });
    fireEvent.click(screen.getByRole('button', { name: /Criar tabela/i }));
    fireEvent.click(screen.getByRole('button', { name: /Adicionar linha/i }));
    fireEvent.click(screen.getByRole('button', { name: /Adicionar linha/i }));

    const celulas = () => container.querySelectorAll<HTMLInputElement>('tbody input[type="text"]');
    const tds = () => container.querySelectorAll<HTMLElement>('tbody td');

    // colar do Notion: TAB separa colunas (o espaço extra é aparado)
    fireEvent.paste(celulas()[0], {
      clipboardData: { getData: () => 'CARE042501\tVIA TANQUE FLEX\tTUNAP 939\tR$ 199,89\t R$ 5,00' },
    });
    expect(Array.from(celulas()).slice(0, 5).map((i) => i.value)).toEqual([
      'CARE042501',
      'VIA TANQUE FLEX',
      'TUNAP 939',
      'R$ 199,89',
      'R$ 5,00',
    ]);

    // arrastar da célula 1-1 até 1-3 seleciona as três
    fireEvent.mouseDown(celulas()[0]);
    fireEvent.mouseEnter(tds()[1]);
    fireEvent.mouseEnter(tds()[2]);
    expect(container.querySelectorAll('[data-selecionada="1"]')).toHaveLength(3);

    // Ctrl+C copia o bloco (TAB entre colunas)
    const escrever = vi.fn();
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: escrever }, configurable: true });
    fireEvent.keyDown(celulas()[0], { key: 'c', ctrlKey: true });
    expect(escrever).toHaveBeenCalledWith('CARE042501\tVIA TANQUE FLEX\tTUNAP 939');

    // Delete apaga o bloco todo (sem tocar nas células fora dele)
    fireEvent.keyDown(celulas()[0], { key: 'Delete' });
    expect(Array.from(celulas()).slice(0, 5).map((i) => i.value)).toEqual([
      '',
      '',
      '',
      'R$ 199,89',
      'R$ 5,00',
    ]);

    // recoloca e Ctrl+X recorta (copia e apaga)
    fireEvent.paste(celulas()[0], {
      clipboardData: { getData: () => 'CARE042501\tVIA TANQUE FLEX\tTUNAP 939' },
    });
    escrever.mockClear();
    fireEvent.keyDown(celulas()[0], { key: 'x', ctrlKey: true });
    expect(escrever).toHaveBeenCalledWith('CARE042501\tVIA TANQUE FLEX\tTUNAP 939');
    expect(Array.from(celulas()).slice(0, 3).map((i) => i.value)).toEqual(['', '', '']);

    // clicar numa célula da seleção deixa só ela marcada (desmarca as demais)
    fireEvent.mouseDown(celulas()[1]);
    expect(container.querySelectorAll('[data-selecionada="1"]')).toHaveLength(1);

    // com uma célula só, Backspace/Delete continuam editando o texto da célula
    fireEvent.change(celulas()[1], { target: { value: 'R$ 100' } });
    fireEvent.keyDown(celulas()[1], { key: 'Backspace' });
    fireEvent.keyDown(celulas()[1], { key: 'Delete' });
    expect(celulas()[1].value).toBe('R$ 100');
  });

  it('aba Dados: TAB/Enter levam o destaque junto com o foco (como planilha)', async () => {
    localStorage.removeItem('dados_tabelas_v1');
    const { container } = render(<App />);
    fireEvent.click(screen.getByText('Dados'));

    fireEvent.change(screen.getByLabelText('Número de colunas'), { target: { value: '2' } });
    fireEvent.click(screen.getByRole('button', { name: /Criar tabela/i }));
    fireEvent.click(screen.getByRole('button', { name: /Adicionar linha/i }));
    fireEvent.click(screen.getByRole('button', { name: /Adicionar linha/i }));
    fireEvent.click(screen.getByRole('button', { name: /Adicionar linha/i }));

    const celulas = () => container.querySelectorAll<HTMLInputElement>('tbody input[type="text"]');
    const destaque = () => Array.from(celulas()).findIndex((i) => i.closest('td')?.dataset.selecionada === '1');

    fireEvent.mouseDown(celulas()[0]);
    expect(destaque()).toBe(0);

    // TAB anda para a direita (o destaque acompanha o foco)
    fireEvent.keyDown(celulas()[0], { key: 'Tab' });
    expect(document.activeElement).toBe(celulas()[1]);
    expect(destaque()).toBe(1);

    // TAB na última coluna desce para a 1ª da linha de baixo
    fireEvent.keyDown(celulas()[1], { key: 'Tab' });
    expect(document.activeElement).toBe(celulas()[2]);
    expect(destaque()).toBe(2);

    // Enter desce uma linha e Shift+Enter volta
    fireEvent.keyDown(celulas()[2], { key: 'Enter' });
    expect(document.activeElement).toBe(celulas()[4]);
    expect(destaque()).toBe(4);
    fireEvent.keyDown(celulas()[4], { key: 'Enter', shiftKey: true });
    expect(document.activeElement).toBe(celulas()[2]);

    // Shift+Tab volta da 1ª coluna para a última da linha de cima
    fireEvent.keyDown(celulas()[2], { key: 'Tab', shiftKey: true });
    expect(document.activeElement).toBe(celulas()[1]);
    expect(destaque()).toBe(1);

    // Enter na última linha (qualquer coluna) abre uma linha nova e foca nela
    fireEvent.mouseDown(celulas()[5]); // última linha, 2ª coluna
    fireEvent.keyDown(celulas()[5], { key: 'Enter' });
    const depois = () => container.querySelectorAll<HTMLInputElement>('tbody input[type="text"]');
    expect(depois()).toHaveLength(8); // 4 linhas x 2 colunas
    await vi.waitFor(() => expect(document.activeElement).toBe(depois()[7]));
    expect(depois()[7].closest('td')?.dataset.selecionada).toBe('1');
    expect(depois()[7].value).toBe('');
  });

  it('aba Dados: Enter na busca percorre as ocorrências (1 de N) e destaca a atual', () => {
    localStorage.removeItem('dados_tabelas_v1');
    const { container } = render(<App />);
    fireEvent.click(screen.getByText('Dados'));

    fireEvent.change(screen.getByLabelText('Número de colunas'), { target: { value: '2' } });
    fireEvent.click(screen.getByRole('button', { name: /Criar tabela/i }));
    fireEvent.click(screen.getByRole('button', { name: /Adicionar linha/i }));
    fireEvent.click(screen.getByRole('button', { name: /Adicionar linha/i }));
    const celulas = () => container.querySelectorAll<HTMLInputElement>('tbody input[type="text"]');
    // fonte um pouco menor que a do campo "PEÇAS MANUAL" (text-base) e célula compacta
    expect(celulas()[0].className).toContain('text-base');
    expect(celulas()[0].className).toContain('py-1');
    fireEvent.change(celulas()[0], { target: { value: 'PASTILHA FREIO' } });
    fireEvent.change(celulas()[3], { target: { value: 'FREIO TRASEIRO' } });

    const buscaInput = screen.getByPlaceholderText(/Pesquisar nas tabelas/i);
    fireEvent.change(buscaInput, { target: { value: 'freio' } });

    const atuais = () => container.querySelectorAll<HTMLInputElement>('[data-atual="1"]');
    expect(screen.getByText(/1 de 2/)).toBeTruthy();
    expect(atuais()).toHaveLength(1);
    expect(atuais()[0].value).toBe('PASTILHA FREIO');

    // Enter vai para a 2ª ocorrência (e o contador acompanha)
    fireEvent.keyDown(buscaInput, { key: 'Enter' });
    expect(screen.getByText(/2 de 2/)).toBeTruthy();
    expect(atuais()[0].value).toBe('FREIO TRASEIRO');

    // Enter de novo volta para a 1ª; Shift+Enter volta
    fireEvent.keyDown(buscaInput, { key: 'Enter' });
    expect(screen.getByText(/1 de 2/)).toBeTruthy();
    fireEvent.keyDown(buscaInput, { key: 'Enter', shiftKey: true });
    expect(screen.getByText(/2 de 2/)).toBeTruthy();
  });

  it('aba Dados: nota (clique edita, lista, copiar, redimensionar, arrastar e busca)', () => {
    localStorage.removeItem('dados_tabelas_v1');
    const { container } = render(<App />);
    fireEvent.click(screen.getByText('Dados'));

    // uma tabela + duas notas (para testar o arrastar)
    fireEvent.change(screen.getByLabelText('Número de colunas'), { target: { value: '1' } });
    fireEvent.click(screen.getByRole('button', { name: /Criar tabela/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Criar nota' }));
    fireEvent.click(screen.getByRole('button', { name: 'Criar nota' }));

    const notasEls = () => container.querySelectorAll<HTMLElement>('[data-nota]');
    expect(notasEls()).toHaveLength(2);
    expect(notasEls()[0].style.width).toBe('340px');
    expect(notasEls()[0].style.height).toBe('150px');

    // em repouso é somente-leitura; ao clicar (focar) já dá para escrever ali
    const ta0 = screen.getAllByLabelText('Texto da nota')[0] as HTMLTextAreaElement;
    expect(ta0.readOnly).toBe(true);
    expect(ta0.placeholder).toBe('(vazia)');
    fireEvent.focus(ta0);
    expect(ta0.readOnly).toBe(false);
    fireEvent.change(ta0, { target: { value: 'Conferir freio de mão' } });
    expect(ta0.className).not.toContain('font-bold');

    // lista: a bolinha entra na linha do cursor (mesmo com a linha selecionada)
    fireEvent.change(ta0, { target: { value: 'conferir freio\nlinha dois' } });
    ta0.setSelectionRange(0, 14); // seleciona "conferir freio"
    fireEvent.click(screen.getAllByRole('button', { name: 'Lista na nota' })[0]);
    expect(ta0.value).toBe('• conferir freio\nlinha dois');

    // clicar de novo na linha com bolinha remove a bolinha (e desliga a lista)
    ta0.setSelectionRange(2, 2);
    fireEvent.click(screen.getAllByRole('button', { name: 'Lista na nota' })[0]);
    expect(ta0.value).toBe('conferir freio\nlinha dois');
    // reativa para o Enter continuar a lista
    ta0.setSelectionRange(2, 2);
    fireEvent.click(screen.getAllByRole('button', { name: 'Lista na nota' })[0]);
    expect(ta0.value).toBe('• conferir freio\nlinha dois');

    // Enter cria o próximo item na linha de baixo
    fireEvent.change(ta0, { target: { value: '• conferir freio\n• trocar óleo' } });
    ta0.setSelectionRange(ta0.value.length, ta0.value.length);
    fireEvent.keyDown(ta0, { key: 'Enter' });
    expect(ta0.value).toBe('• conferir freio\n• trocar óleo\n• ');
    // Enter num item vazio tira a bolinha e encerra a lista
    ta0.setSelectionRange(ta0.value.length, ta0.value.length);
    fireEvent.keyDown(ta0, { key: 'Enter' });
    expect(ta0.value).toBe('• conferir freio\n• trocar óleo\n');

    // copiar (com os itens da lista)
    const escrever = vi.fn();
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: escrever }, configurable: true });
    fireEvent.click(screen.getAllByRole('button', { name: 'Copiar nota' })[0]);
    expect(escrever).toHaveBeenCalledWith('• conferir freio\n• trocar óleo\n');

    // arrastar a borda direita aumenta a largura (compensando o zoom .75)
    fireEvent.mouseDown(screen.getAllByRole('separator', { name: 'Ajustar largura da nota' })[0], { clientX: 100 });
    fireEvent.mouseMove(window, { clientX: 175 }); // +75 na tela = +100 na nota
    fireEvent.mouseUp(window);
    expect(notasEls()[0].style.width).toBe('440px');

    // alça de 6 pontinhos: soltar a 1ª nota na 2ª troca a ordem
    const idA = notasEls()[0].dataset.nota!;
    const idB = notasEls()[1].dataset.nota!;
    const dt = {
      setData: vi.fn(),
      setDragImage: vi.fn(),
      getData: () => idA,
      dropEffect: '',
      effectAllowed: '',
    };
    fireEvent.dragStart(notasEls()[0].querySelector('[data-alca-nota]')!, { dataTransfer: dt });
    fireEvent.dragOver(notasEls()[1], { dataTransfer: dt });
    fireEvent.drop(notasEls()[1], { dataTransfer: dt });
    expect(notasEls()[0].dataset.nota).toBe(idB);
    expect(notasEls()[1].dataset.nota).toBe(idA);

    // soltar em cima da tabela coloca a nota acima dela
    const cardTabela = container.querySelector('table')!.closest('div.bg-slate-900\\/60') as HTMLElement;
    expect(cardTabela).toBeTruthy();
    const dt2 = { ...dt, getData: () => idA };
    fireEvent.dragStart(notasEls()[1].querySelector('[data-alca-nota]')!, { dataTransfer: dt2 });
    fireEvent.dragOver(cardTabela, { dataTransfer: dt2 });
    fireEvent.drop(cardTabela, { dataTransfer: dt2 });
    expect(cardTabela.compareDocumentPosition(notasEls()[0]) & Node.DOCUMENT_POSITION_PRECEDING).toBeTruthy();

    // a lupa acha o conteúdo da nota e destaca
    fireEvent.change(screen.getByPlaceholderText(/Pesquisar nas tabelas/i), { target: { value: 'freio' } });
    expect(screen.getByText(/1 de 1/)).toBeTruthy();
    expect(container.querySelectorAll('[data-nota][data-atual="1"]')).toHaveLength(1);

    // borracha limpa e o X fecha (remove) uma nota (re-consultando: a ordem mudou)
    fireEvent.click(screen.getAllByRole('button', { name: 'Limpar nota' })[0]);
    expect((screen.getAllByLabelText('Texto da nota')[0] as HTMLTextAreaElement).value).toBe('');
    fireEvent.click(screen.getAllByRole('button', { name: 'Fechar nota' })[0]);
    expect(container.querySelectorAll('[data-nota]')).toHaveLength(1);
  });

  it('aba Dados: alça de 6 pontinhos muda a tabela de lugar', () => {
    localStorage.removeItem('dados_tabelas_v1');
    const { container } = render(<App />);
    fireEvent.click(screen.getByText('Dados'));
    fireEvent.change(screen.getByLabelText('Número de colunas'), { target: { value: '2' } });
    fireEvent.click(screen.getByRole('button', { name: /Criar tabela/i }));
    fireEvent.click(screen.getByRole('button', { name: /Criar tabela/i }));

    const cartoes = () => Array.from(container.querySelectorAll('[data-tabela]')) as HTMLElement[];
    expect(cartoes()).toHaveLength(2);
    const idA = cartoes()[0].dataset.tabela!;
    const idB = cartoes()[1].dataset.tabela!;

    // arrasta a 2ª tabela para cima da 1ª → troca de lugar
    const dt = {
      setData: vi.fn(),
      setDragImage: vi.fn(),
      getData: () => idB,
      dropEffect: '',
      effectAllowed: '',
    };
    fireEvent.dragStart(cartoes()[1].querySelector('[data-alca-tabela]')!, { dataTransfer: dt });
    fireEvent.dragOver(cartoes()[0], { dataTransfer: dt });
    fireEvent.drop(cartoes()[0], { dataTransfer: dt });
    expect(cartoes()[0].dataset.tabela).toBe(idB);
    expect(cartoes()[1].dataset.tabela).toBe(idA);
  });

  it('aba Dados: botão ao lado de ordenar/excluir adiciona uma coluna', () => {
    localStorage.removeItem('dados_tabelas_v1');
    const { container } = render(<App />);
    fireEvent.click(screen.getByText('Dados'));

    fireEvent.change(screen.getByLabelText('Número de colunas'), { target: { value: '2' } });
    fireEvent.click(screen.getByRole('button', { name: /Criar tabela/i }));
    fireEvent.click(screen.getByRole('button', { name: /Adicionar linha/i }));

    expect(container.querySelectorAll('thead input')).toHaveLength(2);
    fireEvent.click(screen.getByRole('button', { name: 'Adicionar coluna' }));
    expect(container.querySelectorAll('thead input')).toHaveLength(3);
    expect(container.querySelectorAll('tbody input[type="text"]')).toHaveLength(3);
  });

  it('aba Dados: grifo do cabeçalho cobre o termo inteiro + nota grifa o termo', () => {
    localStorage.removeItem('dados_tabelas_v1');
    const { container } = render(<App />);
    fireEvent.click(screen.getByText('Dados'));

    fireEvent.change(screen.getByLabelText('Número de colunas'), { target: { value: '1' } });
    fireEvent.click(screen.getByRole('button', { name: /Criar tabela/i }));
    const titulo = container.querySelector('thead input[type="text"]') as HTMLInputElement;
    fireEvent.change(titulo, { target: { value: 'FACILITADA' } });
    fireEvent.click(screen.getByRole('button', { name: 'Criar nota' }));
    const nota = screen.getAllByLabelText('Texto da nota')[0] as HTMLTextAreaElement;
    fireEvent.focus(nota);
    fireEvent.change(nota, { target: { value: 'pagamento FACILITADA aqui' } });

    fireEvent.change(screen.getByPlaceholderText(/Pesquisar nas tabelas/i), {
      target: { value: 'FACILITADA' },
    });
    // cabeçalho: overlay contém o título inteiro e o mark é o termo inteiro
    const grifoTitulo = container.querySelector('thead [data-grifo="1"]') as HTMLElement;
    expect(grifoTitulo).toBeTruthy();
    expect(grifoTitulo.textContent).toBe('FACILITADA');
    expect(grifoTitulo.querySelector('mark')?.textContent).toBe('FACILITADA');
    // mark sem padding horizontal (padding deslocava o termo de baixo)
    expect(grifoTitulo.querySelector('mark')?.className).not.toContain('px-0.5');
    // nota: agora também tem overlay com o termo grifado (antes só a borda acendia)
    const grifoNota = container.querySelector('[data-nota] [data-grifo="1"]') as HTMLElement;
    expect(grifoNota).toBeTruthy();
    expect(grifoNota.textContent).toBe('pagamento FACILITADA aqui');
    expect(grifoNota.querySelector('mark')?.textContent).toBe('FACILITADA');
  });

  it('aba Dados: célula sugere autocompletar com valores da coluna (PED→PEDRO)', () => {
    localStorage.removeItem('dados_tabelas_v1');
    const { container } = render(<App />);
    fireEvent.click(screen.getByText('Dados'));

    fireEvent.change(screen.getByLabelText('Número de colunas'), { target: { value: '1' } });
    fireEvent.click(screen.getByRole('button', { name: /Criar tabela/i }));
    fireEvent.click(screen.getByRole('button', { name: /Adicionar linha/i }));
    fireEvent.click(screen.getByRole('button', { name: /Adicionar linha/i }));
    const celulas = container.querySelectorAll<HTMLInputElement>('tbody input[type="text"]');
    fireEvent.change(celulas[0], { target: { value: 'PEDRO' } });

    // a 2ª célula aponta para a datalist da coluna, que oferece PEDRO
    const listaId = celulas[1].getAttribute('list');
    expect(listaId).toBeTruthy();
    const lista = container.querySelector(`datalist[id="${listaId}"]`);
    expect(lista).toBeTruthy();
    const opcoes = lista!.querySelectorAll('option');
    expect(Array.from(opcoes).map((o) => (o as HTMLOptionElement).value)).toContain('PEDRO');
  });

  it('aba Dados: clique simples não pinta a célula; arrastar pinta o bloco', () => {
    localStorage.removeItem('dados_tabelas_v1');
    const { container } = render(<App />);
    fireEvent.click(screen.getByText('Dados'));

    fireEvent.change(screen.getByLabelText('Número de colunas'), { target: { value: '2' } });
    fireEvent.click(screen.getByRole('button', { name: /Criar tabela/i }));
    fireEvent.click(screen.getByRole('button', { name: /Adicionar linha/i }));
    fireEvent.click(screen.getByRole('button', { name: /Adicionar linha/i }));
    const celulas = () => container.querySelectorAll<HTMLInputElement>('tbody input[type="text"]');
    const tds = () => container.querySelectorAll<HTMLElement>('tbody td');

    // clique simples: seleção lógica existe, mas sem tinta azul
    fireEvent.mouseDown(celulas()[0]);
    expect(celulas()[0].closest('td')?.dataset.selecionada).toBe('1');
    expect(celulas()[0].className).not.toContain('bg-blue-600/35');

    // arrastar até a vizinha: o bloco fica pintado
    fireEvent.mouseEnter(tds()[1]);
    expect(celulas()[0].className).toContain('bg-blue-600/35');
    expect(celulas()[1].className).toContain('bg-blue-600/35');
    fireEvent.mouseUp(window);
  });

  it('aba Dados: a lupa limpa sozinha após 1 min sem digitar', () => {
    vi.useFakeTimers();
    localStorage.removeItem('dados_tabelas_v1');
    try {
      const { container } = render(<App />);
      fireEvent.click(screen.getByText('Dados'));
      fireEvent.change(screen.getByLabelText('Número de colunas'), { target: { value: '1' } });
      fireEvent.click(screen.getByRole('button', { name: /Criar tabela/i }));
      const titulo = container.querySelector('thead input[type="text"]') as HTMLInputElement;
      fireEvent.change(titulo, { target: { value: 'FACILITADA' } });

      const busca = screen.getByPlaceholderText(/Pesquisar nas tabelas/i) as HTMLInputElement;
      fireEvent.change(busca, { target: { value: 'FACILITADA' } });
      expect(busca.value).toBe('FACILITADA');
      expect(container.querySelector('[data-grifo="1"]')).toBeTruthy();

      // 59s: ainda lá; 1s a mais: limpou o campo e o grifo
      act(() => { vi.advanceTimersByTime(59_000); });
      expect((screen.getByPlaceholderText(/Pesquisar nas tabelas/i) as HTMLInputElement).value).toBe('FACILITADA');
      act(() => { vi.advanceTimersByTime(1_000); });
      expect((screen.getByPlaceholderText(/Pesquisar nas tabelas/i) as HTMLInputElement).value).toBe('');
      expect(container.querySelector('[data-grifo="1"]')).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });

  it('aba Dados: barra de pesquisa gruda no topo (dá para ver digitando)', () => {
    localStorage.removeItem('dados_tabelas_v1');
    try {
      render(<App />);
      fireEvent.click(screen.getByText('Dados'));
      // o campo continua visível mesmo com a página rolada no termo:
      // a fileira da pesquisa é sticky logo abaixo do header
      const barra = screen.getByPlaceholderText(/Pesquisar nas tabelas/i).closest('div.sticky');
      expect(barra).toBeTruthy();
      expect(barra?.className).toContain('top-20');
      expect(barra?.className).toContain('z-40');
    } finally {
      localStorage.removeItem('dados_tabelas_v1');
    }
  });

  it('orçamentos: o BUSCAR do atalho limpa sozinho após 1 min sem digitar', () => {
    vi.useFakeTimers();
    localStorage.removeItem('dados_tabelas_v1');
    try {
      render(<App />);
      fireEvent.click(screen.getByRole('button', { name: 'Buscar termo nos Dados' }));
      const campo = screen.getByLabelText('Buscar nas tabelas') as HTMLInputElement;
      fireEvent.change(campo, { target: { value: 'freio' } });
      // digitou no atalho: pulou para Dados com o termo
      expect((screen.getByPlaceholderText(/Pesquisar nas tabelas/i) as HTMLInputElement).value).toBe('freio');

      act(() => { vi.advanceTimersByTime(59_000); });
      expect((screen.getByPlaceholderText(/Pesquisar nas tabelas/i) as HTMLInputElement).value).toBe('freio');
      act(() => { vi.advanceTimersByTime(1_000); });
      expect((screen.getByPlaceholderText(/Pesquisar nas tabelas/i) as HTMLInputElement).value).toBe('');

      // o campo do atalho esvaziou junto (reabre a lupa para conferir)
      fireEvent.click(screen.getByText('Orçamentos'));
      fireEvent.click(screen.getByRole('button', { name: 'Buscar termo nos Dados' }));
      expect((screen.getByLabelText('Buscar nas tabelas') as HTMLInputElement).value).toBe('');
    } finally {
      vi.useRealTimers();
    }
  });

  it('aba Dados: ordenar a tabela por uma coluna (A–Z / Z–A)', () => {
    localStorage.removeItem('dados_tabelas_v1');
    const { container } = render(<App />);
    fireEvent.click(screen.getByText('Dados'));

    fireEvent.change(screen.getByLabelText('Número de colunas'), { target: { value: '2' } });
    fireEvent.click(screen.getByRole('button', { name: /Criar tabela/i }));
    fireEvent.click(screen.getByRole('button', { name: /Adicionar linha/i }));
    fireEvent.click(screen.getByRole('button', { name: /Adicionar linha/i }));

    const celulas = () => container.querySelectorAll<HTMLInputElement>('tbody input[type="text"]');
    fireEvent.change(celulas()[0], { target: { value: 'ZEBRA' } });
    fireEvent.change(celulas()[2], { target: { value: 'ARROZ' } });

    fireEvent.click(screen.getByRole('button', { name: 'Ordenar tabela' }));
    expect(screen.getByText('Ordenar por coluna')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Ordenar Coluna 1 crescente' }));
    expect(celulas()[0].value).toBe('ARROZ');
    expect(celulas()[2].value).toBe('ZEBRA');

    fireEvent.click(screen.getByRole('button', { name: 'Ordenar tabela' }));
    fireEvent.click(screen.getByRole('button', { name: 'Ordenar Coluna 1 decrescente' }));
    expect(celulas()[0].value).toBe('ZEBRA');
  });

  it('valores: colar formata (milhar/centavos) e a vassoura limpa', () => {
    render(<App />);
    // v0.232: sem documento só existe a Revisão aprovada (Peças fica no
    // RESUMO LÍQUIDO; colar nele é testado em resumo_bruto.test.tsx).
    expect(screen.getAllByPlaceholderText('0,00')).toHaveLength(1);
    const campos = [screen.getByLabelText('Revisão aprovada (R$)')];

    fireEvent.paste(campos[0], { clipboardData: { getData: () => '1000' } });
    expect((campos[0] as HTMLInputElement).value).toBe('1.000,00');

    fireEvent.click(screen.getByRole('button', { name: 'Limpar Revisão aprovada' }));
    expect((campos[0] as HTMLInputElement).value).toBe('');
  });

  it('histórico: ao abrir, o documento usa a data/hora do registro (não a atual)', () => {
    localStorage.setItem(
      'orcamentos_historico_v1',
      JSON.stringify([registro('9', 'ABC1D23', '01/08/2026 09:00:00')]),
    );
    render(<App />);
    fireEvent.click(screen.getAllByRole('button', { name: 'Histórico' })[0]);
    fireEvent.click(screen.getByRole('button', { name: 'Abrir orçamento' }));

    expect(screen.getByText('01/08/2026 09:00:00')).toBeTruthy();
    const salvo = JSON.parse(localStorage.getItem('orcamentos_historico_v1') ?? '[]');
    expect(salvo[0].criadoEm).toBe('01/08/2026 09:00:00'); // não re-salvou com a data de agora
  });

  it('histórico: abas Todos | Aprovados | Parcial | Não Aprovados', () => {
    const a = { ...registro('1', 'AAA1111', '24/09/2026 12:30:00'), aprovacao: 'aprovado' };
    const b = { ...registro('2', 'BBB2222', '24/09/2026 12:31:00'), aprovacao: 'aprovado', naoRealizados: [1] };
    const c = { ...registro('3', 'CCC3333', '24/09/2026 12:32:00'), aprovacao: 'naoAprovado', naoRealizados: [1, 2] };
    const d = registro('4', 'DDD4444', '24/09/2026 12:33:00');
    const e = { ...registro('5', 'EEE5555', '24/09/2026 12:34:00'), aprovacao: 'parcial', naoRealizados: [1] };
    localStorage.setItem('orcamentos_historico_v1', JSON.stringify([a, b, c, d, e]));
    render(<HistoryModal aberto onFechar={() => {}} onAbrir={() => {}} />);

    expect(screen.getByRole('button', { name: /^Todos \(5\)$/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /^Aprovados \(1\)$/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /^Parcial \(2\)$/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /Não Aprovados \(1\)/i })).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /^Aprovados \(1\)$/i }));
    expect(screen.getByText('AAA1111')).toBeTruthy();
    expect(screen.queryByText('BBB2222')).toBeNull();

    // V com desmarque e marca P caem em Parcial
    fireEvent.click(screen.getByRole('button', { name: /^Parcial \(2\)$/i }));
    expect(screen.getByText('BBB2222')).toBeTruthy();
    expect(screen.getByText('EEE5555')).toBeTruthy();
    expect(screen.queryByText('CCC3333')).toBeNull();
    expect(screen.queryByText('AAA1111')).toBeNull();
    expect(screen.queryByText('DDD4444')).toBeNull();

    // X continua em Não Aprovados (gancho de cobrança)
    fireEvent.click(screen.getByRole('button', { name: /Não Aprovados \(1\)/i }));
    expect(screen.getByText('CCC3333')).toBeTruthy();
    expect(screen.queryByText('BBB2222')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: /^Todos \(5\)$/i }));
    expect(screen.getByText('DDD4444')).toBeTruthy();

    // janelinha "Ver itens" do registro com desmarcados
    fireEvent.click(screen.getAllByRole('button', { name: /Ver itens do orçamento/i })[1]);
    expect(screen.getByText('ITENS DO ORÇAMENTO')).toBeTruthy();
    expect(screen.getAllByText('01 TESTE').length).toBeGreaterThan(1);
    expect(screen.getByText(/Aprovado pelo cliente/i)).toBeTruthy();
    expect(document.querySelectorAll('[data-situacao="naoAprovado"]')).toHaveLength(1);
    expect(document.querySelectorAll('[data-situacao="aprovado"]')).toHaveLength(0);
    fireEvent.click(screen.getAllByRole('button', { name: 'Fechar' }).at(-1)!);
    expect(screen.queryByText('ITENS DO ORÇAMENTO')).toBeNull();

    // registro comum (sem seleção salva): lista simples, sem aprovado/não aprovado
    fireEvent.click(screen.getAllByRole('button', { name: /Ver itens do orçamento/i })[0]);
    expect(screen.getByText('ITENS DO ORÇAMENTO')).toBeTruthy();
    expect(screen.queryByText(/Aprovado pelo cliente/i)).toBeNull();
    expect(document.querySelectorAll('[data-situacao="neutro"]')).toHaveLength(1);
    expect(document.querySelectorAll('[data-situacao="aprovado"], [data-situacao="naoAprovado"]')).toHaveLength(0);
    fireEvent.click(screen.getAllByRole('button', { name: 'Fechar' }).at(-1)!);

    // contagens das abas acompanham a pesquisa
    fireEvent.click(screen.getByRole('button', { name: /Pesquisar/i }));
    fireEvent.change(screen.getByPlaceholderText(/Pesquisar por data, placa/i), { target: { value: 'xyz' } });
    expect(screen.getByRole('button', { name: /Todos \(0\)/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /Não Aprovados \(0\)/i })).toBeTruthy();

    fireEvent.change(screen.getByPlaceholderText(/Pesquisar por data, placa/i), { target: { value: 'aaa' } });
    expect(screen.getByRole('button', { name: /Todos \(1\)/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /^Aprovados \(1\)$/i })).toBeTruthy();
  });

  it('histórico: Pesquisar acha por item (ex.: "freio") e grifa', () => {
    const comFreio = { ...registro('1', 'ABC1D23', '24/09/2026 12:30:00'), descReparo: '01 PASTILHAS DE FREIO' };
    localStorage.setItem('orcamentos_historico_v1', JSON.stringify([comFreio]));
    render(<HistoryModal aberto onFechar={() => {}} onAbrir={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: /Pesquisar/i }));
    fireEvent.change(screen.getByPlaceholderText(/Pesquisar por data, placa/i), {
      target: { value: 'freio' },
    });
    expect(screen.getByText(/1 de 1/)).toBeTruthy();
    expect(document.querySelector('mark')?.textContent?.toLowerCase()).toBe('freio');
  });

  it('histórico: Pesquisar filtra por placa (e some com quem não bate)', () => {
    localStorage.setItem(
      'orcamentos_historico_v1',
      JSON.stringify([
        registro('1', 'ABC1D23', '24/09/2026 12:30:00'),
        registro('2', 'XYZ9A87', '01/08/2026 09:00:00'),
      ]),
    );
    render(<HistoryModal aberto onFechar={() => {}} onAbrir={() => {}} />);

    expect(screen.getByText('ABC1D23')).toBeTruthy();
    expect(screen.getByText('XYZ9A87')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /Pesquisar/i }));
    fireEvent.change(screen.getByPlaceholderText(/Pesquisar por data, placa/i), {
      target: { value: 'abc-1d23' },
    });
    expect(screen.getByText('ABC1D23')).toBeTruthy();
    expect(screen.queryByText('XYZ9A87')).toBeNull();

    // Busca por data também
    fireEvent.change(screen.getByPlaceholderText(/Pesquisar por data, placa/i), {
      target: { value: '01/08' },
    });
    expect(screen.getByText('XYZ9A87')).toBeTruthy();
    expect(screen.queryByText('ABC1D23')).toBeNull();
  });

  it('histórico: excluir orçamento pede confirmação (Todos e Não Aprovados)', () => {
    const comDesmarcados = { ...registro('1', 'ABC1D23', '24/09/2026 12:30:00'), naoRealizados: [1] };
    localStorage.setItem(
      'orcamentos_historico_v1',
      JSON.stringify([comDesmarcados, registro('2', 'XYZ9A87', '01/08/2026 09:00:00')]),
    );
    const confirmar = vi.spyOn(window, 'confirm');
    try {
      render(<HistoryModal aberto onFechar={() => {}} onAbrir={() => {}} />);

      // negou: nada sai
      confirmar.mockReturnValue(false);
      fireEvent.click(screen.getAllByRole('button', { name: 'Excluir orçamento' })[0]);
      expect(screen.getByText('ABC1D23')).toBeTruthy();
      expect(screen.getByText('XYZ9A87')).toBeTruthy();

      // confirmou: sai da aba Todos…
      confirmar.mockReturnValue(true);
      fireEvent.click(screen.getAllByRole('button', { name: 'Excluir orçamento' })[0]);
      expect(screen.queryByText('ABC1D23')).toBeNull();
      expect(screen.getByText('XYZ9A87')).toBeTruthy();

      // …e some na aba Não Aprovados quando é de lá
      localStorage.setItem('orcamentos_historico_v1', JSON.stringify([comDesmarcados]));
      cleanup();
      render(<HistoryModal aberto onFechar={() => {}} onAbrir={() => {}} />);
      fireEvent.click(screen.getByRole('button', { name: /Não Aprovados \(1\)/i }));
      fireEvent.click(screen.getByRole('button', { name: 'Excluir orçamento' }));
      expect(screen.queryByText('ABC1D23')).toBeNull();
    } finally {
      confirmar.mockRestore();
    }
  });

  it('cor do cliente: marca verde/vermelho no histórico e filtra por cor', () => {
    localStorage.setItem(
      'orcamentos_historico_v1',
      JSON.stringify([
        registro('1', 'ABC1D23', '24/09/2026 12:30:00'),
        registro('2', 'XYZ9A87', '01/08/2026 09:00:00'),
      ]),
    );
    render(<HistoryModal aberto onFechar={() => {}} onAbrir={() => {}} />);

    // marca o 1º de verde (quer fazer) e o 2º de vermelho (só pesquisou)
    fireEvent.click(screen.getAllByRole('button', { name: 'Marcar de verde (quer fazer em breve)' })[0]);
    fireEvent.click(screen.getAllByRole('button', { name: 'Marcar de vermelho (só pesquisou)' })[1]);
    const salvos = JSON.parse(localStorage.getItem('orcamentos_historico_v1') ?? '[]');
    expect(salvos.find((r: OrcamentoSalvo) => r.placa === 'ABC1D23').cor).toBe('verde');
    expect(salvos.find((r: OrcamentoSalvo) => r.placa === 'XYZ9A87').cor).toBe('vermelho');

    // filtro verde mostra só o verde
    fireEvent.click(screen.getByRole('button', { name: 'Mostrar só clientes verdes' }));
    expect(screen.getByText('ABC1D23')).toBeTruthy();
    expect(screen.queryByText('XYZ9A87')).toBeNull();

    // filtro vermelho mostra só o vermelho
    fireEvent.click(screen.getByRole('button', { name: 'Mostrar só clientes vermelhos' }));
    expect(screen.queryByText('ABC1D23')).toBeNull();
    expect(screen.getByText('XYZ9A87')).toBeTruthy();

    // busca textual "verde" também filtra pela cor
    fireEvent.click(screen.getByRole('button', { name: 'Mostrar todas as cores' }));
    fireEvent.click(screen.getByRole('button', { name: /Pesquisar/i }));
    fireEvent.change(screen.getByPlaceholderText(/Pesquisar por data, placa/i), { target: { value: 'verde' } });
    expect(screen.getByText('ABC1D23')).toBeTruthy();
    expect(screen.queryByText('XYZ9A87')).toBeNull();

    // clicar de novo na cor limpa a marcação
    fireEvent.change(screen.getByPlaceholderText(/Pesquisar por data, placa/i), { target: { value: '' } });
    fireEvent.click(screen.getAllByRole('button', { name: 'Marcar de verde (quer fazer em breve)' })[0]);
    fireEvent.click(screen.getByRole('button', { name: 'Mostrar só clientes verdes' }));
    expect(screen.getByText('Nenhum cliente verde.')).toBeTruthy();
  });

  it('cor do cliente: tire flyer marca e filtra por cor', () => {
    localStorage.setItem(
      'flyer_historico_v1',
      JSON.stringify([
        { id: 'f1', criadoEm: '24/09/2026 12:30:00', contato: 'JOAO', medida: '265/60R18', inputText: 'a\nb', numMarcas: 1 },
        { id: 'f2', criadoEm: '01/08/2026 09:00:00', contato: 'MARIA', medida: '205/55R16', inputText: 'c\nd', numMarcas: 1 },
      ]),
    );
    render(<App />);
    fireEvent.click(screen.getByText('Tire Flyer'));
    fireEvent.click(screen.getByRole('button', { name: 'Histórico do Tire Flyer' }));

    expect(screen.getByText('JOAO')).toBeTruthy();
    expect(screen.getByText('MARIA')).toBeTruthy();

    // marca o 2º (MARIA) de vermelho e filtra: só ela aparece
    fireEvent.click(screen.getAllByRole('button', { name: 'Marcar de vermelho (só pesquisou)' })[1]);
    fireEvent.click(screen.getByRole('button', { name: 'Mostrar só clientes vermelhos' }));
    expect(screen.queryByText('JOAO')).toBeNull();
    expect(screen.getByText('MARIA')).toBeTruthy();

    // nenhum verde marcado
    fireEvent.click(screen.getByRole('button', { name: 'Mostrar só clientes verdes' }));
    expect(screen.getByText('Nenhum cliente verde.')).toBeTruthy();
  });

  it('tire flyer: ver detalhes mostra marcas e preços sem reabrir', () => {
    localStorage.setItem(
      'flyer_historico_v1',
      JSON.stringify([
        { id: 'f1', criadoEm: '24/09/2026 12:30:00', contato: 'JOAO', medida: '265/60R18', inputText: '265/60R18\tMARCA\tÀ PRAZO\n1\tFirestone\tR$ 1.000,00', numMarcas: 1 },
      ]),
    );
    render(<App />);
    fireEvent.click(screen.getByText('Tire Flyer'));
    fireEvent.click(screen.getByRole('button', { name: 'Histórico do Tire Flyer' }));
    fireEvent.click(screen.getByRole('button', { name: 'Ver detalhes do flyer' }));

    const janela = document.querySelector('[data-janela-flyer="1"]') as HTMLElement;
    expect(janela).toBeTruthy();
    expect(janela.querySelector('h3')?.className).toContain('text-xl');
    expect(janela.textContent).toContain('Firestone');
    expect(janela.textContent).toContain('1.000,00');
    fireEvent.click(screen.getAllByRole('button', { name: 'Fechar' }).at(-1)!);
    expect(document.querySelector('[data-janela-flyer="1"]')).toBeNull();
  });

  it('cadeado: Sair bloqueia, senha errada não entra, certa desbloqueia', () => {
    localStorage.removeItem('app_bloqueio_senha_v1');
    try {
      render(<App />);
      // sem senha: o primeiro bloqueio vira o cadastro
      fireEvent.click(screen.getByRole('button', { name: 'Sair' }));
      expect(screen.getByRole('heading', { name: 'Criar senha' })).toBeTruthy();
      fireEvent.change(screen.getByLabelText('Nova senha'), { target: { value: '1234' } });
      fireEvent.change(screen.getByLabelText('Confirmar senha'), { target: { value: '1234' } });
      fireEvent.click(screen.getByRole('button', { name: 'Criar senha' }));
      expect(screen.queryByText('Tela bloqueada')).toBeNull();

      // com senha: Sair pede a senha
      fireEvent.click(screen.getByRole('button', { name: 'Sair' }));
      expect(screen.getByText('Tela bloqueada')).toBeTruthy();
      fireEvent.change(screen.getByLabelText('Senha'), { target: { value: 'errada' } });
      fireEvent.click(screen.getByRole('button', { name: 'Desbloquear' }));
      expect(screen.getByText('Senha incorreta.')).toBeTruthy();
      expect(screen.getByText('Tela bloqueada')).toBeTruthy();
      fireEvent.change(screen.getByLabelText('Senha'), { target: { value: '1234' } });
      fireEvent.click(screen.getByRole('button', { name: 'Desbloquear' }));
      expect(screen.queryByText('Tela bloqueada')).toBeNull();
    } finally {
      localStorage.removeItem('app_bloqueio_senha_v1');
    }
  });

  it('cadeado: troca a senha nas Configurações', () => {
    localStorage.setItem('app_bloqueio_senha_v1', '1234');
    try {
      render(<App />);
      fireEvent.click(screen.getByRole('button', { name: 'Configurações' }));
      fireEvent.click(screen.getByRole('button', { name: 'Mostrar bloqueio' }));
      fireEvent.change(screen.getByLabelText('Senha atual'), { target: { value: 'errada' } });
      fireEvent.change(screen.getByLabelText('Nova senha'), { target: { value: '5678' } });
      fireEvent.change(screen.getByLabelText('Confirmar nova senha'), { target: { value: '5678' } });
      fireEvent.click(screen.getByRole('button', { name: 'Trocar senha' }));
      expect(screen.getByText('A senha atual não confere.')).toBeTruthy();

      fireEvent.change(screen.getByLabelText('Senha atual'), { target: { value: '1234' } });
      fireEvent.click(screen.getByRole('button', { name: 'Trocar senha' }));
      expect(screen.getByText('Senha trocada.')).toBeTruthy();
      expect(localStorage.getItem('app_bloqueio_senha_v1')).toBe('5678');
    } finally {
      localStorage.removeItem('app_bloqueio_senha_v1');
    }
  });

  it('orçamento do sistema: card 3 renderiza com PDF/OCR e usar-como-dados', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: 'ORÇAMENTO DO SISTEMA' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Novo arquivo' })).toBeTruthy();
    // sem texto extraído, usar desabilitado; sem botões manuais de extrair
    expect((screen.getByRole('button', { name: 'Usar no orçamento manual' }) as HTMLButtonElement).disabled).toBe(true);
    expect(screen.queryByRole('button', { name: 'Extrair texto do PDF' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Ler prints (OCR)' })).toBeNull();
  });

  it('card 3: borracha apaga extração, nº e data', () => {
    render(<App />);
    const numInput = screen.getByPlaceholderText('Ex.: 4471') as HTMLInputElement;
    const dataInput = screen.getByPlaceholderText('Ex.: 24/09/2026') as HTMLInputElement;
    fireEvent.change(numInput, { target: { value: '20234' } });
    fireEvent.change(dataInput, { target: { value: '05/10/2026' } });
    fireEvent.change(screen.getByPlaceholderText('Ex.: ABC1D23'), { target: { value: 'ABC1D23' } });
    fireEvent.change(screen.getByPlaceholderText('Ex.: 51 99999-9999'), { target: { value: '51999999999' } });
    fireEvent.change(screen.getByPlaceholderText('Ex.: JOÃO DA SILVA'), { target: { value: 'JOAO' } });
    fireEvent.change(screen.getByLabelText('Descrição extraída para revisão'), { target: { value: '01 X' } });
    fireEvent.change(screen.getByLabelText('Dados extraídos para revisão'), { target: { value: '1 Peça X 1 10,00' } });
    fireEvent.click(screen.getByRole('button', { name: 'Limpar extração' }));
    expect(numInput.value).toBe('');
    expect(dataInput.value).toBe('');
    expect((screen.getByPlaceholderText('Ex.: ABC1D23') as HTMLInputElement).value).toBe('');
    expect((screen.getByPlaceholderText('Ex.: 51 99999-9999') as HTMLInputElement).value).toBe('');
    expect((screen.getByPlaceholderText('Ex.: JOÃO DA SILVA') as HTMLInputElement).value).toBe('');
    expect((screen.getByLabelText('Descrição extraída para revisão') as HTMLInputElement).value).toBe('');
    expect((screen.getByLabelText('Dados extraídos para revisão') as HTMLInputElement).value).toBe('');
    // revisão, ajustes e lista também zeram (Peças fica no RESUMO, sem documento não aparece)
    expect(screen.getAllByPlaceholderText('0,00').map((i) => (i as HTMLInputElement).value)).toEqual(['']);
    expect((screen.getByPlaceholderText('Ex: 1 50,00') as HTMLInputElement).value).toBe('');
    expect((screen.getByLabelText('Itens do adicional') as HTMLTextAreaElement).value).toBe('');
  });

  // v0.241: o RESUMO LÍQUIDO subiu para o centro (CLAUDE → RESUMO → SISTEMA); a direita é botões+prévia+ajuste.
  it('ordem das colunas: CLAUDE (com telefone e parcelas), resumo, sistema, botões+prévia, ajuste', () => {
    render(<App />);
    colarEProcessar(); // mostra o RESUMO
    const hClaude = screen.getByText('CLAUDE');
    const hSistema = screen.getByRole('heading', { name: 'ORÇAMENTO DO SISTEMA' });
    const botoes = screen.getByRole('button', { name: 'Imprimir / PDF' });
    const doc = document.querySelector('#printable-quote') as HTMLElement;
    const hAjuste = screen.getByText(/AJUSTE \(ID/);
    const hResumo = screen.getByText('RESUMO LÍQUIDO');
    const ordem = [hClaude, hResumo, hSistema, botoes, doc, hAjuste];
    for (let i = 0; i + 1 < ordem.length; i++) {
      expect(ordem[i].compareDocumentPosition(ordem[i + 1]) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    }
    // sem card próprio de WhatsApp: o campo mora dentro do CLAUDE
    expect(screen.queryByRole('heading', { name: 'WHATSAPP DO CLIENTE' })).toBeNull();
    const fone = screen.getByLabelText('Telefone do cliente (WhatsApp)') as HTMLElement;
    const cardClaude = fone.closest('[data-neon-box]');
    expect(cardClaude?.querySelector('h3')?.textContent).toBe('CLAUDE');
    // botões + prévia moram na coluna da direita (pilha de 448px)
    const rs = document.querySelector('#result-section') as HTMLElement;
    let no = rs.parentElement;
    let naColunaDireita = false;
    while (no) {
      if (no.className.includes('xl:w-[404px]')) { naColunaDireita = true; break; }
      no = no.parentElement;
    }
    expect(naColunaDireita).toBe(true);
  });

  it('borracha do CLAUDE: limpa revisão, peças e ajuste (resto fica)', () => {
    render(<App />);
    fireEvent.change(screen.getByPlaceholderText('Ex.: ABC1D23'), { target: { value: 'ABC1D23' } });
    fireEvent.change(screen.getByPlaceholderText('Ex.: 51 99999-9999'), { target: { value: '51999999999' } });
    fireEvent.change(screen.getByPlaceholderText('Ex.: JOÃO DA SILVA'), { target: { value: 'JOAO' } });
    fireEvent.change(screen.getByPlaceholderText('Ex: 1 50,00'), { target: { value: '1 50,00' } });
    // revisão digitada no CLAUDE + lista colada: a borracha do CLAUDE zera
    // a revisão (mesmo morando no outro card) e preserva lista e telefone
    fireEvent.change(screen.getByLabelText('Revisão aprovada (R$)'), { target: { value: '1.000,00' } });
    fireEvent.change(screen.getByLabelText('Itens do adicional'), { target: { value: 'Filtro\tR$ 10,00' } });
    fireEvent.click(screen.getByRole('button', { name: 'Limpar revisão, peças e ajuste' }));
    expect(screen.getAllByPlaceholderText('0,00').map((i) => (i as HTMLInputElement).value)).toEqual(['']);
    expect((screen.getByPlaceholderText('Ex: 1 50,00') as HTMLInputElement).value).toBe('');
    expect((screen.getByLabelText('Itens do adicional') as HTMLTextAreaElement).value).toBe('Filtro\tR$ 10,00');
    expect((screen.getByLabelText('Telefone do cliente (WhatsApp)') as HTMLInputElement).value).toBe('51999999999');
    // desconto, parcelas, placa, telefone e nome ficam
    // (v0.240: o campo de desconto mora no RESUMO; o valor segue no rascunho)
    expect(JSON.parse(localStorage.getItem(RASCUNHO_KEY) ?? '{}').desconto).toBe(5);
    expect(screen.getByDisplayValue('6x')).toBeTruthy();
    expect((screen.getByPlaceholderText('Ex.: ABC1D23') as HTMLInputElement).value).toBe('ABC1D23');
    expect((screen.getByPlaceholderText('Ex.: 51 99999-9999') as HTMLInputElement).value).toBe('51999999999');
    expect((screen.getByPlaceholderText('Ex.: JOÃO DA SILVA') as HTMLInputElement).value).toBe('JOAO');
  });

  it('play com campo vazio avisa em vez de sair em silêncio (sem scroll/imagem)', () => {
    render(<App />);
    // lista vazia + sem revisão pendente: alerta e não gera
    expect((screen.getByLabelText('Itens do adicional') as HTMLTextAreaElement).value).toBe('');
    const alerta = vi.spyOn(window, 'alert').mockImplementation(() => {});
    try {
      fireEvent.click(screen.getByRole('button', { name: 'Gerar orçamento' }));
      expect(alerta).toHaveBeenCalledWith(expect.stringContaining('CLAUDE'));
      expect(document.querySelector('#printable-quote')).toBeNull();
    } finally {
      alerta.mockRestore();
    }
  });

  it('play usa o texto em revisão quando os campos estão vazios', () => {
    render(<App />);
    fireEvent.change(screen.getByLabelText('Descrição extraída para revisão'), {
      target: { value: '01 TESTE' },
    });
    fireEvent.change(screen.getByLabelText('Dados extraídos para revisão'), {
      target: { value: '1 Peça X 1 10,00' },
    });
    const alerta = vi.spyOn(window, 'alert').mockImplementation(() => {});
    try {
      fireEvent.click(screen.getByRole('button', { name: 'Gerar orçamento' }));
      expect(alerta).not.toHaveBeenCalled();
      expect(document.querySelector('#printable-quote')).toBeTruthy();
      expect(screen.getByText('TESTE')).toBeTruthy();
      // a revisão convertida preenche a lista (próxima vez vale a lista)
      expect((screen.getByLabelText('Itens do adicional') as HTMLTextAreaElement).value).toBe(
        'TESTE\tR$ 10,00',
      );
    } finally {
      alerta.mockRestore();
    }
  });

  it('relógio: agenda data/hora no cartão e mostra no lugar da contagem', () => {
    localStorage.setItem(
      'orcamentos_historico_v1',
      JSON.stringify([registro('1', 'ABC1D23', '24/09/2026 12:30:00')]),
    );
    render(<HistoryModal aberto onFechar={() => {}} onAbrir={() => {}} />);

    // sem contagem de itens; data do orçamento sem horário
    expect(screen.queryByText(/1 item/)).toBeNull();
    expect(screen.getByText('24/09/2026')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Lembrete' }));
    fireEvent.change(screen.getByLabelText('Data e hora do lembrete'), {
      target: { value: '2026-10-12T09:00' },
    });
    fireEvent.change(screen.getByLabelText('Observação do lembrete'), {
      target: { value: 'LIGAR DE MANHA' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Confirmar lembrete' }));

    const salvos = JSON.parse(localStorage.getItem('orcamentos_historico_v1') ?? '[]');
    expect(salvos[0].lembreteEm).toBe('2026-10-12T09:00');
    expect(salvos[0].observacao).toBe('LIGAR DE MANHA');
    expect(screen.getByText('12/10/2026 09:00')).toBeTruthy();
    expect(screen.getByText('LIGAR DE MANHA')).toBeTruthy();

    // a lupa acha pela observação
    fireEvent.click(screen.getByRole('button', { name: /Pesquisar/i }));
    fireEvent.change(screen.getByPlaceholderText(/Pesquisar por data, placa/i), { target: { value: 'manha' } });
    expect(screen.getByText(/1 de 1/)).toBeTruthy();
    fireEvent.change(screen.getByPlaceholderText(/Pesquisar por data, placa/i), { target: { value: '' } });

    // limpar tira a data mas mantém a observação visível
    fireEvent.click(screen.getByRole('button', { name: 'Lembrete' }));
    fireEvent.click(screen.getByRole('button', { name: 'Limpar lembrete' }));
    expect(JSON.parse(localStorage.getItem('orcamentos_historico_v1') ?? '[]')[0].lembreteEm).toBeNull();
    expect(JSON.parse(localStorage.getItem('orcamentos_historico_v1') ?? '[]')[0].observacao).toBe('LIGAR DE MANHA');
    expect(screen.getByText('LIGAR DE MANHA')).toBeTruthy();
  });

  it('relógio: aviso vencido pisca, clica e abre o histórico no cartão', () => {
    localStorage.setItem(
      'orcamentos_historico_v1',
      JSON.stringify([{ ...registro('1', 'ABC1D23', '24/09/2026 12:30:00'), lembreteEm: '2020-01-01T09:00', observacao: 'VERMELHO' }]),
    );
    render(<App />);
    // uma caixinha por vencido (sem área clicável dupla)
    expect(screen.getAllByRole('button', { name: 'Ir para orçamento ABC1D23' })).toHaveLength(1);

    fireEvent.click(screen.getByRole('button', { name: 'Ir para orçamento ABC1D23' }));
    // abriu o histórico com o cartão destacado (não gera na tela)
    expect(screen.getByText('HISTÓRICO')).toBeTruthy();
    expect(document.querySelector('[data-destaque="1"]')?.textContent).toContain('ABC1D23');
    expect(document.querySelector('#printable-quote')).toBeNull();
    // ...e concluiu o lembrete (não pisca mais), mas a observação continua
    expect(screen.queryByRole('button', { name: 'Ir para orçamento ABC1D23' })).toBeNull();
    expect(JSON.parse(localStorage.getItem('orcamentos_historico_v1') ?? '[]')[0].lembreteEm).toBeNull();
    expect(screen.getByText('VERMELHO')).toBeTruthy();
  });

  it('relógio: X dispensa o aviso do flyer sem apagar o lembrete', () => {    localStorage.setItem(
      'flyer_historico_v1',
      JSON.stringify([
        { id: 'f1', criadoEm: '24/09/2026 12:30:00', contato: 'MARIA', medida: '205/55R16', inputText: 'a\nb', numMarcas: 1, lembreteEm: '2020-01-01T09:00' },
      ]),
    );
    render(<App />);
    fireEvent.click(screen.getByText('Tire Flyer'));
    expect(screen.getAllByRole('button', { name: 'Ir para orçamento MARIA' })).toHaveLength(1);

    fireEvent.click(screen.getByRole('button', { name: 'Dispensar lembrete MARIA' }));
    expect(screen.queryByRole('button', { name: 'Ir para orçamento MARIA' })).toBeNull();
    // dispensar esconde; o lembrete continua salvo
    expect(JSON.parse(localStorage.getItem('flyer_historico_v1') ?? '[]')[0].lembreteEm).toBe('2020-01-01T09:00');
  });

  it('relógio: aviso do flyer abre o histórico na aba Tire Flyer', () => {
    localStorage.removeItem('orcamentos_historico_v1');
    localStorage.removeItem('flyer_historico_v1');
    localStorage.setItem(
      'flyer_historico_v1',
      JSON.stringify([
        { id: 'f1', criadoEm: '24/09/2026 12:30:00', contato: 'MARIA', medida: '205/55R16', inputText: 'a\nb', numMarcas: 1, lembreteEm: '2020-01-01T09:00' },
      ]),
    );
    try {
      render(<App />);
      fireEvent.click(screen.getByRole('button', { name: 'Ir para orçamento MARIA' }));
      // trocou para a aba e abriu o histórico com o cartão destacado
      expect(screen.getByText('HISTÓRICO — TIRE FLYER')).toBeTruthy();
      expect(document.querySelector('[data-destaque="1"]')?.textContent).toContain('MARIA');
      expect(screen.queryByRole('button', { name: 'Ir para orçamento MARIA' })).toBeNull();
    } finally {
      localStorage.removeItem('flyer_historico_v1');
    }
  });

  it('sino: cria lembrete rápido e lista junto dos históricos', () => {
    localStorage.removeItem('lembretes_rapidos_v1');
    localStorage.removeItem('flyer_historico_v1');
    localStorage.setItem(
      'orcamentos_historico_v1',
      JSON.stringify([{ ...registro('1', 'ABC1D23', '24/09/2026 12:30:00'), lembreteEm: '2999-01-01T09:00' }]),
    );
    try {
      render(<App />);
      fireEvent.click(screen.getByRole('button', { name: 'Lembretes' }));
      fireEvent.change(screen.getByLabelText('Texto do lembrete'), { target: { value: 'Ligar cliente' } });
      fireEvent.change(screen.getByLabelText('Data e hora do lembrete rápido'), {
        target: { value: '2999-02-01T10:00' },
      });
      fireEvent.click(screen.getByRole('button', { name: 'Salvar lembrete' }));

      const rapidos = JSON.parse(localStorage.getItem('lembretes_rapidos_v1') ?? '[]');
      expect(rapidos).toHaveLength(1);
      expect(rapidos[0].texto).toBe('Ligar cliente');
      // lista o rápido + o do histórico
      expect(screen.getByText('Ligar cliente')).toBeTruthy();
      expect(screen.getByText('ABC1D23')).toBeTruthy();

      // excluir o rápido tira da lista
      fireEvent.click(screen.getByRole('button', { name: 'Excluir lembrete Ligar cliente' }));
      expect(JSON.parse(localStorage.getItem('lembretes_rapidos_v1') ?? '[]')).toHaveLength(0);
      expect(screen.queryByText('Ligar cliente')).toBeNull();
    } finally {
      localStorage.removeItem('lembretes_rapidos_v1');
      localStorage.removeItem('orcamentos_historico_v1');
    }
  });

  it('sino: reprograma um lembrete pela lista (ícone relógio)', () => {
    localStorage.removeItem('orcamentos_historico_v1');
    localStorage.removeItem('flyer_historico_v1');
    localStorage.setItem(
      'lembretes_rapidos_v1',
      JSON.stringify([{ id: 'q1', texto: 'Pagar pneus', quando: '2999-01-01T09:00', criadoEm: 'x' }]),
    );
    try {
      render(<App />);
      fireEvent.click(screen.getByRole('button', { name: 'Lembretes' }));
      fireEvent.click(screen.getByRole('button', { name: 'Reprogramar lembrete Pagar pneus' }));
      fireEvent.change(screen.getByLabelText('Nova data e hora do lembrete'), {
        target: { value: '2999-03-15T14:30' },
      });
      fireEvent.click(screen.getByRole('button', { name: 'Confirmar reprogramação' }));

      expect(JSON.parse(localStorage.getItem('lembretes_rapidos_v1') ?? '[]')[0].quando).toBe(
        '2999-03-15T14:30',
      );
      // o editor fecha e a lista mostra a data nova
      expect(screen.queryByLabelText('Nova data e hora do lembrete')).toBeNull();
      expect(screen.getByText('15/03/2999 14:30')).toBeTruthy();
    } finally {
      localStorage.removeItem('lembretes_rapidos_v1');
    }
  });

  it('sino: edita o texto do lembrete direto no lugar (Enter e botão verde)', () => {
    localStorage.removeItem('lembretes_rapidos_v1');
    localStorage.removeItem('orcamentos_historico_v1');
    localStorage.removeItem('flyer_historico_v1');
    localStorage.setItem(
      'lembretes_rapidos_v1',
      JSON.stringify([{ id: 'q1', texto: 'Pagar pneus', quando: '2999-01-01T09:00', criadoEm: 'x' }]),
    );
    try {
      render(<App />);
      fireEvent.click(screen.getByRole('button', { name: 'Lembretes' }));
      // clique no texto vira campo editável no mesmo lugar, já preenchido
      fireEvent.click(screen.getByText('Pagar pneus'));
      const campo = screen.getByLabelText('Editar texto do lembrete') as HTMLInputElement;
      expect(campo.value).toBe('Pagar pneus');
      // Enter salva
      fireEvent.change(campo, { target: { value: 'Pagar pneus hoje' } });
      fireEvent.keyDown(campo, { key: 'Enter' });
      expect(JSON.parse(localStorage.getItem('lembretes_rapidos_v1') ?? '[]')[0].texto).toBe(
        'Pagar pneus hoje',
      );
      expect(screen.getByText('Pagar pneus hoje')).toBeTruthy();
      expect(screen.queryByLabelText('Editar texto do lembrete')).toBeNull();

      // lápis abre de novo; o botão verde confirma (sem reabrir o editor)
      fireEvent.click(screen.getByRole('button', { name: 'Editar texto do lembrete Pagar pneus hoje' }));
      const campo2 = screen.getByLabelText('Editar texto do lembrete') as HTMLInputElement;
      fireEvent.change(campo2, { target: { value: 'Pagar pneus amanhã' } });
      fireEvent.click(screen.getByRole('button', { name: 'Confirmar edição' }));
      expect(JSON.parse(localStorage.getItem('lembretes_rapidos_v1') ?? '[]')[0].texto).toBe(
        'Pagar pneus amanhã',
      );
      expect(screen.queryByLabelText('Editar texto do lembrete')).toBeNull();
    } finally {
      localStorage.removeItem('lembretes_rapidos_v1');
    }
  });

  it('sino: Esc cancela a edição sem alterar (sino continua aberto)', () => {
    localStorage.removeItem('lembretes_rapidos_v1');
    localStorage.removeItem('orcamentos_historico_v1');
    localStorage.removeItem('flyer_historico_v1');
    localStorage.setItem(
      'lembretes_rapidos_v1',
      JSON.stringify([{ id: 'q1', texto: 'Pagar pneus', quando: '2999-01-01T09:00', criadoEm: 'x' }]),
    );
    try {
      render(<App />);
      fireEvent.click(screen.getByRole('button', { name: 'Lembretes' }));
      fireEvent.click(screen.getByText('Pagar pneus'));
      const campo = screen.getByLabelText('Editar texto do lembrete') as HTMLInputElement;
      fireEvent.change(campo, { target: { value: 'RASCUNHO PERDIDO' } });
      fireEvent.keyDown(campo, { key: 'Escape' });
      expect(JSON.parse(localStorage.getItem('lembretes_rapidos_v1') ?? '[]')[0].texto).toBe(
        'Pagar pneus',
      );
      expect(screen.queryByLabelText('Editar texto do lembrete')).toBeNull();
      expect(screen.getByText('Todos os lembretes (1)')).toBeTruthy();
    } finally {
      localStorage.removeItem('lembretes_rapidos_v1');
    }
  });

  it('sino: sair do campo com alteração salva; sem alteração cancela', () => {
    localStorage.removeItem('lembretes_rapidos_v1');
    localStorage.removeItem('orcamentos_historico_v1');
    localStorage.removeItem('flyer_historico_v1');
    localStorage.setItem(
      'lembretes_rapidos_v1',
      JSON.stringify([{ id: 'q1', texto: 'Pagar pneus', quando: '2999-01-01T09:00', criadoEm: 'x' }]),
    );
    try {
      render(<App />);
      fireEvent.click(screen.getByRole('button', { name: 'Lembretes' }));
      // com alteração: o blur salva
      fireEvent.click(screen.getByText('Pagar pneus'));
      const campo = screen.getByLabelText('Editar texto do lembrete') as HTMLInputElement;
      fireEvent.change(campo, { target: { value: 'Pagar pneus hoje' } });
      fireEvent.blur(campo);
      expect(JSON.parse(localStorage.getItem('lembretes_rapidos_v1') ?? '[]')[0].texto).toBe(
        'Pagar pneus hoje',
      );
      expect(screen.queryByLabelText('Editar texto do lembrete')).toBeNull();
      // sem alteração: o blur só fecha
      fireEvent.click(screen.getByText('Pagar pneus hoje'));
      fireEvent.blur(screen.getByLabelText('Editar texto do lembrete'));
      expect(JSON.parse(localStorage.getItem('lembretes_rapidos_v1') ?? '[]')[0].texto).toBe(
        'Pagar pneus hoje',
      );
      expect(screen.queryByLabelText('Editar texto do lembrete')).toBeNull();
    } finally {
      localStorage.removeItem('lembretes_rapidos_v1');
    }
  });

  it('sino: edição direta vale para lembrete de orçamento (observação)', () => {
    localStorage.removeItem('lembretes_rapidos_v1');
    localStorage.removeItem('flyer_historico_v1');
    localStorage.setItem(
      'orcamentos_historico_v1',
      JSON.stringify([
        { ...registro('1', 'ABC1D23', '24/09/2026 12:30:00'), lembreteEm: '2999-01-01T09:00', observacao: 'ligar antes' },
      ]),
    );
    try {
      render(<App />);
      fireEvent.click(screen.getByRole('button', { name: 'Lembretes' }));
      fireEvent.click(screen.getByText('ABC1D23'));
      const campo = screen.getByLabelText('Editar texto do lembrete') as HTMLInputElement;
      expect(campo.value).toBe('ligar antes');
      fireEvent.change(campo, { target: { value: 'ligar antes das 10h' } });
      fireEvent.keyDown(campo, { key: 'Enter' });
      expect(
        (JSON.parse(localStorage.getItem('orcamentos_historico_v1') ?? '[]') as { observacao: string }[])[0]
          .observacao,
      ).toBe('ligar antes das 10h');
    } finally {
      localStorage.removeItem('orcamentos_historico_v1');
    }
  });

  it('sino: fechar limpa o que estava escrevendo', () => {
    localStorage.removeItem('lembretes_rapidos_v1');
    try {
      render(<App />);
      fireEvent.click(screen.getByRole('button', { name: 'Lembretes' }));
      fireEvent.change(screen.getByLabelText('Texto do lembrete'), { target: { value: 'RASCUNHO' } });
      fireEvent.change(screen.getByLabelText('Data e hora do lembrete rápido'), {
        target: { value: '2999-02-01T10:00' },
      });
      fireEvent.click(screen.getByRole('button', { name: 'Lembretes' }));
      expect(screen.queryByText('Todos os lembretes (0)')).toBeNull();
      fireEvent.click(screen.getByRole('button', { name: 'Lembretes' }));
      expect((screen.getByLabelText('Texto do lembrete') as HTMLInputElement).value).toBe('');
      // a data volta para hoje (só o texto é limpo de verdade)
      const hoje = new Date();
      const esperado = `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, '0')}-${String(hoje.getDate()).padStart(2, '0')}`;
      expect((screen.getByLabelText('Data e hora do lembrete rápido') as HTMLInputElement).value.startsWith(esperado)).toBe(true);
      expect(JSON.parse(localStorage.getItem('lembretes_rapidos_v1') ?? '[]')).toHaveLength(0);
    } finally {
      localStorage.removeItem('lembretes_rapidos_v1');
    }
  });

  it('sino: rápido vencido pisca e o clique abre o sino sem concluir', () => {
    localStorage.removeItem('orcamentos_historico_v1');
    localStorage.removeItem('flyer_historico_v1');
    localStorage.setItem(
      'lembretes_rapidos_v1',
      JSON.stringify([{ id: 'q1', texto: 'Buscar peças', quando: '2020-01-01T09:00', criadoEm: 'x' }]),
    );
    try {
      render(<App />);
      expect(screen.getAllByRole('button', { name: 'Ver lembrete Buscar peças no sino' })).toHaveLength(1);
      fireEvent.click(screen.getByRole('button', { name: 'Ver lembrete Buscar peças no sino' }));
      // abriu o sino no item (destaque), sem apagar: dá para reprogramar/vê-lo
      expect(screen.getByText('Todos os lembretes (1)')).toBeTruthy();
      expect(document.querySelector('[data-sino-id="rapido:q1"]')).toBeTruthy();
      expect(JSON.parse(localStorage.getItem('lembretes_rapidos_v1') ?? '[]')).toHaveLength(1);
    } finally {
      localStorage.removeItem('lembretes_rapidos_v1');
    }
  });

  it('lembretes: 2 vencidos viram 2 caixinhas (cada X dispensa só a sua)', () => {
    localStorage.removeItem('flyer_historico_v1');
    localStorage.removeItem('lembretes_rapidos_v1');
    localStorage.setItem(
      'orcamentos_historico_v1',
      JSON.stringify([
        { ...registro('1', 'AAA1111', '24/09/2026 12:30:00'), lembreteEm: '2020-01-01T09:00' },
        { ...registro('2', 'BBB2222', '24/09/2026 12:30:00'), lembreteEm: '2020-01-02T09:00' },
      ]),
    );
    try {
      render(<App />);
      expect(screen.getByRole('button', { name: 'Ir para orçamento AAA1111' })).toBeTruthy();
      expect(screen.getByRole('button', { name: 'Ir para orçamento BBB2222' })).toBeTruthy();
      expect(document.querySelectorAll('[data-lembrete]')).toHaveLength(2);
      // X de uma não esconde a outra
      fireEvent.click(screen.getByRole('button', { name: 'Dispensar lembrete AAA1111' }));
      expect(screen.queryByRole('button', { name: 'Ir para orçamento AAA1111' })).toBeNull();
      expect(screen.getByRole('button', { name: 'Ir para orçamento BBB2222' })).toBeTruthy();
      // relógio da que sobrou abre o sino com a reprogramação (sem concluir)
      fireEvent.click(screen.getByRole('button', { name: 'Reprogramar lembrete BBB2222' }));
      expect(screen.getByText('Todos os lembretes (2)')).toBeTruthy();
      expect(screen.getByLabelText('Nova data e hora do lembrete')).toBeTruthy();
      expect(JSON.parse(localStorage.getItem('orcamentos_historico_v1') ?? '[]').filter((r: { lembreteEm: string | null }) => r.lembreteEm)).toHaveLength(2);
    } finally {
      localStorage.removeItem('orcamentos_historico_v1');
    }
  });

  it('segundo anexo vence o primeiro no play (sem precisar do Usar)', async () => {
    localStorage.removeItem('orcamentos_historico_v1');
    try {
      const { container } = render(<App />);
      const input = container.querySelector('input[accept=".pdf,.png,.jpg,.jpeg"]') as HTMLInputElement;
      const pdf = (nome: string) => new File(['x'], nome, { type: 'application/pdf' });

      // 1º anexo + Usar + play = PRIMEIRO
      fireEvent.change(input, { target: { files: [pdf('primeiro.pdf')] } });
      await screen.findByDisplayValue('01 PRIMEIRO');
      fireEvent.click(screen.getByRole('button', { name: 'Usar no orçamento manual' }));
      fireEvent.click(screen.getByRole('button', { name: 'Gerar orçamento' }));
      expect(screen.getByText('PRIMEIRO')).toBeTruthy();

      // 2º anexo + play direto (sem Usar) = SEGUNDO
      fireEvent.change(input, { target: { files: [pdf('segundo.pdf')] } });
      await screen.findByDisplayValue('02 SEGUNDO');
      fireEvent.click(screen.getByRole('button', { name: 'Gerar orçamento' }));
      expect(screen.getByText('SEGUNDO')).toBeTruthy();

      const salvos = JSON.parse(localStorage.getItem('orcamentos_historico_v1') ?? '[]');
      expect(salvos).toHaveLength(2);
      expect(salvos[0].descReparo).toContain('SEGUNDO');
    } finally {
      localStorage.removeItem('orcamentos_historico_v1');
    }
  });

  it('aprovado: V marca no documento, relatório mostra Sim e copia', () => {
    localStorage.removeItem('orcamentos_historico_v1');
    const escrever = vi.fn();
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: escrever }, configurable: true });
    try {
      render(<App />);
      fireEvent.change(screen.getByPlaceholderText('Ex.: JOÃO DA SILVA'), { target: { value: 'ELTON' } });
      fireEvent.change(screen.getByPlaceholderText('Ex.: 4471'), { target: { value: '19715' } });
      colarEProcessar();

      // V no documento marca o registro (e fica pressionado)
      fireEvent.click(screen.getByRole('button', { name: 'Marcar como aprovado' }));
      expect(screen.getByRole('button', { name: 'Marcar como aprovado' }).getAttribute('aria-pressed')).toBe('true');
      expect(JSON.parse(localStorage.getItem('orcamentos_historico_v1') ?? '[]')[0].aprovacao).toBe('aprovado');

      // relatório lista com Sim e copia em TAB
      fireEvent.click(screen.getAllByRole('button', { name: 'Histórico' })[0]);
      fireEvent.click(screen.getByRole('button', { name: 'Relatório para Excel' }));
      expect(document.querySelector('[data-janela-relatorio="1"]')).toBeTruthy();
      fireEvent.click(screen.getByRole('button', { name: 'Copiar para Excel' }));
      const texto = String(escrever.mock.calls[0][0]);
      expect(texto).toContain('ELTON\tCSP\t19715\tSim\tVinícios');
      expect(texto.split('\n')).toHaveLength(1);
      expect(screen.getByRole('button', { name: 'Copiar para Excel' })).toBeTruthy();

      // clicar de novo no V limpa a marca (fecha relatório e histórico antes)
      fireEvent.click(screen.getAllByRole('button', { name: 'Fechar' }).at(-1)!);
      expect(document.querySelector('[data-janela-relatorio="1"]')).toBeNull();
      fireEvent.click(screen.getByRole('button', { name: 'Fechar' }));
      fireEvent.click(screen.getByRole('button', { name: 'Marcar como aprovado' }));
      expect(JSON.parse(localStorage.getItem('orcamentos_historico_v1') ?? '[]')[0].aprovacao).toBeUndefined();
    } finally {
      localStorage.removeItem('orcamentos_historico_v1');
    }
  });

  it('X risca o orçamento todo e salva em Não Aprovados', () => {
    localStorage.removeItem('orcamentos_historico_v1');
    try {
      render(<App />);
      colarEProcessar();
      fireEvent.click(screen.getByRole('button', { name: 'Marcar como não aprovado' }));

      // tudo riscado na tela
      expect(screen.getByText(/Itens Não Aprovados/i)).toBeTruthy();
      const salvos = JSON.parse(localStorage.getItem('orcamentos_historico_v1') ?? '[]');
      expect(salvos).toHaveLength(1);
      expect(salvos[0].aprovacao).toBe('naoAprovado');
      expect(salvos[0].naoRealizados).toEqual([1, 2, 3]);

      fireEvent.click(screen.getAllByRole('button', { name: 'Histórico' })[0]);
      fireEvent.click(screen.getByRole('button', { name: /Não Aprovados \(1\)/i }));
      expect(screen.getByText(/3 não aprovado\(s\)/)).toBeTruthy();
    } finally {
      localStorage.removeItem('orcamentos_historico_v1');
    }
  });

  it('V com nada marcado aprova tudo (não cria V degenerado em Não Aprovados)', () => {
    localStorage.removeItem('orcamentos_historico_v1');
    try {
      render(<App />);
      colarEProcessar();
      // X risca tudo...
      fireEvent.click(screen.getByRole('button', { name: 'Marcar como não aprovado' }));
      // ...e V sem remarcar nada aprova tudo (vai para Aprovados, sem parcial)
      fireEvent.click(screen.getByRole('button', { name: 'Marcar como aprovado' }));

      const salvos = JSON.parse(localStorage.getItem('orcamentos_historico_v1') ?? '[]');
      expect(salvos).toHaveLength(1);
      expect(salvos[0].aprovacao).toBe('aprovado');
      expect(salvos[0].naoRealizados).toEqual([]);

      fireEvent.click(screen.getAllByRole('button', { name: 'Histórico' })[0]);
      expect(screen.getByRole('button', { name: /^Aprovados \(1\)$/i })).toBeTruthy();
      fireEvent.click(screen.getByRole('button', { name: 'Relatório para Excel' }));
      const corpo = document.querySelector('[data-janela-relatorio="1"] tbody')?.textContent ?? '';
      expect(corpo).toContain('Sim');
      expect(corpo).not.toContain('Parcial');
    } finally {
      localStorage.removeItem('orcamentos_historico_v1');
    }
  });

  it('V com item desmarcado salva em Parcial (e Sim no relatório)', () => {
    localStorage.removeItem('orcamentos_historico_v1');
    const escrever = vi.fn();
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: escrever }, configurable: true });
    try {
      render(<App />);
      colarEProcessar();
      fireEvent.click(screen.getAllByRole('checkbox')[0]); // desmarca o item 1
      fireEvent.click(screen.getByRole('button', { name: 'Marcar como aprovado' }));

      fireEvent.click(screen.getAllByRole('button', { name: 'Histórico' })[0]);
      fireEvent.click(screen.getByRole('button', { name: /Parcial \(1\)/i }));
      expect(screen.getByText(/1 não aprovado\(s\)/)).toBeTruthy();

      // no relatório, parcial também é Sim
      fireEvent.click(screen.getByRole('button', { name: 'Relatório para Excel' }));
      fireEvent.click(screen.getByRole('button', { name: 'Copiar para Excel' }));
      expect(String(escrever.mock.calls[0][0])).toContain('\tSim\t');
    } finally {
      localStorage.removeItem('orcamentos_historico_v1');
    }
  });

  it('P marca parcial: vai para a aba Parcial e no relatório é Sim + Parcial', () => {
    localStorage.removeItem('orcamentos_historico_v1');
    try {
      render(<App />);
      colarEProcessar();
      fireEvent.click(screen.getByRole('button', { name: 'Marcar como parcial' }));

      const salvos = JSON.parse(localStorage.getItem('orcamentos_historico_v1') ?? '[]');
      expect(salvos).toHaveLength(1);
      expect(salvos[0].aprovacao).toBe('parcial');

      fireEvent.click(screen.getAllByRole('button', { name: 'Histórico' })[0]);
      expect(screen.getByRole('button', { name: /^Parcial \(1\)$/i })).toBeTruthy();
      fireEvent.click(screen.getByRole('button', { name: /^Parcial \(1\)$/i }));
      expect(screen.queryByText(/Nenhum orçamento parcial/)).toBeNull();

      fireEvent.click(screen.getByRole('button', { name: 'Relatório para Excel' }));
      const corpo = document.querySelector('[data-janela-relatorio="1"] tbody')?.textContent ?? '';
      expect(corpo).toContain('Sim');
      expect(corpo).toContain('Parcial');
    } finally {
      localStorage.removeItem('orcamentos_historico_v1');
    }
  });

  it('histórico: lista tem gancho data-historico (contraste no latte)', () => {
    localStorage.setItem(
      'orcamentos_historico_v1',
      JSON.stringify([registro('1', 'ABC1D23', '24/09/2026 12:30:00')]),
    );
    try {
      render(<HistoryModal aberto onFechar={() => {}} onAbrir={() => {}} />);
      expect(document.querySelector('[data-historico="1"]')).toBeTruthy();
    } finally {
      localStorage.removeItem('orcamentos_historico_v1');
    }
  });

  it('relatório: largo, meses, % e lixeiras', () => {
    const rec = (id: string, dataDoc: string, aprovacao?: 'aprovado' | 'naoAprovado', naoRealizados?: number[]) => ({
      ...registro(id, `PLACA${id}`, '01/01/2026 10:00:00'),
      dataDoc,
      numeroOrcamento: `N${id}`,
      nome: `NOME${id}`,
      ...(aprovacao ? { aprovacao } : {}),
      ...(naoRealizados ? { naoRealizados } : {}),
    });
    localStorage.setItem(
      'orcamentos_historico_v1',
      JSON.stringify([
        rec('1', '25/08/2026', 'aprovado'),
        rec('2', '05/09/2026', 'naoAprovado', [1]),
      ]),
    );
    const confirmar = vi.spyOn(window, 'confirm');
    try {
      render(<HistoryModal aberto onFechar={() => {}} onAbrir={() => {}} />);
      fireEvent.click(screen.getByRole('button', { name: 'Relatório para Excel' }));

      const janela = document.querySelector('[data-janela-relatorio="1"]') as HTMLElement;
      expect(janela).toBeTruthy();
      expect(janela.className).toContain('max-w-6xl');
      expect(janela.textContent).toContain('AGOSTO/2026');
      expect(janela.textContent).toContain('SETEMBRO/2026');
      expect(janela.textContent).toContain('Aprovados 50%');
      expect(janela.textContent).toContain('Não aprovados 50%');

      // lixeira da linha exclui só ela (com confirmação)
      confirmar.mockReturnValue(false);
      fireEvent.click(screen.getAllByRole('button', { name: /Excluir orçamento/i })[0]);
      expect(JSON.parse(localStorage.getItem('orcamentos_historico_v1') ?? '[]')).toHaveLength(2);
      confirmar.mockReturnValue(true);
      fireEvent.click(screen.getAllByRole('button', { name: /Excluir orçamento/i })[0]);
      expect(JSON.parse(localStorage.getItem('orcamentos_historico_v1') ?? '[]')).toHaveLength(1);

      // lixeira do topo limpa tudo (com confirmação)
      fireEvent.click(screen.getByRole('button', { name: 'Limpar todos os orçamentos' }));
      expect(JSON.parse(localStorage.getItem('orcamentos_historico_v1') ?? '[]')).toHaveLength(0);
      expect(screen.getByText('Nenhum orçamento no histórico.')).toBeTruthy();
    } finally {
      confirmar.mockRestore();
      localStorage.removeItem('orcamentos_historico_v1');
    }
  });

  it('relatório: parcial soma nos Aprovados da linha do mês', () => {
    const rec = (id: string, aprovacao?: 'aprovado' | 'parcial', naoRealizados?: number[]) => ({
      ...registro(id, `PLACA${id}`, '01/10/2026 10:00:00'),
      dataDoc: '05/10/2026',
      numeroOrcamento: `N${id}`,
      nome: `NOME${id}`,
      numItens: 2,
      ...(aprovacao ? { aprovacao } : {}),
      ...(naoRealizados ? { naoRealizados } : {}),
    });
    localStorage.setItem(
      'orcamentos_historico_v1',
      JSON.stringify([rec('1', 'aprovado'), rec('2', 'parcial', [1])]),
    );
    try {
      render(<HistoryModal aberto onFechar={() => {}} onAbrir={() => {}} />);
      fireEvent.click(screen.getByRole('button', { name: 'Relatório para Excel' }));
      const janela = document.querySelector('[data-janela-relatorio="1"]') as HTMLElement;
      expect(janela.textContent).toContain('OUTUBRO/2026');
      // 1 aprovado (50%) + 1 parcial (50%) = Aprovados 100% na linha do mês
      expect(janela.textContent).toContain('Aprovados 100%');
      // o cabeçalho geral mantém as 3 fatias separadas
      expect(janela.textContent).toContain('Parcial 50%');
    } finally {
      localStorage.removeItem('orcamentos_historico_v1');
    }
  });

  it('relatório: seletor de mês filtra a tabela e copia só o mês', () => {
    const rec = (id: string, dataDoc: string, nome: string, aprovacao?: 'aprovado' | 'naoAprovado') => ({
      ...registro(id, `PLACA${id}`, '01/01/2026 10:00:00'),
      dataDoc,
      numeroOrcamento: `N${id}`,
      nome,
      ...(aprovacao ? { aprovacao } : {}),
    });
    localStorage.setItem(
      'orcamentos_historico_v1',
      JSON.stringify([rec('1', '25/08/2026', 'AGOSTO', 'aprovado'), rec('2', '05/09/2026', 'SETEMBRO', 'naoAprovado')]),
    );
    const escrever = vi.fn();
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: escrever }, configurable: true });
    try {
      render(<HistoryModal aberto onFechar={() => {}} onAbrir={() => {}} />);
      fireEvent.click(screen.getByRole('button', { name: 'Relatório para Excel' }));

      const seletor = screen.getByRole('combobox', { name: 'Filtrar por mês' }) as HTMLSelectElement;
      expect(seletor.value).toBe('todos');
      fireEvent.change(seletor, { target: { value: '09/2026' } });

      const janela = document.querySelector('[data-janela-relatorio="1"]') as HTMLElement;
      const corpo = janela.querySelector('tbody')?.textContent ?? '';
      expect(corpo).toContain('SETEMBRO');
      expect(corpo).not.toContain('AGOSTO');
      expect(janela.textContent).toContain('Não aprovados 100%');
      expect(janela.textContent).toContain('1 orçamento(s)');

      fireEvent.click(screen.getByRole('button', { name: 'Copiar para Excel' }));
      const copiado = String(escrever.mock.calls[0][0]);
      expect(copiado).toContain('SETEMBRO');
      expect(copiado).not.toContain('AGOSTO');
      expect(copiado.split('\n')).toHaveLength(1);
    } finally {
      localStorage.removeItem('orcamentos_historico_v1');
    }
  });

  it('histórico: V/X no cartão mudam a aba sem mudar a data', () => {
    localStorage.setItem(
      'orcamentos_historico_v1',
      JSON.stringify([registro('1', 'ABC1D23', '24/09/2026 12:30:00')]),
    );
    try {
      render(<HistoryModal aberto onFechar={() => {}} onAbrir={() => {}} />);
      fireEvent.click(screen.getByRole('button', { name: 'Marcar como aprovado' }));

      let salvos = JSON.parse(localStorage.getItem('orcamentos_historico_v1') ?? '[]');
      expect(salvos[0].aprovacao).toBe('aprovado');
      expect(salvos[0].criadoEm).toBe('24/09/2026 12:30:00');
      expect(screen.getByRole('button', { name: /^Aprovados \(1\)$/i })).toBeTruthy();

      // clicar de novo desmarca (limpa) sem mudar a data
      fireEvent.click(screen.getByRole('button', { name: 'Marcar como aprovado' }));
      salvos = JSON.parse(localStorage.getItem('orcamentos_historico_v1') ?? '[]');
      expect(salvos[0].aprovacao).toBeUndefined();
      expect(salvos[0].criadoEm).toBe('24/09/2026 12:30:00');

      fireEvent.click(screen.getByRole('button', { name: 'Marcar como não aprovado' }));
      salvos = JSON.parse(localStorage.getItem('orcamentos_historico_v1') ?? '[]');
      expect(salvos[0].aprovacao).toBe('naoAprovado');
      expect(salvos[0].criadoEm).toBe('24/09/2026 12:30:00');
      expect(screen.getByRole('button', { name: /Não Aprovados \(1\)/i })).toBeTruthy();
    } finally {
      localStorage.removeItem('orcamentos_historico_v1');
    }
  });

  it('histórico: desmarcar item na janelinha vira parcial sem mudar a data', () => {
    localStorage.setItem(
      'orcamentos_historico_v1',
      JSON.stringify([
        {
          ...registro('1', 'ABC1D23', '24/09/2026 12:30:00'),
          descReparo: '01 TESTE\n02 TESTE2',
          orcamentoRaw: '1 Peça X 1 10,00\n2 Peça Y 1 20,00',
          numItens: 2,
        },
      ]),
    );
    try {
      render(<HistoryModal aberto onFechar={() => {}} onAbrir={() => {}} />);
      fireEvent.click(screen.getByRole('button', { name: /Ver itens do orçamento/i }));
      expect(screen.getByText('ITENS DO ORÇAMENTO')).toBeTruthy();

      fireEvent.click(screen.getByRole('checkbox', { name: 'Alternar item 1' }));
      const salvos = JSON.parse(localStorage.getItem('orcamentos_historico_v1') ?? '[]');
      expect(salvos[0].naoRealizados).toEqual([1]);
      expect(salvos[0].criadoEm).toBe('24/09/2026 12:30:00');
      expect(document.querySelectorAll('[data-situacao="naoAprovado"]')).toHaveLength(1);
      expect(document.querySelectorAll('[data-situacao="aprovado"]')).toHaveLength(1);
    } finally {
      localStorage.removeItem('orcamentos_historico_v1');
    }
  });

  it('relatório: X com algo aprovado mostra Sim + Parcial (X é cobrança)', () => {
    localStorage.setItem(
      'orcamentos_historico_v1',
      JSON.stringify([
        {
          ...registro('1', 'ABC1D23', '24/09/2026 12:30:00'),
          dataDoc: '24/09/2026',
          nome: 'CLIENTE X',
          numeroOrcamento: '4471',
          aprovacao: 'naoAprovado',
          naoRealizados: [2],
          numItens: 2,
        },
      ]),
    );
    try {
      render(<HistoryModal aberto onFechar={() => {}} onAbrir={() => {}} />);
      fireEvent.click(screen.getByRole('button', { name: 'Relatório para Excel' }));
      const corpo = document.querySelector('[data-janela-relatorio="1"] tbody')?.textContent ?? '';
      expect(corpo).toContain('Sim');
      expect(corpo).toContain('Parcial');
      expect(corpo).not.toContain('Não');
    } finally {
      localStorage.removeItem('orcamentos_historico_v1');
    }
  });

  it('relatório: X com tudo riscado mostra "Não" sem "Parcial"', () => {
    localStorage.setItem(
      'orcamentos_historico_v1',
      JSON.stringify([
        {
          ...registro('1', 'ABC1D23', '24/09/2026 12:30:00'),
          dataDoc: '24/09/2026',
          nome: 'CLIENTE X',
          numeroOrcamento: '4471',
          aprovacao: 'naoAprovado',
          naoRealizados: [1, 2],
          numItens: 2,
        },
      ]),
    );
    try {
      render(<HistoryModal aberto onFechar={() => {}} onAbrir={() => {}} />);
      fireEvent.click(screen.getByRole('button', { name: 'Relatório para Excel' }));
      const janela = document.querySelector('[data-janela-relatorio="1"]') as HTMLElement;
      const corpo = janela.querySelector('tbody')?.textContent ?? '';
      expect(corpo).toContain('Não');
      expect(corpo).not.toContain('Parcial');
      expect(janela.textContent).toContain('Não aprovados 100%');
      expect(janela.textContent).toContain('Parcial 0%');
    } finally {
      localStorage.removeItem('orcamentos_historico_v1');
    }
  });

  it('histórico: V no X cheio aprova tudo e vai para Aprovados (sem mudar a data)', () => {
    localStorage.setItem(
      'orcamentos_historico_v1',
      JSON.stringify([
        {
          ...registro('1', 'ABC1D23', '24/09/2026 12:30:00'),
          descReparo: '01 TESTE\n02 TESTE2',
          orcamentoRaw: '1 Peça X 1 10,00\n2 Peça Y 1 20,00',
          numItens: 2,
          aprovacao: 'naoAprovado',
          naoRealizados: [1, 2],
        },
      ]),
    );
    try {
      render(<HistoryModal aberto onFechar={() => {}} onAbrir={() => {}} />);
      fireEvent.click(screen.getByRole('button', { name: 'Marcar como aprovado' }));
      const salvos = JSON.parse(localStorage.getItem('orcamentos_historico_v1') ?? '[]');
      expect(salvos[0].aprovacao).toBe('aprovado');
      expect(salvos[0].naoRealizados).toEqual([]);
      expect(salvos[0].criadoEm).toBe('24/09/2026 12:30:00');
      expect(screen.getByRole('button', { name: /^Aprovados \(1\)$/i })).toBeTruthy();
    } finally {
      localStorage.removeItem('orcamentos_historico_v1');
    }
  });

  it('histórico: X no V puro risca tudo (sem mudar a data)', () => {    localStorage.setItem(
      'orcamentos_historico_v1',
      JSON.stringify([
        {
          ...registro('1', 'ABC1D23', '24/09/2026 12:30:00'),
          descReparo: '01 TESTE\n02 TESTE2',
          orcamentoRaw: '1 Peça X 1 10,00\n2 Peça Y 1 20,00',
          numItens: 2,
          aprovacao: 'aprovado',
        },
      ]),
    );
    try {
      render(<HistoryModal aberto onFechar={() => {}} onAbrir={() => {}} />);
      fireEvent.click(screen.getByRole('button', { name: 'Marcar como não aprovado' }));
      const salvos = JSON.parse(localStorage.getItem('orcamentos_historico_v1') ?? '[]');
      expect(salvos[0].aprovacao).toBe('naoAprovado');
      expect(salvos[0].naoRealizados).toHaveLength(2);
      expect(salvos[0].criadoEm).toBe('24/09/2026 12:30:00');
      expect(screen.getByRole('button', { name: /Não Aprovados \(1\)/i })).toBeTruthy();
    } finally {
      localStorage.removeItem('orcamentos_historico_v1');
    }
  });

  it('resultado: botão WhatsApp abre a conversa (apagado sem telefone)', () => {
    localStorage.removeItem('orcamentos_historico_v1');
    try {
      render(<App />);
      colarEProcessar();

      // sem telefone: apagado
      const whats = screen.getByRole('button', { name: 'Conversar no WhatsApp' }) as HTMLButtonElement;
      expect(whats.disabled).toBe(true);

      // com telefone válido: acende (abre só a conversa, sem texto)
      fireEvent.change(screen.getByPlaceholderText('Ex.: 51 99999-9999'), { target: { value: '51 99999-9999' } });
      expect((screen.getByRole('button', { name: 'Conversar no WhatsApp' }) as HTMLButtonElement).disabled).toBe(false);
    } finally {
      localStorage.removeItem('orcamentos_historico_v1');
    }
  });

  it('engrenagem avisa quando o backup está vencido (30+ dias ou nunca)', () => {
    localStorage.setItem('orcamentos_historico_v1', JSON.stringify([registro('1', 'ABC1D23', '24/09/2026 12:30:00')]));
    try {
      render(<App />);
      expect(screen.getByRole('button', { name: 'Configurações' }).getAttribute('title')).toContain('faça um backup');
    } finally {
      localStorage.removeItem('orcamentos_historico_v1');
      localStorage.removeItem('backup_ultimo_v1');
    }
  });

    it('relatório: comparativo do mês com o anterior', () => {    const rec = (id: string, dataDoc: string, aprovacao?: 'aprovado' | 'naoAprovado') => ({
      ...registro(id, `PLACA${id}`, '01/01/2026 10:00:00'),
      dataDoc,
      numeroOrcamento: `N${id}`,
      nome: `NOME${id}`,
      ...(aprovacao ? { aprovacao } : {}),
    });
    localStorage.setItem(
      'orcamentos_historico_v1',
      JSON.stringify([rec('2', '05/09/2026', 'naoAprovado'), rec('1', '25/08/2026', 'aprovado')]),
    );
    try {
      render(<HistoryModal aberto onFechar={() => {}} onAbrir={() => {}} />);
      fireEvent.click(screen.getByRole('button', { name: 'Relatório para Excel' }));
      const janela = document.querySelector('[data-janela-relatorio="1"]') as HTMLElement;
      expect(janela.textContent).toContain('SETEMBRO/2026');
      expect(janela.textContent).toContain('AGOSTO/2026');
      expect(janela.textContent).toContain('1 orçamento(s)');
    } finally {
      localStorage.removeItem('orcamentos_historico_v1');
    }
  });

  it('histórico: adicionar chassi no cartão não muda a data', () => {
    localStorage.setItem(
      'orcamentos_historico_v1',
      JSON.stringify([registro('1', 'ABC1D23', '24/09/2026 12:30:00')]),
    );
    try {
      render(<HistoryModal aberto onFechar={() => {}} onAbrir={() => {}} />);
      fireEvent.click(screen.getByRole('button', { name: 'Adicionar chassi' }));
      fireEvent.change(screen.getByLabelText('Chassi do veículo'), { target: { value: '9brkc3f33r8269071' } });
      fireEvent.click(screen.getByRole('button', { name: 'Salvar chassi' }));
      const salvos = JSON.parse(localStorage.getItem('orcamentos_historico_v1') ?? '[]');
      expect(salvos[0].chassi).toBe('9BRKC3F33R8269071');
      expect(salvos[0].criadoEm).toBe('24/09/2026 12:30:00');
      expect(screen.getByText('9BRKC3F33R8269071')).toBeTruthy();
    } finally {
      localStorage.removeItem('orcamentos_historico_v1');
    }
  });

  it('regerar antigo só com chassi não muda a data nem duplica', () => {
    localStorage.removeItem('orcamentos_historico_v1');
    try {
      render(<App />);
      colarEProcessar();
      const criado = JSON.parse(localStorage.getItem('orcamentos_historico_v1') ?? '[]')[0].criadoEm;

      fireEvent.click(screen.getAllByRole('button', { name: 'Histórico' })[0]);
      fireEvent.click(screen.getByRole('button', { name: 'Abrir orçamento' }));
      fireEvent.change(screen.getByPlaceholderText('Ex.: 9BRKC3F33R8269071'), {
        target: { value: '9brkc3f33r8269071' },
      });
      fireEvent.click(screen.getByRole('button', { name: 'Gerar orçamento' }));

      const salvos = JSON.parse(localStorage.getItem('orcamentos_historico_v1') ?? '[]');
      expect(salvos).toHaveLength(1); // não duplicou
      expect(salvos[0].chassi).toBe('9BRKC3F33R8269071');
      expect(salvos[0].criadoEm).toBe(criado); // data intacta
    } finally {
      localStorage.removeItem('orcamentos_historico_v1');
    }
  });

  it('relatório: botão alterna a ordem da data (recentes x antigos)', () => {
    const rec = (id: string, dataDoc: string) => ({
      ...registro(id, `PLACA${id}`, '01/01/2026 10:00:00'),
      dataDoc,
      numeroOrcamento: `N${id}`,
      nome: `NOME${id}`,
    });
    localStorage.setItem(
      'orcamentos_historico_v1',
      JSON.stringify([rec('2', '05/09/2026'), rec('1', '25/08/2026')]),
    );
    try {
      render(<HistoryModal aberto onFechar={() => {}} onAbrir={() => {}} />);
      fireEvent.click(screen.getByRole('button', { name: 'Relatório para Excel' }));
      const meses = () =>
        Array.from(document.querySelectorAll('[data-janela-relatorio="1"] tbody td[colspan]')).map(
          (td) => td.textContent,
        );
      expect(meses()[0]).toContain('SETEMBRO');
      fireEvent.click(screen.getByRole('button', { name: 'Alternar ordem da data' }));
      expect(meses()[0]).toContain('AGOSTO');
      fireEvent.click(screen.getByRole('button', { name: 'Alternar ordem da data' }));
      expect(meses()[0]).toContain('SETEMBRO');
    } finally {
      localStorage.removeItem('orcamentos_historico_v1');
    }
  });

  it('sino: janela larga mostra o texto em até 2 linhas', () => {
    localStorage.removeItem('lembretes_rapidos_v1');
    localStorage.setItem(
      'lembretes_rapidos_v1',
      JSON.stringify([{ id: 'q1', texto: 'Ligar para o cliente sobre o orçamento', quando: '2999-01-01T09:00', criadoEm: 'x' }]),
    );
    try {
      const { container } = render(<App />);
      fireEvent.click(screen.getByRole('button', { name: 'Lembretes' }));
      expect(container.querySelector('.w-\\[32rem\\]')).toBeTruthy();
      expect(screen.getByText('Ligar para o cliente sobre o orçamento')).toBeTruthy();
    } finally {
      localStorage.removeItem('lembretes_rapidos_v1');
    }
  });

  it('revisões: caixinha ao lado do excluir + data inicial (a partir de)', () => {
    localStorage.removeItem('revisoes_ultima_busca_v1');
    localStorage.setItem(
      'revisoes_historico_v1',
      JSON.stringify([
        {
          id: 'r1',
          criadoEm: '23/10/2026 10:00:00',
          chassi: 'ABC123',
          veiculo: '',
          nome: '',
          telefone: '',
          ultimaAbertura: '11/06/2026',
          ultimoKm: 70805,
          kmAlvo: 80805,
          revisaoProxima: 7,
          dataPrevista: '04/09/2026',
        },
      ]),
    );
    try {
      render(<App />);
      fireEvent.click(screen.getByText('Revisões'));
      // caixinha na coluna Ok e excluir na coluna Ações (mesma linha da tabela)
      const check = screen.getByRole('checkbox', { name: 'Marcar como chamado' });
      const excluir = screen.getByRole('button', { name: 'Excluir previsão ABC123' });
      expect(excluir.closest('tr')).toBe(check.closest('tr'));
      expect(excluir.closest('td')).not.toBe(check.closest('td'));
      // marcar move o item para a sub-aba Contatados e salva
      fireEvent.click(check);
      expect(JSON.parse(localStorage.getItem('revisoes_historico_v1') ?? '[]')[0].chamado).toBe(true);
      expect(screen.getByRole('tab', { name: 'Próximas (0)' })).toBeTruthy();
      expect(screen.getByRole('tab', { name: 'Contatados (1)' })).toBeTruthy();
      expect(document.querySelector('[data-revisao="r1"]')).toBeNull();
      fireEvent.click(screen.getByRole('tab', { name: 'Contatados (1)' }));
      expect(document.querySelector('[data-revisao="r1"]')?.className).toContain('opacity-50');
      // data inicial filtra por data prevista (04/09 a partir de setembro)
      const ini = screen.getByLabelText('Data inicial') as HTMLInputElement;
      expect(screen.queryByLabelText('Data final')).toBeNull();
      expect(ini.value).toBe('');
      fireEvent.change(ini, { target: { value: '2026-09-01' } });
      expect(ini.value).toBe('2026-09-01');
      expect(localStorage.getItem('revisoes_ultima_busca_v1')).toBe('01/09/2026');
      expect(document.querySelector('[data-revisao="r1"]')).toBeTruthy();
      // inicial além da previsão esconde o item (sem limite final)
      fireEvent.change(ini, { target: { value: '2026-10-01' } });
      expect(localStorage.getItem('revisoes_ultima_busca_v1')).toBe('01/10/2026');
      expect(document.querySelector('[data-revisao="r1"]')).toBeNull();
      expect(screen.getByText('Nenhuma previsão a partir de 01/10/2026.')).toBeTruthy();
      // limpar a inicial mostra tudo de novo e apaga o salvo
      fireEvent.change(ini, { target: { value: '' } });
      expect(localStorage.getItem('revisoes_ultima_busca_v1')).toBeNull();
      expect(document.querySelector('[data-revisao="r1"]')).toBeTruthy();
      // nota da revisão: escreve, salva e o ícone acende em azul
      const notaBtn = screen.getByRole('button', { name: 'Nota da revisão ABC123' });
      expect(notaBtn.className).not.toContain('bg-blue-600');
      fireEvent.click(notaBtn);
      const ta = screen.getByLabelText('Texto da nota da revisão') as HTMLTextAreaElement;
      fireEvent.change(ta, { target: { value: 'Trocar pastilhas' } });
      fireEvent.click(screen.getByRole('button', { name: 'Salvar nota' }));
      expect(JSON.parse(localStorage.getItem('revisoes_historico_v1') ?? '[]')[0].nota).toBe('Trocar pastilhas');
      expect(screen.getByRole('button', { name: 'Nota da revisão ABC123' }).className).toContain('bg-blue-600');
      // busca da lista: filtra por nome ou chassi
      fireEvent.click(screen.getByRole('button', { name: 'Buscar na lista' }));
      const campoBusca = screen.getByLabelText('Buscar por nome ou chassi') as HTMLInputElement;
      fireEvent.change(campoBusca, { target: { value: 'ABC123' } });
      expect(document.querySelector('[data-revisao="r1"]')).toBeTruthy();
      expect(screen.getByText('Exibindo 1 de 1 registros')).toBeTruthy();
      fireEvent.change(campoBusca, { target: { value: 'ZZZ' } });
      expect(document.querySelector('[data-revisao="r1"]')).toBeNull();
      fireEvent.click(screen.getByRole('button', { name: 'Limpar busca' }));
      expect(document.querySelector('[data-revisao="r1"]')).toBeTruthy();
    } finally {
      localStorage.removeItem('revisoes_historico_v1');
      localStorage.removeItem('revisoes_ultima_busca_v1');
    }
  });

  it('revisões: passagens começam minimizadas e a seta abre/fecha', () => {
    const texto = [
      'Chassi: 8AJBA3FS9R0361321',
      'Veículo: SW4 SUV HIGH + Diamond\tKatashiki: GUN156L-SGTHXG',
      'Posição',
      'Abertura',
      'KM',
      'Distribuidor',
      'OS',
      'Sts',
      'Item',
      'Tipo',
      'Descrição',
      '2\t11/06/2026\t70805\t1421420 - WEIAND VEICULOS LTDA\t168948\tF\t1\tCSP\t6 REVISAO 60 000 GUN15640B1D33',
    ].join('\n');
    try {
      render(<App />);
      fireEvent.click(screen.getByText('Revisões'));
      fireEvent.change(screen.getByLabelText('Texto das passagens do portal Toyota'), {
        target: { value: texto },
      });
      fireEvent.click(screen.getByRole('button', { name: 'Processar revisões' }));
      // minimizado: título aparece, linhas não
      expect(screen.getByText('PASSAGENS (1)')).toBeTruthy();
      expect(screen.queryByText('168948')).toBeNull();
      const mostrar = screen.getByRole('button', { name: 'Mostrar PASSAGENS (1)' });
      // seta na mesma linha do copiar (mesmo cabeçalho do card)
      const copiar = screen.getByRole('button', { name: 'Copiar passagens' });
      expect(mostrar.parentElement?.contains(copiar)).toBe(true);
      fireEvent.click(mostrar);
      expect(screen.getByRole('button', { name: 'Ocultar PASSAGENS (1)' })).toBeTruthy();
      expect(screen.getByText('168948')).toBeTruthy();
      fireEvent.click(screen.getByRole('button', { name: 'Ocultar PASSAGENS (1)' }));
      expect(screen.queryByText('168948')).toBeNull();
    } finally {
      localStorage.removeItem('revisoes_texto_v1');
      localStorage.removeItem('revisoes_ultima_busca_v1');
    }
  });

  it('revisões: ordenar abre seleção direta (sem ciclo)', () => {
    localStorage.setItem(
      'revisoes_historico_v1',
      JSON.stringify([
        {
          id: 'r1', criadoEm: '23/10/2026 10:00:00', chassi: 'AAA111', veiculo: '',
          nome: '', telefone: '', ultimaAbertura: '11/06/2026', ultimoKm: 10000,
          kmAlvo: 20000, revisaoProxima: 2, dataPrevista: '04/09/2026',
          lembreteEm: '2027-01-10T09:00',
        },
        {
          id: 'r2', criadoEm: '24/10/2026 10:00:00', chassi: 'BBB222', veiculo: '',
          nome: '', telefone: '', ultimaAbertura: '11/06/2026', ultimoKm: 10000,
          kmAlvo: 20000, revisaoProxima: 2, dataPrevista: '20/12/2026',
          lembreteEm: '2026-12-01T09:00',
        },
      ]),
    );
    try {
      render(<App />);
      fireEvent.click(screen.getByText('Revisões'));
      const ordem = () =>
        Array.from(document.querySelectorAll('[data-revisao]')).map((el) =>
          el.getAttribute('data-revisao'),
        );
      // padrão: previsão próxima (AAA antes de BBB)
      expect(ordem()).toEqual(['r1', 'r2']);
      // abre o menu com as 5 opções (sem ciclar)
      fireEvent.click(screen.getByRole('button', { name: 'Ordenar lista' }));
      expect(screen.getByRole('button', { name: 'Ordenar por Lembrete mais próximo' })).toBeTruthy();
      expect(screen.getByRole('button', { name: 'Ordenar por Adição antiga' })).toBeTruthy();
      // escolha direta: BBB (dez) passa na frente de AAA (jan)
      fireEvent.click(screen.getByRole('button', { name: 'Ordenar por Lembrete mais próximo' }));
      expect(ordem()).toEqual(['r2', 'r1']);
      expect(localStorage.getItem('revisoes_ordem_lista_v1')).toBe('lembrete-proximo');
      // menu fechou após escolher
      expect(screen.queryByRole('button', { name: 'Ordenar por Lembrete mais próximo' })).toBeNull();
    } finally {
      localStorage.removeItem('revisoes_historico_v1');
      localStorage.removeItem('revisoes_ordem_lista_v1');
    }
  });
});
