// Prova da ponte com o chat, de ponta a ponta: dist/index.html aberto do disco no Chrome + ponte/servidor.py + ponte/orc.py.
// Uso: node scripts/prova-ponte.mjs <pasta temporária vazia> <playwright-core/index.mjs> <chrome> — clientes fictícios, ~30 s.
import { execFileSync, spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { setTimeout as dormir } from 'node:timers/promises';

const [tmp, playwright, chrome] = process.argv.slice(2);
const { chromium } = await import(playwright);
const pasta = join(resolve(tmp), 'dados');
mkdirSync(pasta, { recursive: true });
const PORTA = '8196', TOKEN = 'prova-0123456789abcdefghij';
const env = { ...process.env, PONTE_PASTA: pasta, PONTE_PORTA: PORTA, PONTE_TOKEN: TOKEN, PONTE_ENV: join(pasta, 'env') };
writeFileSync(env.PONTE_ENV, `PONTE_URL=http://127.0.0.1:${PORTA}\nPONTE_TOKEN=${TOKEN}\n`);
const orc = (...a) => execFileSync('python3', ['-B', 'ponte/orc.py', ...a], { env, encoding: 'utf8' });
const srv = spawn('python3', ['-B', 'ponte/servidor.py'], { env, stdio: 'inherit' });
let falhas = 0;
const conferir = (nome, ok, extra = '') => { console.log(`${ok ? 'OK   ' : 'FALHA'} ${nome}${ok ? '' : `\n${extra}`}`); if (!ok) falhas++; };

const previsao = (i, nome, resto) => ({
  id: `prova-${i}`, criadoEm: '01/01/2026 10:00:00', chassi: `TESTE00000000000${i}`, veiculo: 'COROLLA TESTE', nome, telefone: `5199999000${i}`,
  ultimaAbertura: '10/01/2025', ultimoKm: 10000, kmAlvo: 20000, revisaoProxima: 2, dataPrevista: '10/01/2026', observacao: '', lembreteEm: null, ...resto,
});
const navegador = await chromium.launch({ executablePath: chrome, args: ['--no-sandbox', '--disable-features=LocalNetworkAccessChecks'] });
try {
  const ctx = await navegador.newContext({ viewport: { width: 1366, height: 768 } });
  const p = await ctx.newPage();
  const erros = [];
  p.on('pageerror', (e) => erros.push(e.message));
  const endereco = `file://${resolve('dist/index.html')}`;
  await p.goto(endereco);
  await p.evaluate((l) => localStorage.setItem('revisoes_historico_v1', JSON.stringify(l)), [
    previsao(1, 'CLIENTE UM', { chamado: true, lembreteGuardado: '2026-01-10T09:00' }),
    previsao(2, 'CLIENTE DOIS', { chamado: true }),
    previsao(3, 'CLIENTE TRES', { lembreteEm: '2026-01-10T09:00' }),
  ]);
  await p.evaluate(() => {
    localStorage.setItem('orcamentos_historico_v1', JSON.stringify([{
      id: 'orc-1', criadoEm: '02/01/2026 10:00:00', descReparo: '1. Troca de óleo\n2. Pastilhas', orcamentoRaw: '1. 100,00\n2. 200,00', ajustesManuais: '',
      revAprovadaInput: '', revPecasInput: '', desconto: 0, parcelas: 1, nome: 'ORCAMENTO TESTE', placa: 'TST1A23', numeroOrcamento: '999',
      previa: { itens: [{ id: 1, descricao: 'Troca de óleo', valor: 100, excluido: false }, { id: 2, descricao: 'Pastilhas', valor: 200, excluido: false }], revisaoAprovada: 0, original: null },
      totalPecasGeral: 0, totalServicosGeral: 300, valorDescontoTotal: 0, valorLiquidoFinal: 300, totalGeral: 300,
    }]));
    localStorage.setItem('notas_gerais_v1', JSON.stringify([{ id: 'n1', texto: 'senha do portal: segredo1', atualizadoEm: '01/01/2026' }]));
    localStorage.setItem('dados_tabelas_v1', JSON.stringify({ abas: [{ id: 'pecas', rotulo: 'PEÇAS', notas: [], ordem: ['t1'], tabelas: [{
      id: 't1', criadoEm: '', colunas: 2, titulos: ['Peça', 'Código'], linhas: [['Filtro', 'F-1'], ['Pastilha', 'P-2']], larguras: [170, 170], comCaixas: true, marcados: [false, false],
    }] }] }));
  });
  await p.reload();
  const colar = async (pg, codigo) => {
    await pg.getByRole('button', { name: 'Configurações' }).click();
    await pg.getByRole('button', { name: 'Mostrar ponte com o Claude' }).click();
    await pg.getByLabel('Código de conexão').fill(codigo);
    await pg.getByRole('button', { name: 'Conectar', exact: true }).click();
  };
  const codigo = orc('codigo').trim();
  await colar(p, codigo);
  p.setDefaultTimeout(8000);
  await p.getByText(/Última troca às/).waitFor({ timeout: 10000 });
  await p.screenshot({ path: join(tmp, 'ponte.png') });
  const contatados = orc('contatados');
  conferir('conecta e o chat vê os contatados', /Contatados: 2/.test(contatados) && contatados.includes('CLIENTE UM'), contatados);

  const ref = (nome) => orc('busca', nome).match(/p-\w+/)[0];
  orc('contatado', ref('CLIENTE UM'), 'nao');
  orc('agendado', ref('CLIENTE DOIS'), '+5');
  orc('lembrete', ref('CLIENTE TRES'), '+2', '10:30', 'chamar', 'de', 'novo');
  orc('lembrete-novo', 'amanha', '09:00', 'Lembrete', 'avulso');
  await p.getByRole('button', { name: 'Atualizar agora' }).click();
  for (let i = 0; i < 40 && orc('fila').trim() !== '[]'; i++) await dormir(250);
  await dormir(1000);
  const res = orc('resultados');
  conferir('os 4 pedidos voltam como feitos', (res.match(/FEITO/g) ?? []).length === 4 && !/FALHOU/.test(res), res);
  conferir('UM saiu e o lembrete dele aparece no alto', await p.getByRole('group', { name: 'Lembretes vencidos' }).getByText('CLIENTE UM').isVisible());
  const semAgendar = orc('contatados', '--sem-agendar');
  conferir('agendado sai de "contatados sem agendar"', /sem agendar: 0/.test(semAgendar), semAgendar);
  const lembretes = orc('lembretes');
  conferir('lembretes novos na foto', /chamar de novo/.test(lembretes) && /Lembrete avulso/.test(lembretes) && /CLIENTE UM.*VENCIDO/.test(lembretes), lembretes);

  // Pedidos da v0.265: aprovação, cor, data, cliente novo, notas, Dados e excluir com volta.
  const aplicar = async (quantos) => {
    for (let i = 0; i < 2 && orc('fila').trim() !== '[]'; i++) {
      await p.getByRole('button', { name: 'Atualizar agora' }).click();
      for (let j = 0; j < 20 && orc('fila').trim() !== '[]'; j++) await dormir(250);
    }
    await dormir(700);
    const ultimos = orc('resultados').trim().split('\n').slice(-quantos);
    conferir(`${quantos} pedido(s) feitos`, ultimos.length === quantos && ultimos.every((l) => l.includes('FEITO')), ultimos.join('\n'));
  };
  const o = orc('busca', 'ORCAMENTO').match(/o-\w+/)[0];
  const t = orc('dados').match(/t-\w+/)[0];
  orc('aprovacao', o, 'parcial', 'fora=2');
  orc('cor', o, 'verde');
  orc('prevista', ref('CLIENTE TRES'), '2099-02-10');
  orc('cliente-novo', 'nome=Cliente Quatro', 'data=2099-03-01', 'telefone=51999990004', 'veiculo=Yaris');
  orc('pesquisa', '2026-12-30');
  orc('nota-nova', 'Pedir filtro');
  orc('linha', t, '2', 'codigo=P-9', 'marcar');
  orc('linha-nova', t, 'Peça=Vela', '2=V-3');
  await aplicar(8);
  const ver = orc('ver', o) + orc('dados') + orc('notas') + orc('info') + orc('proximas');
  conferir('tudo aparece na foto', /PARCIAL \(itens feitos: R\$ 100,00 de R\$ 300,00\) \| VERDE/.test(ver) && /2\. \[x\] Peça: Pastilha \| Código: P-9/.test(ver) && /3\. \[ \] Peça: Vela/.test(ver)
    && ver.includes('Pedir filtro') && ver.includes('última pesquisa: 30/12/2026') && /CLIENTE QUATRO.*01\/03\/2099/.test(ver) && /CLIENTE TRES.*10\/02\/2099/.test(ver), ver);
  conferir('nota com senha não sai do navegador', !ver.includes('segredo1') && ver.includes('[oculto'), ver);
  await p.keyboard.press('Escape');
  await p.getByRole('button', { name: 'Ir para sub-aba PEÇAS' }).click();
  conferir('a aba Dados já mostra a mudança', await p.locator('input[value="P-9"]').first().isVisible());
  await p.screenshot({ path: join(tmp, 'dados.png') });
  await p.getByRole('button', { name: 'Configurações' }).click();
  await p.getByRole('button', { name: 'Mostrar ponte com o Claude' }).click();
  orc('excluir', o, '--confirmado');
  await aplicar(1);
  const pedido = orc('excluidos').match(/^(\w{12}) \|/m)?.[1] ?? '';
  conferir('excluído sai do histórico e fica em "excluidos"', /\(0 ao todo\)/.test(orc('historico')) && pedido !== '', orc('excluidos'));
  orc('desfazer', pedido);
  await aplicar(1);
  conferir('desfazer devolve com a marcação', /ORCAMENTO TESTE.*PARCIAL/.test(orc('historico')), orc('historico'));

  // Mudança feita na tela chega sozinha à foto (sem clicar em nada).
  await p.keyboard.press('Escape');
  await p.getByRole('button', { name: 'Revisões', exact: true }).click();
  const linha = p.locator('[data-revisao="prova-3"]');
  await linha.getByLabel('Marcar como chamado').click();
  let tres = '';
  for (let i = 0; i < 40 && !/CLIENTE TRES.*\| contatado/.test(tres); i++) { await dormir(250); tres = orc('busca', 'CLIENTE TRES'); }
  conferir('marcar na tela chega ao chat sozinho', /CLIENTE TRES.*\| contatado em/.test(tres), tres);

  // Outro navegador assume: o 1º para de mandar dados e avisa.
  const ctx2 = await navegador.newContext();
  const p2 = await ctx2.newPage();
  await p2.goto(endereco);
  await colar(p2, codigo);
  await p2.getByText(/Última troca às/).waitFor({ timeout: 10000 });
  await p.getByRole('button', { name: 'Configurações' }).click();
  if (await p.getByRole('button', { name: 'Mostrar ponte com o Claude' }).count()) await p.getByRole('button', { name: 'Mostrar ponte com o Claude' }).click();
  await p.getByRole('button', { name: 'Atualizar agora' }).click();
  await p.getByText(/Outro navegador assumiu/).waitFor({ timeout: 10000 });
  conferir('segundo navegador assume e o primeiro avisa', true);

  await p2.getByRole('button', { name: 'Desconectar' }).click();
  await p2.getByText(/cópia do servidor foi apagada/).waitFor({ timeout: 10000 });
  let depois = '';
  try { depois = orc('contatados'); } catch (e) { depois = String(e.stderr); }
  conferir('desconectar apaga a cópia', /Ainda não há foto/.test(depois), depois);
  const sem = await fetch(`http://127.0.0.1:${PORTA}/pendentes`);
  conferir('sem a chave, o servidor recusa', sem.status === 401);
  conferir('nenhum erro na página', erros.length === 0, erros.join('\n'));
} finally {
  await navegador.close();
  srv.kill();
}
console.log(falhas ? `${falhas} falha(s)` : 'tudo certo');
process.exit(falhas ? 1 : 0);
