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
  await p.reload();
  const colar = async (pg, codigo) => {
    await pg.getByRole('button', { name: 'Configurações' }).click();
    await pg.getByRole('button', { name: 'Mostrar ponte com o Claude' }).click();
    await pg.getByLabel('Código de conexão').fill(codigo);
    await pg.getByRole('button', { name: 'Conectar', exact: true }).click();
  };
  const codigo = orc('codigo').trim();
  await colar(p, codigo);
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
