/*
 * Roda dentro do HSV (Toyota). Com um veículo na tela, põe o botão "+" (Prospectar): manda o texto da página ao Orçamentos
 * Web, que calcula a próxima revisão, salva e responde. Só lê a página; não busca nem muda nada no HSV.
 */
(() => {
  if (document.querySelector('[data-orcamentos-web="hsv"]')) return;
  const limpo = (el) => (el.textContent || '').replace(/\s+/g, ' ').trim();

  /** Linhas da tabela de passagens, uma por linha (sem depender de como a célula quebra na tela). */
  const linhasDaTabela = () => {
    const linhas = [];
    for (const tr of document.querySelectorAll('tr')) {
      const c = [...tr.cells].map(limpo);
      const passagem = c.length >= 9 && /^\d+$/.test(c[0]) && /^\d{2}\/\d{2}\/\d{4}$/.test(c[1]);
      const extra = c.length >= 6 && !c[0] && c.includes('Outros');
      if (passagem || (extra && linhas.length > 0)) linhas.push(c.filter(Boolean).join('\t'));
    }
    return linhas;
  };
  const textoDaPagina = () => {
    const tudo = document.body.innerText;
    const linhas = linhasDaTabela();
    const corte = tudo.search(/Posi[cç][aã]o\s+Abertura/i);
    return linhas.length > 0 && corte > 0 ? `${tudo.slice(0, corte)}\n${linhas.join('\n')}` : tudo;
  };
  const temVeiculo = () => /Chassi:\s*[A-Z0-9]{17}\b/i.test(document.body.innerText) && linhasDaTabela().length > 0;

  const casa = document.createElement('div');
  casa.setAttribute('data-orcamentos-web', 'hsv');
  casa.style.cssText = 'position:fixed;right:24px;bottom:24px;z-index:2147483647;display:none';
  const raiz = casa.attachShadow({ mode: 'open' });
  raiz.innerHTML = `
    <style>
      * { box-sizing: border-box; font-family: system-ui, sans-serif }
      .caixa { position: relative; width: 256px; margin-bottom: 8px; padding: 12px; border-radius: 12px; background: #1e293b; color: #fff; box-shadow: 0 8px 30px rgba(0,0,0,.35); font-size: 13px; line-height: 1.4 }
      .caixa.erro { background: #b91c1c }
      .caixa.ok { background: #166534 }
      .caixa.ok .links #abrir { background: #fff; color: #166534 }
      #titulo { font-size: 14px; font-weight: 700; margin-bottom: 2px }
      #titulo:empty { display: none }
      .caixa[hidden], form[hidden], .links[hidden] { display: none }
      p { margin: 0; white-space: pre-line }
      #titulo, #titulo:empty + #txt { padding-right: 22px }
      form, .links { margin-top: 8px; display: grid; gap: 6px }
      input { width: 100%; padding: 7px 9px; border: 1px solid #64748b; border-radius: 7px; background: #fff; color: #0f172a; font-size: 13px }
      button, a { display: block; width: 100%; padding: 8px 12px; border: 0; border-radius: 8px; background: #15803d; color: #fff; font-size: 13px; font-weight: 700; text-align: center; text-decoration: none; cursor: pointer }
      a.leve { padding: 2px; background: none; font-weight: 400; font-size: 12px; text-decoration: underline }
      #ir { display: grid; place-items: center; width: 32px; height: 32px; margin-left: auto; padding: 0; border-radius: 50%; box-shadow: 0 2px 8px rgba(0,0,0,.3) }
      #fechar { position: absolute; top: 6px; right: 6px; display: grid; place-items: center; width: 24px; height: 24px; padding: 0; background: none; opacity: .8 }
      #fechar:hover { opacity: 1; background: rgba(255,255,255,.18) }
      svg { display: block; fill: none; stroke: currentColor; stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round }
      button:disabled { opacity: .6; cursor: default }
    </style>
    <div class="caixa" role="status" hidden>
      <button id="fechar" type="button" aria-label="Fechar" title="Fechar"><svg width="10" height="10" viewBox="0 0 16 16"><path d="M2 2l12 12M14 2L2 14"/></svg></button>
      <p id="titulo"></p>
      <p id="txt"></p>
      <form hidden>
        <input id="nome" placeholder="Nome do cliente" aria-label="Nome do cliente" maxlength="60" autocomplete="off">
        <input id="tel" placeholder="WhatsApp com DDD" aria-label="WhatsApp do cliente" maxlength="20" autocomplete="off">
        <button type="submit">Salvar e continuar</button>
      </form>
      <div class="links" hidden><a id="abrir">Abrir o WhatsApp</a><a id="web" class="leve" target="_blank" rel="noopener">Não abriu? Abrir pelo navegador</a></div>
    </div>
    <button id="ir" type="button"><svg width="14" height="14" viewBox="0 0 16 16"><path/></svg></button>`;
  document.documentElement.appendChild(casa);
  const q = (s) => raiz.querySelector(s);
  const caixa = q('.caixa');
  const form = q('form');
  const links = q('.links');
  const ir = q('#ir');

  /** tipo: '' (informação), 'ok' (salvo, verde) ou 'erro' (vermelho). */
  let relogio = 0;
  const fechar = () => { clearTimeout(relogio); caixa.hidden = true; };
  const mostrar = (texto, tipo = '', titulo = '') => {
    clearTimeout(relogio);
    q('#titulo').textContent = titulo;
    q('#txt').textContent = texto;
    caixa.classList.toggle('erro', tipo === 'erro');
    caixa.classList.toggle('ok', tipo === 'ok');
    caixa.hidden = false;
    form.hidden = true;
    links.hidden = true;
  };

  /** O botão vira ✓ depois de salvar e volta a "+" no próximo veículo. */
  const marcar = (salvo) => {
    // Desenhados, não digitados: ficam no centro exato em qualquer fonte.
    ir.querySelector('path').setAttribute('d', salvo ? 'M2 8.5l4 4 8-9' : 'M8 1v14M1 8h14');
    ir.setAttribute('aria-label', salvo ? 'Salvo. Prospectar de novo' : 'Prospectar');
    ir.title = salvo ? 'Salvo na Lista de Previsões' : 'Prospectar: salvar na Lista de Previsões';
  };
  marcar(false);

  const pedir = async (nome, telefone) => {
    const digitando = !form.hidden;
    const doVeiculo = chassi;
    // Falhou no meio: o que ele digitou continua ali para tentar de novo.
    const falhou = (texto) => { mostrar(texto, 'erro'); form.hidden = !digitando; };
    mostrar(digitando ? 'Salvando…' : 'Consultando…');
    const botoes = [ir, form.querySelector('button')];
    botoes.forEach((b) => { b.disabled = true; });
    try {
      const r = await chrome.runtime.sendMessage({ tipo: 'prospectar', texto: textoDaPagina(), nome, telefone });
      if (!r?.ok) return falhou(r?.erro || 'Não deu certo. Tente de novo.');
      const o = r.resposta;
      // O app só responde estes dois estados depois de conferir que gravou.
      const salvo = o.estado === 'agendado' || o.estado === 'mensagem';
      mostrar([[o.nome, o.telefone].filter(Boolean).join(' · '), o.texto].filter(Boolean).join('\n'),
        salvo ? 'ok' : o.estado === 'erro' ? 'erro' : '', salvo ? 'Salvo na Lista de Previsões' : '');
      if (salvo) form.reset();
      if (salvo && doVeiculo === chassi) marcar(true);
      // Some sozinha em 3 s e fica o ✓. Com o botão do WhatsApp ou um "confira" para ler, espera o usuário fechar.
      if (o.estado === 'agendado' && !/confira/i.test(o.texto)) relogio = setTimeout(fechar, 3000);
      if (o.estado === 'falta-contato') {
        form.hidden = false;
        // Fechou no × e voltou: o que já tinha digitado para ESTE veículo continua (outro veículo limpa o formulário).
        q('#nome').value = o.nome || q('#nome').value;
        q('#tel').value = telefone || o.telefone || q('#tel').value;
        (o.nome ? q('#tel') : q('#nome')).focus();
      } else if (o.estado === 'mensagem') {
        links.hidden = false;
        q('#abrir').href = o.link;
        q('#web').href = o.linkNavegador;
        if (o.abrir) q('#abrir').click();
      }
    } catch {
      falhou('A extensão foi atualizada: aperte F5 no HSV e tente de novo.');
    } finally {
      botoes.forEach((b) => { b.disabled = false; });
    }
  };

  q('#fechar').addEventListener('click', fechar);
  ir.addEventListener('click', () => void pedir('', ''));
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    void pedir(q('#nome').value, q('#tel').value);
  });
  // O que se digita na caixinha não chega aos atalhos da página.
  for (const t of ['keydown', 'keypress', 'keyup']) casa.addEventListener(t, (e) => e.stopPropagation());

  // O HSV pode trocar o resultado sem recarregar: só um veículo DIFERENTE fecha a caixinha (redesenhar o mesmo, não).
  let chassi = '';
  let marcado = 0;
  const conferir = () => {
    marcado = 0;
    const tem = temVeiculo();
    const atual = tem ? (document.body.innerText.match(/Chassi:\s*([A-Z0-9]{17})\b/i) || [])[1] : '';
    if (tem && atual !== chassi) {
      fechar();
      form.reset();
      marcar(false);
      chassi = atual;
    }
    casa.style.display = tem ? 'block' : 'none';
  };
  new MutationObserver(() => { if (!marcado) marcado = setTimeout(conferir, 300); }).observe(document.body, { childList: true, subtree: true });
  conferir();
})();
