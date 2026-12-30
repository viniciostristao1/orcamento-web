// Prova a extensão (extensao/) num Chrome de verdade, com Átria, HSV e NBS de mentira e dados inventados.
// Antes: npm run build. Uso: node scripts/prova-extensao.mjs <pasta temporária> [playwright-core/index.mjs] [chrome]
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import https from 'node:https';
const E = process.argv[2];
const { chromium } = await import(process.argv[3] ?? '/root/shots-tmp/node_modules/playwright-core/index.mjs');
const executablePath = process.argv[4] ?? '/root/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome';
fs.mkdirSync(E, { recursive: true });
execFileSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-keyout', `${E}/k.pem`, '-out', `${E}/c.pem`, '-days', '2', '-subj', '/CN=teste'], { stdio: 'ignore' });
fs.copyFileSync('dist/index.html', `${E}/Orcamento (99).html`);
fs.cpSync('extensao', `${E}/ext`, { recursive: true });
// No Chrome dele o clique no ícone libera a aba (activeTab); aqui não há esse clique, então a CÓPIA de prova ganha o endereço.
const mf = JSON.parse(fs.readFileSync(`${E}/ext/manifest.json`, 'utf8'));
mf.host_permissions.push('<all_urls>');
fs.writeFileSync(`${E}/ext/manifest.json`, JSON.stringify(mf));

const doc = (nome, n) => `<style>*{font:12px Arial;margin:0 0 6px}</style>${[
  'ORÇAMENTO DE SERVIÇOS COMPLEMENTARES', `Nº: 1000000000${n}`, `Nome Cliente: ${nome}`, `Telefone: (51) *******-000${n}`, 'Placa: TST1A23 KM: 1000',
  'Serviços contratados inicialmente e aprovados pelo orçamento inicial R$ 1.000,00', 'Serviços Complementares Aprovados', 'Oxi',
  'Código Peça Descrição Qtd Preço Unit Estoque Total Peças', 'CARE040703|1 PRODUTO 1 R$ 100,00 Sim R$ 100,00', 'Total Peças: R$ 100,00',
  'Total Orçamento Inicial + Serviços Complementares Aprovados', '1 x R$ 653,96'].map((l) => `<div>${l}</div>`).join('')}`;
const fim = (n) => `imprimir.php?codConcessionaria=1&codCheckList=${n}&checklist=26`;
/** As formas em que o botão do Átria pode trazer o PDF. */
const CASOS = [
  ['https no botão', (n) => `<a target="_blank" href="https://at.orcamento.app/${fim(n)}">PDF Orçamento</a>`],
  ['http no botão', (n) => `<a target="_blank" href="http://at.orcamento.app/${fim(n)}">PDF Orçamento</a>`],
  ['outro site que redireciona', (n) => `<a target="_blank" href="https://outro.exemplo/${fim(n)}">PDF Orçamento</a>`],
  ['só por programa', (n) => `<button onclick="window.open('https://at.orcamento.app/'+'${fim(n)}')"><i></i> PDF Orçamento</button>`],
];
const fichas = CASOS.map(([, b], i) => `<div class="card"><h3>CLIENTE ${i + 1}</h3><p>Telefone: (51) 99999-000${i + 1}</p><p>Entrada: 28/12/2026</p><div><a>PDF Checklist</a>${b(i + 1)}</div></div>`).join('');
const PDFS = {};
/** HSV no formato dos prints: filtro com campos, dados do veículo e tabela com linhas "Outros". */
const hsv = (chassi, veiculo, data, km) => `<form action="/x"><fieldset>Chassi: <input value="${chassi}"><input value="${veiculo}"><br>Abertura da OS: <input> a <input><button>Buscar</button></fieldset></form>
<table><tr><td>Chassi: ${chassi}</td><td>Ano Fab./Mod.: 2019/2019</td></tr><tr><td>Veículo: ${veiculo}</td><td>Katashiki: GUN126L</td><td>Venda: 21/03/2019</td></tr></table>
<table><tr><th>Posição</th><th>Abertura</th><th>KM</th><th>Distribuidor</th><th>OS</th><th>Sts</th><th>Item</th><th>Tipo</th><th>Descrição</th></tr>
<tr><td>1</td><td>${data}</td><td>${km}</td><td><div>1421420 - LOJA</div><div>TESTE LTDA</div></td><td><a href="#">173502</a></td><td>F</td><td>1</td><td><a href="#">CSP</a></td><td>Revisao 07 TROCA</td></tr>
<tr><td></td><td></td><td></td><td>Outros</td><td></td><td></td><td>2</td><td><a href="#">CSR</a></td><td>Balanceamento</td></tr>
<tr><td>2</td><td>19/02/2020</td><td>9842</td><td>1421420 - LOJA</td><td>166017</td><td>F</td><td>1</td><td>CSP</td><td>1 REVISAO 10 000 GUN12690B1D33</td></tr></table>`;
const NBS = '<canvas id=t width=900 height=500 style="width:450px"></canvas><canvas width=20 height=20></canvas><script>const c=t.getContext("2d");c.fillStyle="#fff";c.fillRect(0,0,900,500);c.fillStyle="#00f";c.fillText("CLIENTE TESTE",50,50)</script>';
const srv = https.createServer({ key: fs.readFileSync(`${E}/k.pem`), cert: fs.readFileSync(`${E}/c.pem`) }, (q, r) => {
  const u = new URL(q.url, 'https://x');
  if (q.headers.host.startsWith('sparts') || q.headers.host.startsWith('nbs')) {
    const p = Object.fromEntries(u.searchParams);
    return r.setHeader('content-type', 'text/html; charset=utf-8').end(`<meta charset=utf-8>${p.c ? hsv(p.c, p.v, p.d, p.k) : NBS}`);
  }
  if (u.pathname.endsWith('imprimir.php')) {
    if (q.headers.host.startsWith('outro')) return r.writeHead(302, { location: `https://at.orcamento.app${q.url}` }).end();
    return r.setHeader('content-type', 'application/pdf').end(PDFS[u.searchParams.get('codCheckList')]);
  }
  r.setHeader('content-type', 'text/html; charset=utf-8').end(`<meta charset=utf-8><title>Atria</title><div id=l></div><script>setTimeout(()=>{l.innerHTML=${JSON.stringify(fichas)}},500)</script>`);
}).listen(8443);
const ctx = await chromium.launchPersistentContext(`${E}/perfil${Date.now()}`, {
  executablePath, headless: false,
  args: ['--headless=new', '--no-sandbox', `--disable-extensions-except=${E}/ext`, `--load-extension=${E}/ext`, '--ignore-certificate-errors',
    '--host-resolver-rules=MAP at.orcamento.app 127.0.0.1:8443, MAP acampa.app 127.0.0.1:8443, MAP outro.exemplo 127.0.0.1:8443, MAP sparts.toyota.com.br 127.0.0.1:8443, MAP nbs.exemplo 127.0.0.1:8443'],
});
let falhas = 0;
try {
  const g = await ctx.newPage();
  for (let n = 1; n <= CASOS.length; n++) { await g.setContent(doc(`CLIENTE ${n}`, n)); PDFS[n] = await g.pdf(); }
  await g.goto('https://acampa.app/v3/oficina-digital/gerenciar');
  const app = await ctx.newPage();
  await app.goto(`file://${E}/Orcamento (99).html`);
  const botoes = g.locator('[data-orcamentos-web="gerar"]');
  await botoes.first().waitFor({ timeout: 15000 });
  for (let i = 0; i < CASOS.length; i++) {
    const abas = ctx.pages().length;
    await botoes.nth(i).click();
    let nome = '';
    for (let k = 0; k < 80 && nome !== `CLIENTE ${i + 1}`; k++) { await app.waitForTimeout(100); nome = await app.getByLabel('Nome do cliente').inputValue(); }
    await app.waitForTimeout(500);
    const salvos = await app.evaluate(() => JSON.parse(localStorage.orcamentos_historico_v1 ?? '[]').length);
    const bom = nome === `CLIENTE ${i + 1}` && salvos === i + 1 && ctx.pages().length === abas;
    if (!bom) falhas++;
    const aviso = await g.locator('[data-orcamentos-web="aviso"]').allInnerTexts();
    console.log(bom ? 'OK   ' : 'FALHA', CASOS[i][0], bom ? '' : JSON.stringify({ nome, salvos, aviso, abas: [abas, ctx.pages().length] }));
  }
  // HSV: o usuário não sai da página; o app calcula, salva e responde lá atrás.
  const conferir = (nome, bom, extra) => { if (!bom) falhas++; console.log(bom ? 'OK   ' : 'FALHA', nome, bom ? '' : JSON.stringify(extra)); };
  const h = await ctx.newPage();
  const abrir = (c, d, k) => h.goto(`https://sparts.toyota.com.br/hsv/consulta/consultarChassi.jsf?${new URLSearchParams({ c, v: 'HILUX CD DSL 4X4 SRV AT', d, k })}`);
  const dia = (meses) => { const x = new Date(); x.setMonth(x.getMonth() + meses); return x.toLocaleDateString('pt-BR'); };
  const lista = () => app.evaluate(() => JSON.parse(localStorage.revisoes_historico_v1 ?? '[]'));
  const caixa = h.locator('[data-orcamentos-web="hsv"] #txt');
  await abrir('8AJBA3FS0S2345679', dia(-1), '110977');
  await h.getByRole('button', { name: 'Prospectar' }).click();
  await h.getByLabel('Nome do cliente').fill('cliente hsv');
  await h.getByLabel('WhatsApp do cliente').fill('51 99999-0001');
  if (process.argv[5]) await h.screenshot({ path: `${process.argv[5]}/hsv-contato.png` });
  const mais = h.getByRole('button', { name: 'Prospectar' });
  const estado = async () => ((await mais.getAttribute('aria-label')).startsWith('Salvo') ? '✓' : '+');
  // × fecha; voltar no "+" mantém o que já estava digitado.
  await h.getByRole('button', { name: 'Fechar' }).click();
  const fechou = !(await h.getByLabel('Nome do cliente').isVisible());
  await mais.click();
  await h.getByLabel('WhatsApp do cliente').waitFor();
  conferir('HSV: × fecha e o digitado continua', fechou && (await h.getByLabel('Nome do cliente').inputValue()) === 'cliente hsv' && (await h.getByLabel('WhatsApp do cliente').inputValue()) === '51 99999-0001', fechou);
  // Centro do sinal × centro do botão.
  const desvio = await mais.evaluate((b) => { const c = (r) => [r.x + r.width / 2, r.y + r.height / 2]; const [x, y] = c(b.getBoundingClientRect()); const [u, v] = c(b.querySelector('path').getBoundingClientRect()); return Math.max(Math.abs(x - u), Math.abs(y - v)); });
  const antes = [await estado(), (await mais.boundingBox()).width, desvio < 0.6];
  await h.keyboard.press('Enter');
  await h.getByText('Lembrete marcado').waitFor({ timeout: 8000 });
  if (process.argv[5]) await h.screenshot({ path: `${process.argv[5]}/hsv-salvo.png` });
  // O HSV some com o resultado e redesenha o MESMO veículo: a confirmação continua; veículo diferente a fecha.
  const salvo = h.getByText('Salvo na Lista de Previsões');
  await h.evaluate(async () => { const b = document.body; const s = b.innerHTML; b.innerHTML = ''; await new Promise((r) => setTimeout(r, 600)); b.innerHTML = s; });
  await h.waitForTimeout(600);
  const depois = [await estado(), await salvo.isVisible()];
  await h.waitForTimeout(2600);
  const sozinha = [await estado(), await salvo.isVisible()];
  await h.evaluate(() => { document.body.innerHTML = document.body.innerHTML.replaceAll('8AJBA3FS0S2345679', '8AJBA3FS0S2345678'); });
  await h.waitForTimeout(600);
  const outro = [await estado(), await salvo.isVisible(), await h.getByLabel('Nome do cliente').inputValue()];
  conferir('HSV: "+" pequeno e centrado, confirma, some em 3 s e fica o ✓', JSON.stringify([antes, depois, sozinha, outro]) === '[["+",32,true],["✓",true],["✓",false],["+",false,""]]', [antes, depois, sozinha, outro, desvio]);
  let l = await lista();
  conferir('HSV: revisão longe só agenda', l.length === 1 && l[0].nome === 'CLIENTE HSV' && l[0].kmAlvo === 120977 && !!l[0].lembreteEm && h.url().includes('sparts'), [l, await caixa.innerText()]);
  await abrir('8AJBA3FS0S2345680', dia(-13), '90000');
  await h.getByRole('button', { name: 'Prospectar' }).click();
  await h.getByLabel('Nome do cliente').fill('CLIENTE VENCIDO');
  await h.getByLabel('WhatsApp do cliente').fill('51999990002');
  await h.keyboard.press('Enter');
  const zap = h.getByRole('link', { name: 'Abrir o WhatsApp' });
  await zap.waitFor({ timeout: 8000 });
  await h.getByText('Salvo na Lista de Previsões').waitFor({ timeout: 2000 });
  if (process.argv[5]) await h.screenshot({ path: `${process.argv[5]}/hsv-vencida.png` });
  await h.waitForTimeout(3500);
  conferir('HSV: com o WhatsApp a caixinha espera', await zap.isVisible());
  l = await lista();
  const href = decodeURIComponent(await zap.getAttribute('href'));
  conferir('HSV: vencida abre a mensagem', l.length === 2 && l[0].lembreteEm === null && href.startsWith('whatsapp://send/?phone=5551999990002&text=') && href.includes('sua HILUX'), [l, href]);
  // Aba nova: a pergunta "Abrir o WhatsApp?" do Chrome fica sem resposta aqui e segura os cliques da aba anterior.
  const h2 = await ctx.newPage();
  await h2.goto(h.url());
  await h2.getByRole('button', { name: 'Prospectar' }).click();
  await h2.getByText('já abriu a mensagem').waitFor({ timeout: 8000 });
  conferir('HSV: contato conhecido dispensa digitar e avisa a repetição', (await lista()).length === 2, await lista());
  // Foto do NBS pelo ícone da extensão: no tamanho original, sem o zoom da tela.
  const nbs = await ctx.newPage();
  await nbs.goto('https://nbs.exemplo/software/html5.html');
  const [baixado] = await Promise.all([
    nbs.waitForEvent('download', { timeout: 8000 }),
    ctx.serviceWorkers()[0].evaluate(async () => { const [a] = await chrome.tabs.query({ url: '*://nbs.exemplo/*' }); await fotografar(a); }),
  ]);
  conferir('NBS: foto original', baixado.suggestedFilename() === 'NBS-original-900x500-1.png', baixado.suggestedFilename());
} finally {
  await ctx.close();
  srv.close();
}
process.exit(falhas ? 1 : 0);
