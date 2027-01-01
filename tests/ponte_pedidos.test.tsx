// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import HistoryModal from '../src/components/HistoryModal';
import NotasGerais from '../src/components/NotasGerais';
import DadosApp from '../src/dados/DadosApp';
import { adicionarLinha, atualizarCelula, atualizarTitulo, criarNota, criarTabela, atualizarTextoNota, lerDados, salvarDados, estadoInicial } from '../src/dados/utils/tabelas';
import { adicionarAhistoricoRevisoes, lerUltimaBusca, listarHistoricoRevisoes } from '../src/revisoes/utils/historicoRevisoes';
import { mensagemRevisao } from '../src/revisoes/utils/mensagemRevisao';
import { adicionarAoFlyerHistorico, listarFlyerHistorico } from '../src/tire/utils/historicoFlyer';
import { adicionarAoHistorico, listarHistorico } from '../src/utils/historico';
import { criarNotaGeral, listarNotasGerais, salvarNotaGeral } from '../src/utils/notasGerais';
import { OCULTO, PONTE_LIXEIRA_KEY, aplicarComando, avisarTelas, montarFoto, type Comando } from '../src/utils/pontePedidos';

let n = 0;
const pedir = (op: string, resto: object = {}) => {
  const c: Comando = { id: `x${++n}`, op, ...resto };
  return { ...aplicarComando(c), id: c.id };
};

/** 3 itens de 100, 200 e 300 (o 3º editado para 350 no documento), revisão 1.000. O total geral é sempre o cheio; o líquido segue o aprovado. */
function orcamento() {
  adicionarAoHistorico({
    descReparo: '1. Troca de óleo\n2. Pastilhas\n3. Alinhamento', orcamentoRaw: '1. 100,00\n2. 200,00\n3. 300,00', ajustesManuais: '',
    revAprovadaInput: '1.000,00', revPecasInput: '', desconto: 0, parcelas: 1, nome: 'FULANO FICTICIO', placa: 'TST1A23', numeroOrcamento: '999',
    previa: {
      itens: [
        { id: 1, descricao: 'Troca de óleo', valor: 100, excluido: false },
        { id: 2, descricao: 'Pastilhas', valor: 200, excluido: false },
        { id: 3, descricao: 'Alinhamento', valor: 350, excluido: false },
      ],
      revisaoAprovada: 1000, original: null,
    },
    totalPecasGeral: 0, totalServicosGeral: 1650, valorDescontoTotal: 0, valorLiquidoFinal: 1650, totalGeral: 1650,
  });
  return montarFoto().orcamentos[0].ref;
}
function previsao() {
  adicionarAhistoricoRevisoes({
    chassi: 'TESTE000000000001', veiculo: 'COROLLA TESTE', nome: 'CLIENTE TESTE', telefone: '51999990001', ultimaAbertura: '10/01/2098',
    ultimoKm: 10000, kmAlvo: 20000, revisaoProxima: 2, dataPrevista: '10/01/2099', lembreteEm: '2099-01-10T14:00', observacao: '',
  });
  return montarFoto().previsoes[0].ref;
}
function tabela() {
  let d = criarTabela(estadoInicial(), 'pecas', 2);
  const id = d.abas[0].tabelas[0].id;
  d = atualizarTitulo(atualizarTitulo(d, 'pecas', id, 0, 'Peça'), 'pecas', id, 1, 'Código');
  for (const [i, [a, b]] of [['Filtro', 'F-1'], ['Pastilha', 'P-2']].entries()) {
    d = atualizarCelula(atualizarCelula(adicionarLinha(d, 'pecas', id), 'pecas', id, i, 0, a), 'pecas', id, i, 1, b);
  }
  salvarDados(d);
  return montarFoto().dados[0].tabelas[0].ref;
}
const linhas = () => lerDados().abas[0].tabelas[0].linhas;

beforeEach(() => localStorage.clear());
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe('orçamentos', () => {
  it('em parte: tira só o item dito, com o valor editado no documento, e volta ao cheio', () => {
    const alvo = orcamento();
    expect(pedir('aprovacao', { alvo, valor: 'parcial', fora: [1] }).ok).toBe(true);
    expect(listarHistorico()[0]).toMatchObject({ aprovacao: 'parcial', naoRealizados: [1], totalGeral: 1650, valorLiquidoFinal: 1550 });
    expect(montarFoto().orcamentos[0].itens[0]).toEqual({ id: 1, d: 'Troca de óleo', v: 100, fora: true });
    expect(pedir('aprovacao', { alvo, valor: 'naoAprovado' }).ok).toBe(true);
    expect(listarHistorico()[0]).toMatchObject({ aprovacao: 'naoAprovado', naoRealizados: [1, 2, 3], totalGeral: 1650, valorLiquidoFinal: 1000 });
    expect(pedir('aprovacao', { alvo, valor: 'aprovado' }).ok).toBe(true);
    expect(listarHistorico()[0]).toMatchObject({ aprovacao: 'aprovado', naoRealizados: [], totalGeral: 1650, valorLiquidoFinal: 1650 });
    expect(pedir('aprovacao', { alvo, valor: null }).ok).toBe(true);
    expect(listarHistorico()[0].aprovacao).toBeUndefined();
  });

  it('conta refeita que não bate com o valor guardado: muda a marca e preserva o dinheiro', () => {
    const alvo = orcamento();
    localStorage.setItem('orcamentos_historico_v1', JSON.stringify(listarHistorico().map((r) => ({ ...r, totalGeral: 777, valorLiquidoFinal: 777 }))));
    expect(pedir('aprovacao', { alvo, valor: 'naoAprovado' }).ok).toBe(true);
    expect(listarHistorico()[0]).toMatchObject({ aprovacao: 'naoAprovado', totalGeral: 777, valorLiquidoFinal: 777 });
  });

  it('em parte sem dizer os itens, com item que não existe ou com todos: recusa', () => {
    const alvo = orcamento();
    for (const fora of [undefined, [], [9], [1, 2, 3]]) expect(pedir('aprovacao', { alvo, valor: 'parcial', fora }).ok).toBe(false);
    expect(listarHistorico()[0]).toMatchObject({ totalGeral: 1650 });
  });

  it('nome, chassi e cor; a cor vale também no flyer', () => {
    const alvo = orcamento();
    expect(pedir('contato', { alvo, nome: 'Beltrano  Teste', chassi: 'teste000000000009' }).ok).toBe(true);
    expect(pedir('cor', { alvo, valor: 'verde' }).ok).toBe(true);
    expect(listarHistorico()[0]).toMatchObject({ nome: 'BELTRANO TESTE', chassi: 'TESTE000000000009', cor: 'verde', numeroOrcamento: '999' });
    adicionarAoFlyerHistorico({ contato: 'PNEU TESTE', medida: '205/55R16', inputText: 'X', numMarcas: 1 });
    const f = montarFoto().flyers[0].ref;
    expect(pedir('cor', { alvo: f, valor: 'vermelho' }).ok).toBe(true);
    expect(listarFlyerHistorico()[0].cor).toBe('vermelho');
    expect(pedir('cor', { alvo: f, valor: null }).ok).toBe(true);
    expect(pedir('cor', { alvo: f, valor: 'azul' }).ok).toBe(false);
  });

  it('a janela do histórico aberta mostra a mudança na hora', () => {
    const alvo = orcamento();
    render(<HistoryModal aberto onFechar={() => {}} onAbrir={() => {}} />);
    act(() => { pedir('contato', { alvo, nome: 'NOME NOVO' }); avisarTelas(); });
    expect(screen.getByText('NOME NOVO')).toBeTruthy();
  });
});

describe('revisões', () => {
  it('muda a data prevista e o lembrete vai junto, na mesma hora', () => {
    const alvo = previsao();
    expect(pedir('prevista', { alvo, data: '10/02/2099' }).ok).toBe(true);
    expect(listarHistoricoRevisoes()[0]).toMatchObject({ dataPrevista: '10/02/2099', lembreteEm: '2099-02-10T14:00' });
    expect(pedir('prevista', { alvo, data: '31/02/2099' }).ok).toBe(false);
  });

  it('cliente novo entra com lembrete e mensagem que não inventa km; chassi repetido é recusado', () => {
    previsao();
    expect(pedir('previsao_nova', { nome: 'Novo Teste', telefone: '51999990003', veiculo: 'Yaris', data: '10/03/2099' }).ok).toBe(true);
    const r = listarHistoricoRevisoes()[0];
    expect(r).toMatchObject({ nome: 'NOVO TESTE', veiculo: 'YARIS', lembreteEm: '2099-03-10T09:00' });
    expect(mensagemRevisao(r)).toContain('está chegando a hora da próxima revisão.');
    expect(mensagemRevisao(r)).not.toMatch(/km|ano/);
    expect(pedir('previsao_nova', { nome: 'Outro', chassi: 'teste000000000001', data: '10/03/2099' }).msg).toContain('CLIENTE TESTE');
    expect(listarHistoricoRevisoes()).toHaveLength(2);
  });

  it('data da última pesquisa', () => {
    expect(pedir('ultima_pesquisa', { data: '30/12/2026' }).ok).toBe(true);
    expect([lerUltimaBusca(), montarFoto().ultimaPesquisa]).toEqual(['30/12/2026', '30/12/2026']);
  });
});

describe('notas', () => {
  it('cria, acrescenta e troca; se mudou desde a leitura, não troca', () => {
    expect(pedir('nota_nova', { texto: 'Pedir filtro' }).ok).toBe(true);
    const alvo = montarFoto().notas[0].ref;
    expect(pedir('nota_texto', { alvo, texto: 'Pedir vela', acrescentar: true }).ok).toBe(true);
    expect(listarNotasGerais()[0].texto).toBe('Pedir filtro\nPedir vela');
    expect(pedir('nota_texto', { alvo, texto: 'Tudo pedido', antes: 'Pedir filtro' }).ok).toBe(false);
    expect(pedir('nota_texto', { alvo, texto: 'Tudo pedido', antes: 'Pedir filtro\nPedir vela' }).ok).toBe(true);
    expect(listarNotasGerais()[0].texto).toBe('Tudo pedido');
    expect(pedir('nota_texto', { alvo, texto: 'x'.repeat(2001), acrescentar: true }).ok).toBe(false);
  });

  it('a tela de Notas mostra o texto novo, mas não apaga o que está sendo digitado', () => {
    salvarNotaGeral(criarNotaGeral()[0].id, 'um');
    const alvo = montarFoto().notas[0].ref;
    render(<NotasGerais />);
    fireEvent.click(screen.getByRole('button', { name: 'Notas gerais' }));
    const campo = () => screen.getByLabelText('Texto da nota geral') as HTMLTextAreaElement;
    act(() => { pedir('nota_texto', { alvo, texto: 'dois', acrescentar: true }); avisarTelas(); });
    expect(campo().value).toBe('um\ndois');
    fireEvent.change(campo(), { target: { value: 'digitando' } });
    act(() => { pedir('nota_texto', { alvo, texto: 'três', acrescentar: true }); avisarTelas(); });
    expect(campo().value).toBe('digitando');
  });
});

describe('dados', () => {
  it('linha nova, célula e caixinha; linha que mudou é recusada', () => {
    const alvo = tabela();
    expect(pedir('linha_nova', { alvo, valores: { 0: 'Vela', 1: 'V-3' } }).ok).toBe(true);
    expect(pedir('linha', { alvo, linha: 1, antes: ['Pastilha', 'P-2'], valores: { 1: 'P-9' }, marcada: true }).ok).toBe(true);
    expect(linhas()).toEqual([['Filtro', 'F-1'], ['Pastilha', 'P-9'], ['Vela', 'V-3']]);
    expect(lerDados().abas[0].tabelas[0].marcados).toEqual([false, true, false]);
    for (const ruim of [
      { linha: 1, antes: ['Pastilha', 'P-2'], valores: { 1: 'Z' } }, { linha: 0, antes: ['Filtro', 'F-1'], valores: { 7: 'Z' } },
      { linha: 0, antes: ['Filtro', 'F-1'] },
    ]) expect(pedir('linha', { alvo, ...ruim }).ok).toBe(false);
    expect(linhas()[0]).toEqual(['Filtro', 'F-1']);
  });

  it('a tabela reordenada na tela não faz mexer na linha errada', () => {
    const alvo = tabela();
    const d = lerDados();
    d.abas[0].tabelas[0].linhas.reverse();
    salvarDados(d);
    expect(pedir('linha', { alvo, linha: 0, antes: ['Filtro', 'F-1'], valores: { 1: 'F-7' } }).ok).toBe(true);
    expect(linhas()).toEqual([['Pastilha', 'P-2'], ['Filtro', 'F-7']]);
  });

  it('com a aba Dados montada, editar depois do pedido não apaga o que o chat gravou', () => {
    const alvo = tabela();
    render(<DadosApp />);
    act(() => { pedir('linha', { alvo, linha: 0, antes: ['Filtro', 'F-1'], valores: { 1: 'F-7' } }); avisarTelas(); });
    fireEvent.change(screen.getByDisplayValue('P-2'), { target: { value: 'P-5' } });
    expect(linhas()).toEqual([['Filtro', 'F-7'], ['Pastilha', 'P-5']]);
  });
});

describe('senha não sai do navegador', () => {
  it('nota, célula, coluna e sub-aba que falam de senha vão ocultas, e não dá para trocar o texto', () => {
    salvarNotaGeral(criarNotaGeral()[0].id, 'Acesso do portal, usuário fulano, com a\nSenha:\nsegredo1');
    tabela();
    let d = criarNota(lerDados(), 'pecas');
    d = atualizarTextoNota(d, 'pecas', d.abas[0].notas[0].id, 'password segredo2');
    const id = d.abas[0].tabelas[0].id;
    d = atualizarCelula(atualizarCelula(d, 'pecas', id, 0, 0, 'senha wifi'), 'pecas', id, 0, 1, 'segredo3');
    d.abas.push({ id: 's', rotulo: 'SENHAS', tabelas: [], notas: [{ id: 'z', criadoEm: '', texto: 'segredo4', largura: 200, altura: 100 }], ordem: ['z'] });
    salvarDados(d);
    const foto = JSON.stringify(montarFoto());
    expect(foto).not.toMatch(/segredo\d/);
    expect(foto).toContain(OCULTO);
    const nota = montarFoto().notas[0].ref;
    expect(pedir('nota_texto', { alvo: nota, texto: 'x', antes: OCULTO }).ok).toBe(false);
    const r = pedir('excluir', { alvo: nota });
    expect(r.ok).toBe(true);
    expect(r.msg + JSON.stringify(montarFoto())).not.toMatch(/segredo\d|fulano/);
  });
});

describe('excluir com cópia', () => {
  it('cliente, orçamento, flyer e nota saem e voltam exatamente como eram, no mesmo lugar', () => {
    const p = previsao();
    pedir('previsao_nova', { nome: 'Outro', data: '10/03/2099' });
    const o = orcamento();
    adicionarAoFlyerHistorico({ contato: 'PNEU TESTE', medida: '205/55R16', inputText: 'X', numMarcas: 1 });
    pedir('nota_nova', { texto: 'Nota' });
    const f = montarFoto();
    const estado = () => ['revisoes_historico_v1', 'orcamentos_historico_v1', 'flyer_historico_v1', 'notas_gerais_v1'].map((k) => localStorage.getItem(k));
    const antes = estado();
    const pedidos = [p, o, f.flyers[0].ref, f.notas[0].ref].map((alvo) => pedir('excluir', { alvo }));
    expect(pedidos.every((r) => r.ok)).toBe(true);
    const vazio = montarFoto();
    expect([vazio.previsoes.length, vazio.orcamentos.length, vazio.flyers.length, vazio.notas.length, vazio.lixeira.length]).toEqual([1, 0, 0, 0, 4]);
    for (const r of pedidos) expect(pedir('desfazer_exclusao', { pedido: r.id }).ok).toBe(true);
    expect(estado()).toEqual(antes);
    expect(montarFoto().lixeira).toEqual([]);
    expect(pedir('desfazer_exclusao', { pedido: pedidos[0].id }).ok).toBe(false);
  });

  it('sem espaço para a cópia, não exclui; tabela e lembrete não se excluem por aqui', () => {
    const alvo = previsao();
    const gravar = Storage.prototype.setItem;
    const falso = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (this: Storage, k: string, v: string) {
      if (k === PONTE_LIXEIRA_KEY) throw new Error('cota');
      gravar.call(this, k, v);
    });
    expect(pedir('excluir', { alvo }).ok).toBe(false);
    falso.mockRestore();
    expect(listarHistoricoRevisoes()).toHaveLength(1);
    expect(pedir('excluir', { alvo: tabela() }).ok).toBe(false);
    expect(pedir('toString', { alvo }).ok).toBe(false);
  });
});
