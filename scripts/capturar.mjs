// scripts/capturar.mjs — captura e mede o app no Chrome headless (sem biblioteca, via CDP).
// Uso (Node 20):
//   node --experimental-websocket scripts/capturar.mjs <url> <aba> <largura> <saida.png> <clipSel|-> <prep.js|-> [medida.js]
//   <url>      http://localhost:5199/ (com `npx vite --port 5199` rodando) ou file:///.../dist/index.html
//   <aba>      texto do botão da aba (Orçamentos, Tire Flyer, Dados, Revisões, Calendário)
//   <clipSel>  expressão JS que devolve o elemento a recortar (ex.: "document.querySelector('#grade-orcamentos')"), ou -
//   <prep.js>  JS rodado depois de abrir a aba (preencher campos…) ou -; <medida.js> JS cujo retorno é impresso
// Ambiente: BARRA=1 simula a barra de rolagem do Windows (padding-right 17px; use em 1280).
// Massa de teste: SÓ dados fictícios (o repositório é público). Ver skill `medir-layout`.
import { spawn } from 'node:child_process';
import { writeFileSync, readFileSync } from 'node:fs';
const [url, aba, larg, saida, clipSel, prep, medidaF] = process.argv.slice(2);
const medida = medidaF ? readFileSync(medidaF, 'utf8') : null;
const CHROME = '/root/.cache/ms-playwright/chromium_headless_shell-1248/chrome-headless-shell-linux64/chrome-headless-shell';
const porta = 9300 + Math.floor(Math.random() * 500);
const ch = spawn(CHROME, [`--remote-debugging-port=${porta}`, '--no-sandbox', '--disable-gpu', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let alvo;
for (let i = 0; i < 40; i++) { try { alvo = (await (await fetch(`http://127.0.0.1:${porta}/json`)).json()).find((t) => t.type === 'page'); if (alvo) break; } catch {} await sleep(250); }
const ws = new WebSocket(alvo.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map();
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); } };
const cmd = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (expr) => (await cmd('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })).result?.result?.value;
await cmd('Emulation.setDeviceMetricsOverride', { width: +larg, height: 900, deviceScaleFactor: 1, mobile: false });
await cmd('Page.enable'); await cmd('Page.navigate', { url }); await sleep(3000);
const p = (n) => String(n).padStart(2, '0');
const orc = [{ id: 'o1', criadoEm: '01/12/2026 10:00:00', placa: 'TST1A23', nome: 'CLIENTE TESTE', lembreteEm: '2026-12-08T09:00' }];
const fly = [];
const base = { telefone: '51999990000', ultimaAbertura: '28/09/2026', ultimoKm: 30000, kmAlvo: 40000, revisaoProxima: 4, dataPrevista: '28/09/2027', motivoPrevisao: 'limite', ritmoKmPorDia: 25.4, chamado: false, observacao: '', nota: '' };
const rev = Array.from({ length: 27 }, (_, i) => ({ ...base, id: `r${i}`, criadoEm: '01/11/2026 10:00:00', chassi: `9BRBD48E8R23456${p(i)}`, nome: `CLIENTE FICTICIO ${i + 1}`, veiculo: 'COROLLA XEI', lembreteEm: `2026-12-${p(i < 5 ? 15 : 2 + (i % 26))}T${p(8 + (i % 9))}:00` }));
rev.push({ ...base, id: 'rj', criadoEm: '01/11/2026 10:00:00', chassi: '9BRBD48E8R2345699', nome: 'JANEIRO', veiculo: 'YARIS', lembreteEm: '2027-01-10T09:00' });
await ev(`localStorage.clear(); localStorage.setItem('orcamentos_historico_v1', ${JSON.stringify(JSON.stringify(orc))}); localStorage.setItem('flyer_historico_v1', ${JSON.stringify(JSON.stringify(fly))}); localStorage.setItem('revisoes_historico_v1', ${JSON.stringify(JSON.stringify(rev))}); ${process.env.TEMA ? `localStorage.setItem('orcamentos_tema_v1', '${process.env.TEMA}');` : ''} true`);
await cmd('Page.reload'); await sleep(3000);
await ev(`[...document.querySelectorAll('button')].find(b => b.textContent.trim() === ${JSON.stringify(aba)})?.click(); true`);
await sleep(1000);
if (process.env.BARRA) { await ev(`document.body.style.paddingRight='17px'; true`); await sleep(300); }
if (prep !== '-') { console.log(await ev(readFileSync(prep, 'utf8'))); await sleep(600); }
if (medida) console.log(await ev(medida));
const h = await ev('Math.max(document.documentElement.scrollHeight, 900)');
await cmd('Emulation.setDeviceMetricsOverride', { width: +larg, height: Math.min(h, 1400), deviceScaleFactor: 1, mobile: false });
await sleep(500);
let clip;
if (clipSel !== '-') { const r = await ev(`(() => { const e = ${clipSel}; const b = e.getBoundingClientRect(); return [b.x, b.y, b.width, b.height]; })()`); clip = { x: Math.max(0, r[0] - 8), y: Math.max(0, r[1] - 8), width: r[2] + 16, height: r[3] + 16, scale: 1 }; }
const shot = await cmd('Page.captureScreenshot', { format: 'png', ...(clip ? { clip } : {}) });
writeFileSync(saida, Buffer.from(shot.result.data, 'base64'));
ws.close(); ch.kill(); process.exit(0);
