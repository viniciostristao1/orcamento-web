/*
 * Busca o PDF da ficha (com o login que o usuário já tem aberto) e entrega ao Orçamentos Web, que é um
 * arquivo do computador. Nada é guardado nem enviado para fora: só o endereço do arquivo fica anotado.
 */
const TITULO_APP = 'Gerador de Orçamentos';
/** O botão do Átria pode trazer o endereço em http: o site aceita https, e é sempre por ele que o PDF é baixado. */
const EH_PDF_ATRIA = /^https?:\/\/([^/]+\.)?orcamento\.app\/.*imprimir\.php/i;
const seguro = (url) => url.replace(/^http:/i, 'https:');
/** Abas do Átria à espera do PDF que elas mesmas vão abrir. */
const esperando = new Map();
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

class Aviso extends Error {}

/** Quando o endereço não está no botão: vê o pedido do PDF que o Átria faz ao abrir a aba dele e fecha essa aba. */
function pdfDaProximaAba(abaAtria) {
  return new Promise((resolver, recusar) => {
    const fim = (fn, v) => {
      clearTimeout(relogio);
      chrome.webRequest.onBeforeRequest.removeListener(ouvir);
      fn(v);
    };
    const ouvir = (d) => {
      if (!EH_PDF_ATRIA.test(d.url)) return;
      if (d.tabId >= 0 && d.tabId !== abaAtria && d.type === 'main_frame') chrome.tabs.remove(d.tabId).catch(() => {});
      fim(resolver, d.url);
    };
    const relogio = setTimeout(() => fim(recusar, new Aviso('O Átria não abriu o PDF desta ficha. Tente de novo.')), 12000);
    chrome.webRequest.onBeforeRequest.addListener(ouvir, { urls: ['*://*.orcamento.app/*'] });
  });
}

async function baixarPdf(url) {
  let bytes;
  try {
    const r = await fetch(seguro(url), { credentials: 'include' });
    if (!r.ok) throw new Error(String(r.status));
    bytes = new Uint8Array(await r.arrayBuffer());
  } catch {
    throw new Aviso('Não consegui baixar o PDF do Átria. Veja se o Átria está aberto e logado.');
  }
  if (String.fromCharCode(...bytes.subarray(0, 5)) !== '%PDF-') {
    throw new Aviso('O Átria não devolveu um PDF. Entre de novo no Átria e repita.');
  }
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

/** A aba do Orçamentos Web aberta (a usada por último); sem nenhuma, abre o arquivo que ele usou da última vez. */
async function abaDoApp() {
  if (!(await chrome.extension.isAllowedFileSchemeAccess())) {
    throw new Aviso('Falta uma permissão: em chrome://extensions, clique em Detalhes nesta extensão e ligue "Permitir acesso a URLs de arquivo".');
  }
  const abas = (await chrome.tabs.query({ url: 'file:///*' }))
    .filter((a) => a.title === TITULO_APP)
    .sort((a, b) => (b.lastAccessed ?? 0) - (a.lastAccessed ?? 0));
  if (abas[0]) {
    await chrome.storage.local.set({ arquivo: abas[0].url });
    return abas[0];
  }
  const { arquivo } = await chrome.storage.local.get('arquivo');
  if (!arquivo) throw new Aviso('Abra o Orçamentos Web uma vez no Chrome e clique de novo. Depois disso ele abre sozinho.');
  const nova = await chrome.tabs.create({ url: arquivo });
  for (let i = 0; i < 60; i++) {
    await espera(250);
    const a = await chrome.tabs.get(nova.id);
    if (a.status === 'complete') {
      if (a.title === TITULO_APP) return a;
      break;
    }
  }
  await chrome.storage.local.remove('arquivo');
  throw new Aviso('O arquivo do Orçamentos Web mudou de lugar. Abra-o uma vez no Chrome e clique de novo.');
}

/** Roda na página do app: entrega e repete até ele responder (acabou de abrir = ainda está carregando). */
function entregar(pedido) {
  return new Promise((resolver) => {
    let vezes = 0;
    const ouvir = (e) => {
      if (e.source === window && e.data?.tipo === 'orcamento-atria-recebido' && e.data.id === pedido.id) acabar(true);
    };
    const acabar = (ok) => {
      clearInterval(relogio);
      window.removeEventListener('message', ouvir);
      resolver(ok);
    };
    const mandar = () => {
      if (++vezes > 25) return acabar(false);
      window.postMessage(pedido, '*');
    };
    const relogio = setInterval(mandar, 400);
    window.addEventListener('message', ouvir);
    mandar();
  });
}

async function gerar({ url, telefone }, abaAtria) {
  // Endereço que não conheço no botão: a página repete apertando o botão do próprio Átria.
  if (url && !EH_PDF_ATRIA.test(url)) return { apertar: true };
  const endereco = url || (await (esperando.get(abaAtria) ?? pdfDaProximaAba(abaAtria)));
  esperando.delete(abaAtria);
  const pdfBase64 = await baixarPdf(endereco);
  const aba = await abaDoApp();
  await chrome.tabs.update(aba.id, { active: true });
  await chrome.windows.update(aba.windowId, { focused: true });
  const pedido = { tipo: 'orcamento-atria', id: crypto.randomUUID(), pdfBase64, telefone };
  const [r] = await chrome.scripting.executeScript({ target: { tabId: aba.id }, func: entregar, args: [pedido] });
  if (!r?.result) {
    await chrome.tabs.update(abaAtria, { active: true }).catch(() => {});
    throw new Aviso('Este Orçamentos Web é uma versão antiga, sem o botão do Átria. Abra a versão nova.');
  }
  return { ok: true };
}

chrome.runtime.onMessage.addListener((msg, quem, responder) => {
  if (!quem.tab) return undefined;
  if (msg?.tipo === 'preparar') {
    const promessa = pdfDaProximaAba(quem.tab.id);
    promessa.catch(() => esperando.delete(quem.tab.id));
    esperando.set(quem.tab.id, promessa);
    responder({ ok: true });
    return undefined;
  }
  if (msg?.tipo !== 'gerar') return undefined;
  gerar(msg, quem.tab.id).then(
    (r) => responder(r),
    (e) => responder({ ok: false, erro: e instanceof Aviso ? e.message : 'Algo deu errado na extensão. Tente de novo.' }),
  );
  return true; // a resposta vem depois
});
