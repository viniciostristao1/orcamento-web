// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import PonteClaude from '../src/components/PonteClaude';
import { adicionarAoHistorico, listarHistorico } from '../src/utils/historico';
import { adicionarAoFlyerHistorico, listarFlyerHistorico } from '../src/tire/utils/historicoFlyer';
import { adicionarAhistoricoRevisoes, listarHistoricoRevisoes } from '../src/revisoes/utils/historicoRevisoes';
import { criarRapido, listarRapidos } from '../src/utils/lembretesRapidos';
import { montarBackup } from '../src/utils/backup';
import { PONTE_KEY, conectarPonte, desconectarPonte, estadoPonte, iniciarPonte, sincronizar } from '../src/utils/ponte';
import { aplicarComando, montarFoto, refDe, type Comando } from '../src/utils/pontePedidos';

const CODIGO = 'https://servidor.exemplo/orc|chave-de-teste-0123456789';

function semear() {
  adicionarAhistoricoRevisoes({
    chassi: 'TESTE000000000001', veiculo: 'COROLLA TESTE', nome: 'CLIENTE TESTE', telefone: '51999990001', ultimaAbertura: '10/01/2098',
    ultimoKm: 10000, kmAlvo: 20000, revisaoProxima: 2, dataPrevista: '10/01/2099', lembreteEm: '2099-01-10T09:00', observacao: '',
  });
  adicionarAoHistorico({
    descReparo: '1. Troca de óleo\n2. Pastilhas', orcamentoRaw: '', ajustesManuais: '', revAprovadaInput: '', revPecasInput: '', desconto: 0, parcelas: 1,
    nome: 'FULANO FICTICIO', placa: 'TST1A23', numeroOrcamento: '999', naoRealizados: [2],
    previa: {
      itens: [
        { id: 1, descricao: 'Troca de óleo', valor: 300, excluido: false },
        { id: 2, descricao: 'Pastilhas', valor: 450.5, excluido: false },
        { id: 3, descricao: 'Apagado', valor: 9, excluido: true },
      ],
      revisaoAprovada: 0, original: null,
    },
    totalPecasGeral: 750.5, totalServicosGeral: 0, valorDescontoTotal: 0, valorLiquidoFinal: 750.5, totalGeral: 750.5,
  });
  adicionarAoFlyerHistorico({ contato: 'PNEU TESTE', medida: '205/55R16', inputText: 'MARCA X 500', numMarcas: 1 });
  criarRapido('Ligar para o fornecedor', '2099-02-01T10:00');
  const f = montarFoto();
  return { p: f.previsoes[0].ref, o: f.orcamentos[0].ref, f: f.flyers[0].ref, r: f.rapidos[0].ref };
}
let n = 0;
const cmd = (op: string, resto: object = {}): Comando => ({ id: `c${++n}`, op, ...resto });

/** Servidor de mentira: guarda o que recebeu e entrega os pedidos uma vez. */
function servidor(pendentes: Comando[] = [], status: Record<string, number> = {}) {
  const chamadas: { rota: string; corpo: any; headers: any }[] = [];
  const falso = vi.fn(async (url: string, init: RequestInit) => {
    const rota = url.replace('https://servidor.exemplo/orc', '');
    chamadas.push({ rota, corpo: init.body ? JSON.parse(String(init.body)) : null, headers: init.headers });
    const code = status[rota] ?? 200;
    return new Response(JSON.stringify(rota === '/pendentes' ? { cmds: pendentes } : { ok: true }), { status: code });
  });
  vi.stubGlobal('fetch', falso);
  return chamadas;
}

beforeEach(() => localStorage.clear());
afterEach(async () => {
  cleanup();
  servidor();
  await desconectarPonte();
  vi.unstubAllGlobals();
});

describe('pedidos do chat', () => {
  it('tira de contatados (o lembrete volta) e marca de novo com o dia', () => {
    const { p } = semear();
    expect(aplicarComando(cmd('contatado', { alvo: p, valor: true })).ok).toBe(true);
    let r = listarHistoricoRevisoes()[0];
    expect([r.chamado, r.lembreteEm]).toEqual([true, null]);
    expect(r.chamadoEm).toMatch(/^\d{2}\/\d{2}\/\d{4}$/);
    expect(aplicarComando(cmd('contatado', { alvo: p, valor: false })).msg).toBe('CLIENTE TESTE: saiu de contatados');
    r = listarHistoricoRevisoes()[0];
    expect([r.chamado, r.lembreteEm, r.chamadoEm]).toEqual([false, '2099-01-10T09:00', undefined]);
  });

  it('põe, muda e tira lembrete em previsão, orçamento, flyer e avulso', () => {
    const { p, o, f, r } = semear();
    for (const alvo of [p, o, f, r]) {
      expect(aplicarComando(cmd('lembrete', { alvo, quando: '2099-03-05T14:30', obs: 'chamar de novo' })).ok).toBe(true);
    }
    const esperado = { lembreteEm: '2099-03-05T14:30', observacao: 'chamar de novo' };
    expect(listarHistoricoRevisoes()[0]).toMatchObject(esperado);
    expect(listarHistorico()[0]).toMatchObject(esperado);
    expect(listarFlyerHistorico()[0]).toMatchObject(esperado);
    expect(listarRapidos()[0]).toMatchObject({ quando: '2099-03-05T14:30', texto: 'chamar de novo' });
    for (const alvo of [p, o, f, r]) expect(aplicarComando(cmd('lembrete', { alvo, quando: null })).ok).toBe(true);
    expect([listarHistoricoRevisoes()[0].lembreteEm, listarHistorico()[0].lembreteEm, listarFlyerHistorico()[0].lembreteEm]).toEqual([null, null, null]);
    expect(listarRapidos()).toEqual([]);
  });

  it('dois lembretes avulsos no mesmo instante não se misturam e o repetido não duplica', () => {
    const a = cmd('lembrete_novo', { texto: 'A', quando: '2099-01-01T09:00' });
    for (const c of [a, cmd('lembrete_novo', { texto: 'B', quando: '2099-01-02T09:00' }), a]) expect(aplicarComando(c).ok).toBe(true);
    expect(listarRapidos().map((x) => x.texto).sort()).toEqual(['A', 'B']);
  });

  it('agendado entra na 1ª linha da nota sem apagar o resto, troca a data e sai', () => {
    const { p } = semear();
    const nota = () => listarHistoricoRevisoes()[0].nota;
    aplicarComando(cmd('nota', { alvo: p, texto: 'Prefere de manhã' }));
    aplicarComando(cmd('agendado', { alvo: p, data: '05/01/2099' }));
    expect(nota()).toBe('Agendado para 05/01/2099\nPrefere de manhã');
    aplicarComando(cmd('agendado', { alvo: p, data: '' }));
    expect(nota()).toBe('Agendado\nPrefere de manhã');
    aplicarComando(cmd('agendado', { alvo: p, data: null }));
    expect(nota()).toBe('Prefere de manhã');
  });

  it('contato: muda só o que veio e recusa telefone sem DDD', () => {
    const { p } = semear();
    expect(aplicarComando(cmd('contato', { alvo: p, telefone: '9999' })).ok).toBe(false);
    expect(aplicarComando(cmd('contato', { alvo: p, telefone: '51999990002' })).ok).toBe(true);
    expect(listarHistoricoRevisoes()[0]).toMatchObject({ nome: 'CLIENTE TESTE', telefone: '51999990002' });
  });

  it('pedido errado falha com explicação e não muda nada', () => {
    const { p, o, r } = semear();
    const antes = JSON.stringify({ ...localStorage });
    for (const c of [
      cmd('apagar_tudo', { alvo: p }), cmd('contatado', { alvo: 'p-0000000', valor: true }), cmd('contatado', { alvo: p }),
      cmd('contatado', { alvo: r, valor: true }), cmd('lembrete', { alvo: p, quando: '2099-02-31T09:00' }), cmd('lembrete', { alvo: p }),
      cmd('lembrete_novo', { texto: ' ', quando: '2099-01-01T09:00' }), cmd('nota', { alvo: o, texto: 'x' }), cmd('agendado', { alvo: p, data: '99/99/2099' }),
    ]) expect(aplicarComando(c)).toMatchObject({ ok: false, msg: expect.stringMatching(/.{5,}/) });
    expect(JSON.stringify({ ...localStorage })).toBe(antes);
  });

  it('memória cheia: não diz que fez', () => {
    const { p } = semear();
    const set = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('cota'); });
    expect(aplicarComando(cmd('contatado', { alvo: p, valor: true }))).toMatchObject({ ok: false });
    set.mockRestore();
  });
});

describe('foto dos dados', () => {
  it('leva valores, itens e marcações, e a referência não muda', () => {
    const { o } = semear();
    const f = montarFoto();
    expect(f.orcamentos[0]).toMatchObject({
      ref: o, numero: '999', placa: 'TST1A23', total: 750.5, contatado: false,
      itens: [{ d: 'Troca de óleo', v: 300 }, { d: 'Pastilhas', v: 450.5, fora: true }],
    });
    expect(f.previsoes[0]).toMatchObject({ nome: 'CLIENTE TESTE', lembrete: '2099-01-10T09:00', contatado: false });
    expect(refDe('o', listarHistorico()[0].id)).toBe(o);
  });

  it('registro com defeito não derruba a foto', () => {
    semear();
    localStorage.setItem('revisoes_historico_v1', JSON.stringify([null, ...listarHistoricoRevisoes()]));
    expect(montarFoto().previsoes).toHaveLength(1);
  });
});

describe('conversa com o servidor', () => {
  it('sem código colado, o app não usa a internet', async () => {
    const chamadas = servidor();
    const parar = iniciarPonte();
    await sincronizar();
    parar();
    expect(chamadas).toEqual([]);
  });

  it('conecta, aplica uma vez só o pedido repetido e só reenvia a foto quando algo muda', async () => {
    const { p } = semear();
    const pedido = cmd('lembrete_novo', { texto: 'Uma vez', quando: '2099-01-01T09:00' });
    const chamadas = servidor([pedido]);
    expect(await conectarPonte(` ${CODIGO}\n`)).toMatchObject({ ok: true });
    expect(chamadas.map((c) => c.rota)).toEqual(['/conectar', '/pendentes', '/feito', '/extrato']);
    expect(chamadas[2].corpo.resultados[0]).toMatchObject({ id: pedido.id, ok: true });
    expect(chamadas[3].corpo.previsoes[0].ref).toBe(p);
    expect(chamadas[3].headers.Authorization).toBe('Bearer chave-de-teste-0123456789');
    await sincronizar(); // o servidor de mentira entrega o mesmo pedido de novo
    expect(chamadas.slice(4).map((c) => c.rota)).toEqual(['/pendentes', '/feito']);
    expect(listarRapidos().filter((r) => r.texto === 'Uma vez')).toHaveLength(1);
  });

  it('a chave não entra no backup', async () => {
    semear();
    servidor();
    await conectarPonte(CODIGO);
    expect(localStorage.getItem(PONTE_KEY)).toContain('chave-de-teste');
    expect(montarBackup()).not.toContain('chave-de-teste');
  });

  it('código torto ou recusado não liga; outro navegador na ponte aparece como erro', async () => {
    servidor([], { '/conectar': 401 });
    expect((await conectarPonte('qualquer coisa')).msg).toContain('incompleto');
    expect((await conectarPonte(CODIGO)).msg).toContain('recusado');
    expect(estadoPonte().ligada).toBe(false);
    servidor();
    await conectarPonte(CODIGO);
    servidor([], { '/pendentes': 409 });
    await sincronizar();
    expect(estadoPonte()).toMatchObject({ ligada: true, erro: expect.stringContaining('Outro navegador') });
  });
});

describe('Configurações → Ponte com o Claude', () => {
  it('cola o código, mostra a hora da última troca e desconecta', async () => {
    const chamadas = servidor();
    render(<PonteClaude />);
    fireEvent.click(screen.getByRole('button', { name: 'Mostrar ponte com o Claude' }));
    fireEvent.change(screen.getByLabelText('Código de conexão'), { target: { value: CODIGO } });
    fireEvent.click(screen.getByRole('button', { name: 'Conectar' }));
    expect(await screen.findByText(/Última troca às \d{2}:\d{2}/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Desconectar' }));
    await waitFor(() => expect(screen.getByLabelText('Código de conexão')).toBeTruthy());
    expect(screen.getByRole('status').textContent).toContain('cópia do servidor foi apagada');
    expect(chamadas.at(-1)?.rota).toBe('/desligar');
  });
});
