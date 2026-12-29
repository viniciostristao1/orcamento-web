// Prova a extensão (extensao/) num Chrome de verdade, com um Átria de mentira e dados inventados.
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

const doc = (nome, n) => `<style>*{font:12px Arial;margin:0 0 6px}</style>${[
  'ORÇAMENTO DE SERVIÇOS COMPLEMENTARES', `Nº: 1000000000${n}`, `Nome Cliente: ${nome}`, `Telefone: (51) *******-000${n}`, 'Placa: TST1A23 KM: 1000',
  'Serviços contratados inicialmente e aprovados pelo orçamento inicial R$ 1.000,00', 'Serviços Complementares Aprovados', 'Oxi',
  'Código Peça Descrição Qtd Preço Unit Estoque Total Peças', 'CARE040703|1 PRODUTO 1 R$ 100,00 Sim R$ 100,00', 'Total Peças: R$ 100,00',
  'Total Orçamento Inicial + Serviços Complementares Aprovados', '1 x R$ 1.100,00'].map((l) => `<div>${l}</div>`).join('')}`;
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
const srv = https.createServer({ key: fs.readFileSync(`${E}/k.pem`), cert: fs.readFileSync(`${E}/c.pem`) }, (q, r) => {
  const u = new URL(q.url, 'https://x');
  if (u.pathname.endsWith('imprimir.php')) {
    if (q.headers.host.startsWith('outro')) return r.writeHead(302, { location: `https://at.orcamento.app${q.url}` }).end();
    return r.setHeader('content-type', 'application/pdf').end(PDFS[u.searchParams.get('codCheckList')]);
  }
  r.setHeader('content-type', 'text/html; charset=utf-8').end(`<meta charset=utf-8><title>Atria</title><div id=l></div><script>setTimeout(()=>{l.innerHTML=${JSON.stringify(fichas)}},500)</script>`);
}).listen(8443);
const ctx = await chromium.launchPersistentContext(`${E}/perfil${Date.now()}`, {
  executablePath, headless: false,
  args: ['--headless=new', '--no-sandbox', `--disable-extensions-except=${E}/ext`, `--load-extension=${E}/ext`, '--ignore-certificate-errors',
    '--host-resolver-rules=MAP at.orcamento.app 127.0.0.1:8443, MAP acampa.app 127.0.0.1:8443, MAP outro.exemplo 127.0.0.1:8443'],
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
} finally {
  await ctx.close();
  srv.close();
}
process.exit(falhas ? 1 : 0);
