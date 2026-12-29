import { describe, expect, it } from 'vitest';
import { ehPedidoAtria, lerOrcamentoAtria } from '../src/sistema/atria';
import { aplicarRegrasDeNomes, eixoDoTexto, nomeDoServico } from '../src/sistema/regrasNomes';

const CABECA_PECA = 'Código Peça Descrição Qtd Preço Unit Estoque Total Peças';
const CABECA_MO = 'Código MO Descrição Tempo MO Custo MO';
/** PDF fictício no formato real (cliente, placa e telefone inventados). */
export const pdfTeste = (servicos: string, geral = '1 x R$ 3.999,03', secao = 'Aprovados') => `ORÇAMENTO DE SERVIÇOS COMPLEMENTARES
Nº: 10000000001
Nome Cliente: CLIENTE TESTE
Telefone: (51) *******-9999
Placa: TST1A23 KM: 1000
Data de Criação: 28/12/2026 17:10:10
Serviços contratados inicialmente e aprovados pelo orçamento inicial R$ 1.272,51
Serviços Complementares ${secao}
${servicos}
Total Orçamento Inicial + Serviços Complementares Aprovados
${geral}`;
const QUATRO = `Filtro de ar motor
${CABECA_PECA}
17801AZG02|1 FILTRO AR MOTOR 1 R$ 130,00 Sim R$ 130,00
${CABECA_MO}
NSP151L171011 ELEMENTO DO FILTRO DE AR TODOS -R$ 45,90
Total Peças: R$ 130,00 | Total MO: R$ 45,90 | Total do Serviço: R$ 175,90
Odorizador AC
${CABECA_PECA}
CARE040703|1 AUTO AIR CLEANER (GRANADA) 1 R$ 109,73 Sim R$ 109,73
${CABECA_MO}
HIGMOTO HIGIENIZACAO AR CONDICIONADO /h R$ 0,00
Total Peças: R$ 109,73
Via tanque (aditivo combustível)
${CABECA_PECA}
CARE042501|1 LIMPADOR SISTEMA GASOLINA TUNAP 1 R$ 209,89 Sim R$ 209,89
Total Peças: R$ 209,89
Oleo caixa automatica (preventivo)
${CABECA_PECA}
0888681915|1 OLEO CAIXA CVT 3 R$ 512,00 Sim R$ 1.536,00
${CABECA_MO}
OLEOCX001 MO TROCA ÓLEO TRANSMISSÃO - R$ 675,00
Total Peças: R$ 1.556,00 | Total MO: R$ 675,00 | Total do Serviço: R$ 2.231,00`;

describe('Orçamento do Átria: leitura do PDF', () => {
  it('nomes e valores iguais aos que o Claude montava, com a conta fechando', () => {
    const r = lerOrcamentoAtria(pdfTeste(QUATRO), '(51) 99999-9999')!;
    expect(r.lista).toBe(
      'Filtro de ar do motor\tR$ 175,90\nOdorizador AC\tR$ 109,73\nVia tanque\tR$ 209,89\nÓleo da caixa automática\tR$ 2.231,00',
    );
    expect(r).toMatchObject({
      nome: 'CLIENTE TESTE', telefone: '(51) 99999-9999', placa: 'TST1A23', numero: '10000000001',
      data: '28/12/2026', avisos: [], problemas: [],
    });
  });

  it('total geral do PDF menor que a revisão (valor errado do NBS) não é problema', () => {
    const r = lerOrcamentoAtria(pdfTeste(QUATRO, '1 x R$ 926,47'), '(51) 99999-9999')!;
    expect(r.lista.split('\n')).toHaveLength(4);
    expect(r.problemas).toEqual([]);
  });

  it('serviço que não deu para ler (sem cabeçalho ou sem total) é problema', () => {
    const semCabeca = `${QUATRO}\nServiço estranho\nLinha que não conheço\nTotal Peças: R$ 50,00`;
    const semTotal = `${QUATRO}\nServiço cortado\n${CABECA_PECA}\nABC|1 PECA 1 R$ 50,00 Sim R$ 50,00`;
    for (const t of [semCabeca, semTotal]) {
      expect(lerOrcamentoAtria(pdfTeste(t), '(51) 99999-9999')!.problemas).toEqual([expect.stringContaining('pode ter ficado de fora')]);
    }
  });

  it('com reprovados o total do PDF não conta: todos os serviços entram, sem falso alarme', () => {
    const r = lerOrcamentoAtria(pdfTeste(QUATRO, '1 x R$ 1.272,51', 'Reprovados'), '(51) 99999-9999')!;
    expect(r.lista.split('\n')).toHaveLength(4);
    expect(r.problemas).toEqual([]);
  });

  it('telefone da ficha de outro cliente não entra', () => {
    const r = lerOrcamentoAtria(pdfTeste(QUATRO), '(51) 98888-1111')!;
    expect(r.telefone).toBe('');
    expect(r.problemas[0]).toContain('telefone da ficha não é o mesmo do PDF');
  });

  it('sem telefone na ficha só avisa; serviço sem nome é problema; outro PDF dá null', () => {
    const r = lerOrcamentoAtria(pdfTeste(QUATRO), '')!;
    expect(r.problemas).toEqual([]);
    expect(r.avisos).toHaveLength(1);
    expect(lerOrcamentoAtria('Qualquer outro PDF', '')).toBeNull();
  });

  it('só aceita o pedido completo', () => {
    expect(ehPedidoAtria({ tipo: 'orcamento-atria', id: 'a', pdfBase64: '', telefone: '' })).toBe(true);
    expect(ehPedidoAtria({ tipo: 'orcamento-atria', id: '', pdfBase64: '', telefone: '' })).toBe(false);
    expect(ehPedidoAtria({ tipo: 'outro' })).toBe(false);
    expect(ehPedidoAtria(null)).toBe(false);
  });
});

describe('Regras de nomes do usuário', () => {
  it.each([
    ['Oxi', 'Higienização do ar condicionado'],
    ['OXI', 'Higienização do ar condicionado'],
    ['Oxi (higienização do ar condicionado)', 'Higienização do ar condicionado'],
    ['Oxi + granada', 'Higienização do ar condicionado'],
    ['Higienização do ar condicionado + granada', 'Higienização do ar condicionado'],
    ['Filtro de combustível (2º filtro)', 'Filtro pressurizado'],
    ['Filtro de combustível', 'Filtro de combustível'],
    ['Pastilhas D.D', 'Pastilhas dianteiras'],
    ['Pastilhas T.D', 'Pastilhas traseiras'],
    ['Pastilhas Diant', 'Pastilhas dianteiras'],
    ['[Discos D.D] Original / Não Original + Pastilhas', 'Pastilhas dianteiras + retífica dos discos'],
    ['Discos T.D original + pastilhas', 'Pastilhas traseiras + retífica dos discos'],
    ['Limpeza válvulas', 'Limpeza de Válvulas'],
    ['limpeza de valvulas', 'Limpeza de Válvulas'],
    ['Limpeza bico DPF', 'Limpeza bico do DPF'],
    ['Limpeza do bico dpf', 'Limpeza bico do DPF'],
    ['Filtro de ar', 'Filtro de ar do motor'],
    ['Filtro de ar condicionado', 'Filtro de ar condicionado'],
    ['Borracha do limpador', 'Borrachas limpador para-brisas'],
    ['Borachinha do limpador', 'Borrachas limpador para-brisas'],
    ['Limpeza de bicos', 'Limpeza dos bicos'],
    ['Limpeza dos bicos (aneis)', 'Limpeza dos bicos'],
    ['Tensão da bateria', 'Bateria'],
    ['2 peneus pirelli', '2 pneus Pirelli'],
    ['Arla 7L + produto', 'Arla 7L + produto'],
    ['BUCHA DA BARRA', 'Bucha da barra'],
    ['Pastilhas D.D + amortecedor', 'Pastilhas D.D + amortecedor'],
  ])('%s → %s', (de, para) => expect(nomeDoServico(de)).toBe(para));

  const retifica = (eixo: string, valor = 150) => ({ titulo: 'Retifica discos', valor, texto: `RET RETIFICA DISCO FREIO ${eixo}` });

  it('retífica soma nas pastilhas do mesmo eixo', () => {
    const r = aplicarRegrasDeNomes([
      { titulo: 'Pastilhas D.D', valor: 1600.5, texto: '' },
      { titulo: 'Pastilhas T.D', valor: 900.1, texto: '' },
      retifica('DIANTEIRO'),
      retifica('TRASEIRO', 200.2),
    ]);
    expect(r).toEqual({
      itens: [
        { descricao: 'Pastilhas dianteiras + retífica dos discos', valor: 1750.5 },
        { descricao: 'Pastilhas traseiras + retífica dos discos', valor: 1100.3 },
      ],
      avisos: [],
    });
  });

  it('retífica sem pastilhas do eixo, ou sem eixo, fica separada e avisa', () => {
    const a = aplicarRegrasDeNomes([{ titulo: 'Pastilhas T.D', valor: 900, texto: '' }, retifica('DIANTEIRO')]);
    expect(a.itens[1]).toEqual({ descricao: 'Retífica dos discos dianteiros', valor: 150 });
    expect(a.avisos).toHaveLength(1);
    const b = aplicarRegrasDeNomes([{ titulo: 'Pastilhas D.D', valor: 900, texto: '' }, retifica('')]);
    expect(b.itens).toHaveLength(2);
    expect(b.avisos).toHaveLength(1);
  });

  it('eixo citado dos dois lados não é adivinhado', () => {
    expect(eixoDoTexto('PASTILHA DIANTEIRA E TRASEIRA')).toBeNull();
    expect(eixoDoTexto('RETDISCD1')).toBe('dianteiro');
  });
});
