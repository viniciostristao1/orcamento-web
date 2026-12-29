// @vitest-environment jsdom
import { act, cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from '../src/App';
import { atualizarContatoRevisao, listarHistoricoRevisoes } from '../src/revisoes/utils/historicoRevisoes';
import { ehPedidoHsv, prospectar } from '../src/revisoes/utils/prospeccao';

// Página fictícia no formato do HSV (chassi e OS inventados).
const pagina = (ultima = '08/12/2026\t110977', chassi = '8AJBA3FS0S2345679') => `Filtro
Chassi:\t
Abertura da OS:\t a
Chassi: ${chassi}\tAno Fab./Mod.: 2019/2019\tProdução: 06/03/2019
Veículo: HILUX CD DSL 4X4 SRV AT\tKatashiki: GUN126L-DGTMJG\tVenda: 21/03/2019
1\t${ultima}\t1421420 - LOJA TESTE\t173502\tF\t1\tCSP\tRevisao 07 TROCA DE OLEO
Outros\t2\tCSR\tBalanceamento
2\t19/02/2025\t98420\t1421420 - LOJA TESTE\t166017\tF\t1\tCSP\t6 REVISAO 60 000 GUN12690B1D33`;
const hoje = new Date(2026, 11, 29, 14, 0);
const TEL = '51 99999-0001';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  localStorage.clear();
});

describe('Prospectar pelo HSV', () => {
  it('sem contato conhecido: pede nome e telefone e não salva nada', () => {
    const r = prospectar({ texto: pagina(), nome: '', telefone: '' }, hoje);
    expect(r).toMatchObject({ estado: 'falta-contato', nome: '', telefone: '' });
    expect(listarHistoricoRevisoes()).toHaveLength(0);
    expect(prospectar({ texto: pagina(), nome: 'A', telefone: '9999' }, hoje).texto).toContain('com DDD');
  });

  it('revisão longe: salva com o lembrete no dia certo, sem mensagem', () => {
    const r = prospectar({ texto: pagina(), nome: 'cliente teste', telefone: TEL }, hoje);
    expect(r.estado).toBe('agendado');
    expect(r.link).toBeUndefined();
    const [s] = listarHistoricoRevisoes();
    expect(s).toMatchObject({ nome: 'CLIENTE TESTE', telefone: TEL, kmAlvo: 120977, motivoPrevisao: 'limite' });
    expect(s.lembreteEm).toBe(`${s.dataPrevista.split('/').reverse().join('-')}T09:00`);
  });

  it('vence hoje ou antes: WhatsApp com a mensagem, salvo e sem lembrete atrasado; repetir avisa e não abre sozinho', () => {
    const texto = pagina('29/12/2025\t100000');
    const r = prospectar({ texto, nome: 'CLIENTE TESTE', telefone: TEL }, hoje);
    expect(r).toMatchObject({ estado: 'mensagem', abrir: true });
    expect(r.link).toMatch(/^whatsapp:\/\/send\/\?phone=5551999990001&text=Boa%20tarde/);
    expect(decodeURIComponent(r.link!)).toContain('completando 1 ano da última revisão');
    expect(listarHistoricoRevisoes()[0]).toMatchObject({ lembreteEm: null, mensagemEm: '29/12/2026' });
    // Amanhã não vence ainda.
    expect(prospectar({ texto: pagina('30/12/2025\t100000', '8AJBA3FS0S2345680'), nome: 'B', telefone: TEL }, hoje).estado).toBe('agendado');
    const de_novo = prospectar({ texto, nome: '', telefone: '' }, hoje);
    expect(de_novo).toMatchObject({ estado: 'mensagem', abrir: false, nome: 'CLIENTE TESTE' });
    expect(de_novo.texto).toContain('já abriu a mensagem');
    expect(listarHistoricoRevisoes()).toHaveLength(2);
  });

  it('contato vem do histórico de orçamentos pelo chassi; a Lista de Previsões tem preferência', () => {
    localStorage.setItem('orcamentos_historico_v1', JSON.stringify([
      { id: '1', criadoEm: '01/12/2026', nome: 'DO ORCAMENTO', telefone: TEL, chassi: '8ajba3fs0s2345679' },
    ]));
    expect(prospectar({ texto: pagina(), nome: '', telefone: '' }, hoje)).toMatchObject({ estado: 'agendado', nome: 'DO ORCAMENTO', telefone: TEL });
    atualizarContatoRevisao(listarHistoricoRevisoes()[0].id, 'DA LISTA', '51 98888-0002');
    expect(prospectar({ texto: pagina(), nome: '', telefone: '' }, hoje)).toMatchObject({ nome: 'DA LISTA', telefone: '51 98888-0002' });
  });

  it('página sem veículo ou sem passagens dá erro claro; linha não lida não abre sozinha', () => {
    expect(prospectar({ texto: 'Consultar Chassi', nome: '', telefone: '' }, hoje).texto).toContain('Não achei o chassi');
    expect(prospectar({ texto: 'Chassi: 8AJBA3FS0S2345679', nome: '', telefone: '' }, hoje).texto).toContain('não tem passagens');
    const r = prospectar({ texto: `${pagina('01/10/2025\t100000')}\n3\t11/09/2024\tlinha estranha`, nome: 'A', telefone: TEL }, hoje);
    expect(r).toMatchObject({ estado: 'mensagem', abrir: false });
  });

  it('na tela: responde à página, atende uma vez por clique e ignora outra janela', async () => {
    const ecos = vi.spyOn(window, 'postMessage').mockImplementation(() => {});
    render(<App />);
    const data = { tipo: 'orcamento-hsv', id: 'x', texto: pagina(), nome: 'CLIENTE TESTE', telefone: TEL };
    expect(ehPedidoHsv(data)).toBe(true);
    const chegar = (source: Window | null) => act(async () => { window.dispatchEvent(new MessageEvent('message', { source, data })); });
    await chegar(null);
    expect(ecos).not.toHaveBeenCalled();
    await chegar(window);
    await chegar(window);
    expect(ecos).toHaveBeenCalledTimes(2);
    expect(ecos.mock.calls[1][0]).toMatchObject({ tipo: 'orcamento-hsv-recebido', id: 'x', resposta: { estado: 'agendado' } });
    expect(listarHistoricoRevisoes()).toHaveLength(1);
    expect(document.querySelectorAll('tr[data-revisao]')).toHaveLength(1);
  });
});
