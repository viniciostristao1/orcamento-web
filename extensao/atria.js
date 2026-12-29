/*
 * Roda dentro do Átria. Em cada ficha com "PDF Orçamento", põe o botão "Gerar orçamento".
 * Só lê a ficha em que o usuário clicou (telefone e endereço do PDF). Não muda nada no Átria.
 */
(() => {
  const MARCA = 'data-orcamentos-web';
  const texto = (el) => (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim();
  const ehBotaoPdf = (el) => /^PDF Or[cç]amento$/i.test(texto(el));

  /** O elemento clicável mais externo com exatamente esse texto. */
  const botoesPdf = () => {
    const achados = [...document.querySelectorAll('a, button, [role="button"], [onclick]')].filter(ehBotaoPdf);
    return achados.filter((el) => !achados.some((o) => o !== el && o.contains(el)));
  };

  /** Ficha = o menor bloco em volta do botão que já mostra o telefone; se pegar duas fichas, não serve. */
  const fichaDe = (botao) => {
    for (let el = botao.parentElement; el && el !== document.body; el = el.parentElement) {
      if ([...el.querySelectorAll('a, button, [role="button"], [onclick]')].filter(ehBotaoPdf).length > 1) {
        // Botões aninhados contam mais de uma vez: só desiste se forem de fichas diferentes.
        if (botoesPdf().filter((b) => el.contains(b)).length > 1) return null;
      }
      if (/Telefone:/i.test(texto(el))) return el;
    }
    return null;
  };

  const telefoneDe = (ficha) => (texto(ficha).match(/Telefone:\s*(\+?[\d\s().-]{8,22}\d)/i) || [])[1] || '';

  /** Endereço do PDF, quando ele está escrito no próprio botão. */
  const enderecoDe = (botao) => {
    const onde = [botao, ...botao.querySelectorAll('*'), botao.closest('a')].filter(Boolean);
    for (const el of onde) {
      for (const a of el.attributes) {
        const m = a.value.match(/(?:https?:)?\/\/[^\s'"<>]*imprimir\.php[^\s'"<>)]*/i);
        if (m) return new URL(m[0], location.href).href;
      }
    }
    return '';
  };

  const avisar = (msg, erro) => {
    document.querySelectorAll(`[${MARCA}="aviso"]`).forEach((e) => e.remove());
    const d = document.createElement('div');
    d.setAttribute(MARCA, 'aviso');
    d.setAttribute('role', 'status');
    d.textContent = msg;
    d.style.cssText =
      'position:fixed;right:20px;bottom:20px;z-index:2147483647;max-width:380px;padding:14px 18px;border-radius:12px;' +
      `font:600 15px/1.45 system-ui,sans-serif;color:#fff;background:${erro ? '#b91c1c' : '#1e293b'};box-shadow:0 8px 30px rgba(0,0,0,.3)`;
    document.body.appendChild(d);
    setTimeout(() => d.remove(), erro ? 15000 : 4000);
  };

  const aoClicar = async (botao, meu) => {
    const ficha = fichaDe(botao);
    if (!ficha) return avisar('Não consegui ler esta ficha do Átria.', true);
    meu.disabled = true;
    const rotulo = meu.textContent;
    meu.textContent = 'Gerando…';
    try {
      const url = enderecoDe(botao);
      const telefone = telefoneDe(ficha);
      let r = url ? await chrome.runtime.sendMessage({ tipo: 'gerar', url, telefone }) : { apertar: true };
      // Sem um endereço que sirva no botão: aperta o do Átria e a extensão pega o PDF da aba que ele abrir.
      if (r?.apertar) {
        await chrome.runtime.sendMessage({ tipo: 'preparar' });
        botao.click();
        r = await chrome.runtime.sendMessage({ tipo: 'gerar', url: '', telefone });
      }
      if (!r || !r.ok) avisar((r && r.erro) || 'Não deu certo. Tente de novo.', true);
    } catch {
      avisar('A extensão foi atualizada: aperte F5 no Átria e tente de novo.', true);
    } finally {
      meu.disabled = false;
      meu.textContent = rotulo;
    }
  };

  const colocar = () => {
    for (const botao of botoesPdf()) {
      const pai = botao.parentElement;
      if (!pai || pai.querySelector(`:scope > [${MARCA}="gerar"]`) || !fichaDe(botao)) continue;
      const meu = document.createElement('button');
      meu.type = 'button';
      meu.setAttribute(MARCA, 'gerar');
      meu.textContent = 'Gerar orçamento';
      meu.title = 'Abre o Orçamentos Web com este orçamento pronto';
      meu.style.cssText =
        'display:block;width:100%;min-width:130px;margin-top:6px;padding:7px 12px;border:0;border-radius:6px;cursor:pointer;' +
        'font:600 13px/1.3 sans-serif;font-family:inherit;color:#fff;background:#15803d';
      meu.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        void aoClicar(botao, meu);
      });
      botao.insertAdjacentElement('afterend', meu);
    }
  };

  // O Átria troca as fichas sem recarregar a página: confere de novo quando algo muda.
  let marcado = 0;
  const agendar = () => {
    if (marcado) return;
    marcado = setTimeout(() => {
      marcado = 0;
      colocar();
    }, 300);
  };
  new MutationObserver(agendar).observe(document.documentElement, { childList: true, subtree: true });
  colocar();
})();
